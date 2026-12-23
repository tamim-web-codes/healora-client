"use client"

import { motion } from "framer-motion"
import {
  BadgeCheck,
  BarChart3,
  Bookmark,
  Building2,
  CalendarClock,
  CalendarDays,
  CreditCard,
  FileBadge,
  HelpCircle,
  Home,
  Landmark,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sparkles,
  UserCog,
  UserRound,
  Users,
  X,
  ArrowUpRight,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"


import { authClient } from "@/lib/auth-client"
import { useLanguage } from "@/components/language-provider"
import type { Translations } from "@/lib/i18n/translations"
import { ROLES, isRole, type Role } from "@/lib/roles"
import { cn } from "@/lib/utils"
import * as React from "react"
export type SidebarUser = {
  name: string
  email?: string
  image?: string | null
}

export type SidebarNavItem = {
  id: string
  label: string
  href: string
  icon: LucideIcon
}

type SidebarProps = {
  role?: Role
  user?: Partial<SidebarUser>
  activeItem?: string
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  onNavigate?: (item: SidebarNavItem) => void
  className?: string
}


function roleLabel(role: Role, t: Translations) {
  if (role === ROLES.ADMIN) return t.sidebar.roleAdmin
  if (role === ROLES.OPERATOR) return t.sidebar.roleOperator
  return t.sidebar.rolePatient
}

function getNavigation(role: Role, t: Translations): SidebarNavItem[] {

  const base = `/dashboard/${role}`

  const profile: SidebarNavItem = {
    id: "profile",
    label: t.sidebar.profileSettings,
    href: `${base}/profile`,
    icon: UserCog,
  }

  if (role === ROLES.OPERATOR) {
    return [
      {
        id: "slots",
        label: t.sidebar.scheduleSlots,
        href: `${base}/slots`,
        icon: CalendarClock,
      },
      {
        id: "queue",
        label: t.sidebar.patientQueue,
        href: `${base}/patients`,
        icon: Users,
      },
      {
        id: "credentials",
        label: t.sidebar.credentialsDocuments,
        href: `${base}/credentials`,
        icon: FileBadge,
      },
      {
        id: "analytics",
        label: t.sidebar.analyticsEarnings,
        href: `${base}/analytics`,
        icon: BarChart3,
      },
      profile,
    ]
  }

  if (role === ROLES.ADMIN) {
    return [
      {
        id: "doctors",
        label: t.sidebar.doctorVerification,
        href: `${base}/doctors`,
        icon: BadgeCheck,
      },
      {
        id: "departments",
        label: t.sidebar.departments,
        href: `${base}/departments`,
        icon: Building2,
      },
      {
        id: "users",
        label: t.sidebar.usersRoles,
        href: `${base}/users`,
        icon: UserRound,
      },
      {
        id: "bookings",
        label: t.sidebar.allBookings,
        href: `${base}/bookings`,
        icon: Landmark,
      },
      {
        id: "transactions",
        label: t.sidebar.transactionAudit,
        href: `${base}/transactions`,
        icon: Landmark,
      },
      {
        id: "analytics",
        label: t.sidebar.platformAnalytics,
        href: `${base}/analytics`,
        icon: BarChart3,
      },
      profile,
    ]
  }

  return [
    {
      id: "appointments",
      label: t.sidebar.myAppointments,
      href: `${base}/appointments`,
      icon: CalendarDays,
    },
    {
      id: "saved-specialists",
      label: t.sidebar.savedSpecialists,
      href: `${base}/saved-specialists`,
      icon: Bookmark,
    },
    {
      id: "payments",
      label: t.sidebar.paymentHistory,
      href: `${base}/payments`,
      icon: CreditCard,
    },
    {
      id: "assistant",
      label: t.sidebar.aiHealthAssistant,
      href: "/ai-health-assistant",
      icon: Sparkles,
    },
    profile,
  ]
}

function getQuickLinks(role: Role, t: Translations): SidebarNavItem[] {
  const shared: SidebarNavItem[] = [
    {
      id: "quick-home",
      label: t.nav.home,
      href: "/",
      icon: Home,
    },
    {
      id: "quick-specialists",
      label: t.nav.findSpecialists,
      href: "/specialists",
      icon: Search,
    },
    {
      id: "quick-departments",
      label: t.nav.clinicsDepartments,
      href: "/departments",
      icon: Building2,
    },
  ]

  if (role === ROLES.PATIENT) {
    return [
      ...shared,
      {
        id: "quick-how-it-works",
        label: t.nav.howItWorks,
        href: "/how-it-works",
        icon: HelpCircle,
      },
    ]
  }

  return [
    ...shared,
    {
      id: "quick-assistant",
      label: t.nav.aiHealthAssistant,
      href: "/ai-health-assistant",
      icon: Sparkles,
    },
  ]
}

function SidebarContent({
  role,
  user,
  items,
  quickLinks,
  activeId,
  collapsed,
  showToggle,
  onToggle,
  onNavigate,
}: {
  role: Role
  user: SidebarUser
  items: SidebarNavItem[]
  quickLinks: SidebarNavItem[]
  activeId: string
  collapsed: boolean
  showToggle: boolean
  onToggle?: () => void
  onNavigate?: (item: SidebarNavItem) => void
}) {
  const { t } = useLanguage()
  const initials = user.name
    .replace(/^Dr\.\s*/i, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  return (
    <>
      <div
        className={cn(
          "flex h-16 shrink-0 items-center gap-3 border-b border-slate-100 px-4 dark:border-slate-800",
          collapsed && "justify-center px-0"
        )}
      >
        {/* Brand Logo */}
        <Link
          href="/"

          className="group flex shrink-0 items-center gap-3"
        >
          <div className="relative flex size-11 items-center justify-center overflow-hidden rounded-2xl bg-teal-600 shadow-lg shadow-teal-600/20 ring-1 ring-teal-500/20 transition duration-300 group-hover:scale-105 group-hover:shadow-teal-500/30">
            <Image
              src="/healora-logo.jpg"
              alt="Healora Health logo"
              fill
              unoptimized
              className="object-cover"
              sizes="44px"
              priority
            />
          </div>

          <div className="flex flex-col">
            <span className="text-xl font-extrabold leading-tight tracking-tight text-foreground">
              Healora
              <span className="text-teal-600">.</span>
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Health & Wellness
            </span>
          </div>
        </Link>

        {showToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? t.sidebar.expand : t.sidebar.collapse}
            title={collapsed ? t.sidebar.expand : t.sidebar.collapse}
            className={cn(
              "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/30 dark:hover:bg-slate-800 dark:hover:text-slate-200",
              collapsed && "absolute top-4 right-[-14px] z-10 bg-white shadow-sm dark:bg-slate-900"
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </button>
        )}
      </div>

      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {!collapsed && (
          <p className="px-3 pb-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase dark:text-slate-500">
            {roleLabel(role, t)}
          </p>
        )}
        {items.map((item) => {
          const Icon = item.icon
          const active = item.id === activeId

          return (
            <Link
              key={item.id}
              href={item.href}
              title={collapsed ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              onClick={() => onNavigate?.(item)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/30",
                collapsed && "justify-center px-0",
                active
                  ? "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              )}
            >
              <Icon className="size-[18px] shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          )
        })}

        <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          {!collapsed && (
            <p className="px-3 pb-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase dark:text-slate-500">
              {t.sidebar.quickLinks}
            </p>
          )}
          <div className="space-y-1">
            {quickLinks.map((item) => {
              const Icon = item.icon

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  onClick={() => onNavigate?.(item)}
                  className={cn(
                    "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-teal-50/70 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/30 dark:text-slate-400 dark:hover:bg-teal-500/10 dark:hover:text-teal-300",
                    collapsed && "justify-center px-0"
                  )}
                >
                  <Icon className="size-[18px] shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      <ArrowUpRight className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                    </>
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      <div className="shrink-0 border-t border-slate-100 p-3 dark:border-slate-800">
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl p-2",
            collapsed && "justify-center px-0"
          )}
        >
          <span className="relative flex size-10 shrink-0 overflow-hidden rounded-full bg-teal-600 text-xs font-bold text-white ring-2 ring-teal-500/20">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name}
                fill
                unoptimized
                sizes="40px"
                className="object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center">
                {initials || "U"}
              </span>
            )}
          </span>
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                {user.name}
              </span>
              <span className="block truncate text-xs text-slate-400 dark:text-slate-500">
                {roleLabel(role, t)}
              </span>
            </span>
          )}
        </div>
      </div>
    </>
  )
}

export function DashboardSidebar({
  role = ROLES.PATIENT,
  user,
  activeItem,
  collapsed: collapsedProp,
  onCollapsedChange,
  onNavigate,
  className,
}: SidebarProps) {
  const pathname = usePathname()
  const { t } = useLanguage()
  const { data: session } = authClient.useSession()
  const [internalCollapsed, setInternalCollapsed] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  const collapsed = collapsedProp ?? internalCollapsed
  const items = React.useMemo(() => getNavigation(role, t), [role, t])

  const sessionUser = session?.user
  const displayRole: Role = isRole(sessionUser?.role) ? sessionUser.role : role
  const quickLinks = React.useMemo(
    () => getQuickLinks(displayRole, t),
    [displayRole, t]
  )
  const displayUser: SidebarUser = {
    name: user?.name ?? sessionUser?.name ?? t.sidebar.guest,
    email: user?.email ?? sessionUser?.email,
    image: user?.image ?? sessionUser?.image,
  }

  const derivedActive =
    [...items]
      .sort((a, b) => b.href.length - a.href.length)
      .find(
        (item) =>
          pathname === item.href || pathname.startsWith(`${item.href}/`)
      )?.id ?? items[0]?.id ?? ""
  const activeId = activeItem ?? derivedActive

  function toggleCollapsed() {
    const next = !collapsed
    if (collapsedProp === undefined) setInternalCollapsed(next)
    onCollapsedChange?.(next)
  }

  return (
    <>
      <aside
        data-collapsed={collapsed}
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-300 ease-out dark:border-slate-800 dark:bg-slate-900 lg:flex",
          collapsed ? "w-[76px]" : "w-64",
          className
        )}
      >
        <SidebarContent
          role={displayRole}
          user={displayUser}
          items={items}
          quickLinks={quickLinks}
          activeId={activeId}
          collapsed={collapsed}
          showToggle
          onToggle={toggleCollapsed}
          onNavigate={onNavigate}
        />
      </aside>

      <div className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label={t.sidebar.openMenu}
          className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-teal-500/40 hover:text-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <Menu className="size-5" />
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label={t.sidebar.closeMenu}
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 cursor-default bg-slate-950/50 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: -288 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label={t.sidebar.closeMenu}
              className="absolute top-4 right-3 z-10 flex size-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="size-4" />
            </button>
            <SidebarContent
              role={displayRole}
              user={displayUser}
              items={items}
              quickLinks={quickLinks}
              activeId={activeId}
              collapsed={false}
              showToggle={false}
              onNavigate={(item) => {
                onNavigate?.(item)
                setMobileOpen(false)
              }}
            />
          </motion.aside>
        </div>
      )}
    </>
  )
}
