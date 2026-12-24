
"use client"

import { AnimatePresence, motion } from "framer-motion"
import {
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  UserCog,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { clearAuthTokenCache } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { ROLES, isRole, type Role } from "@/lib/roles"
import { cn } from "@/lib/utils"

type UserMenuProps = {
  user: {
    name: string
    email: string
    image?: string | null
    role?: string | null
  }
  mobile?: boolean
}

export function UserMenu({
  user,
  mobile = false,
}: UserMenuProps) {
  const { t } = useLanguage()
  const router = useRouter()

  const [open, setOpen] = React.useState(false)
  const [loggingOut, setLoggingOut] = React.useState(false)

  const containerRef = React.useRef<HTMLDivElement>(null)

  const role: Role = isRole(user.role)
    ? user.role
    : ROLES.PATIENT

  const roleLabel =
    role === ROLES.ADMIN
      ? t.register.roleAdmin
      : role === ROLES.OPERATOR
        ? t.register.roleDoctor
        : t.register.rolePatient

  const appointmentLabel =
    role === ROLES.OPERATOR
      ? t.nav.scheduleQueue
      : role === ROLES.ADMIN
        ? t.sidebar.doctorVerification
        : t.nav.myAppointments

  const appointmentHref =
    role === ROLES.OPERATOR
      ? `/dashboard/${ROLES.OPERATOR}/patients`
      : role === ROLES.ADMIN
        ? `/dashboard/${ROLES.ADMIN}/doctors`
        : `/dashboard/${role}/appointments`

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  const roleBadgeClass =
    role === ROLES.ADMIN
      ? "bg-violet-500/10 text-violet-600 dark:text-violet-300"
      : role === ROLES.OPERATOR
        ? "bg-teal-500/10 text-teal-600 dark:text-teal-300"
        : "bg-sky-500/10 text-sky-600 dark:text-sky-300"

  // Close dropdown when clicking outside
  React.useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      if (
        !containerRef.current?.contains(
          event.target as Node
        )
      ) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener(
      "pointerdown",
      handlePointerDown
    )

    document.addEventListener(
      "keydown",
      handleKeyDown
    )

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown
      )

      document.removeEventListener(
        "keydown",
        handleKeyDown
      )
    }
  }, [open])

  // Logout
  async function handleLogout() {
    setLoggingOut(true)

    try {
      const { error } = await authClient.signOut()

      if (error) {
        toast.error(error.message || t.nav.logoutError)
        return
      }

      clearAuthTokenCache()
      setOpen(false)

      toast.success(t.nav.logoutSuccess)

      router.refresh()
    } catch {
      toast.error(t.nav.logoutError)
    } finally {
      setLoggingOut(false)
    }
  }

  const menuItems = [
    {
      label: t.nav.dashboard,
      href:
        role === ROLES.OPERATOR
          ? `/dashboard/${ROLES.OPERATOR}/slots`
          : role === ROLES.ADMIN
            ? `/dashboard/${ROLES.ADMIN}/doctors`
            : appointmentHref,
      icon: LayoutDashboard,
    },
    {
      label: appointmentLabel,
      href: appointmentHref,
      icon: CalendarDays,
    },
    {
      label: t.nav.profileSettings,
      href:
        role === ROLES.PATIENT
          ? `/dashboard/${ROLES.PATIENT}/profile`
          : "dashboard/operator/profile",
      icon: UserCog,
    },
  ]

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative",
        mobile && "w-full"
      )}
    >
      {/* Avatar Button */}
      <button
        type="button"
        aria-label={`${user.name} — ${roleLabel}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex cursor-pointer items-center gap-2 rounded-full border border-border/70 bg-muted/40 py-1 pr-2 pl-1 transition-all hover:border-teal-500/40 hover:bg-teal-500/5 dark:border-border/50 dark:bg-muted/30",
          mobile && "max-w-fit"
        )}
      >


        <motion.span
          className="relative flex size-10 shrink-0 items-center justify-center"
          whileHover={{ scale: 1.08 }}
        >
          {/* Ripple Animation */}
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-teal-500"
            animate={{
              scale: [1, 1.6, 1.8],
              opacity: [0.7, 0.25, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />

          {/* Second Ripple */}
          <motion.span
            className="absolute inset-0 rounded-full border border-teal-400"
            animate={{
              scale: [1, 1.6, 1.8],
              opacity: [0.5, 0.15, 0],
            }}
            transition={{
              duration: 2,
              delay: 1,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />

          {/* Avatar */}
          <span className="relative z-10 size-9 overflow-hidden rounded-full border-2 border-background bg-teal-600 text-xs font-bold text-white shadow-lg shadow-teal-500/20">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name}
                fill
                unoptimized
                sizes="36px"
                className="object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center">
                {initials || "U"}
              </span>
            )}
          </span>
        </motion.span>



        <span className="hidden flex-col items-start leading-tight md:flex">
          <span className="max-w-[110px] truncate text-xs font-bold text-foreground">
            {user.name}
          </span>

          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide",
              roleBadgeClass
            )}
          >
            {roleLabel}
          </span>
        </span>

        <ChevronDown
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            role="menu"
            initial={{
              opacity: 0,
              y: mobile ? -6 : 8,
              scale: mobile ? 0.99 : 0.97,
              height: mobile ? 0 : "auto",
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              height: "auto",
            }}
            exit={{
              opacity: 0,
              y: mobile ? -6 : 8,
              scale: mobile ? 0.99 : 0.97,
              height: mobile ? 0 : "auto",
            }}
            transition={{
              duration: 0.2,
              ease: "easeOut",
            }}
            className={cn(
              "z-50 overflow-hidden rounded-2xl border border-border bg-background p-2 text-foreground shadow-xl shadow-black/10 dark:shadow-black/40",
              mobile
                ? "relative mt-3 w-full origin-top"
                : "absolute top-full right-0 mt-2 w-64 origin-top-right"
            )}
          >
            {/* User Information */}
            <div className="border-b border-border/50 px-3 py-2.5 dark:border-border/40">
              <p className="truncate text-sm font-bold text-foreground">
                {user.name}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>

              <span
                className={cn(
                  "mt-2 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                  roleBadgeClass
                )}
              >
                {roleLabel}
              </span>
            </div>

            {/* Menu Items */}
            <div className="py-1.5">
              {menuItems.map((item) => {
                const Icon = item.icon

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-all hover:bg-teal-500/10 hover:text-teal-600 dark:hover:bg-teal-500/5 dark:hover:text-teal-400"
                  >
                    <Icon className="size-4 shrink-0" />

                    {item.label}
                  </Link>
                )
              })}
            </div>

            {/* Logout */}
            <div className="border-t border-border/50 pt-1.5 dark:border-border/40">
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-500 transition-all hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="size-4 shrink-0" />

                {loggingOut
                  ? "Logging out..."
                  : t.nav.logout}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
