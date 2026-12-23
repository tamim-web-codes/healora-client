
"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Languages,
  Menu,
  Moon,
  Sun,
  X,
  Heart,
  ChevronDown,
  ArrowRight,
} from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"
import { UserMenu } from "@/components/user-menu"
import { authClient } from "@/lib/auth-client"
import { languages, type Lang } from "@/lib/i18n/translations"
import { cn } from "@/lib/utils"

export function Navbar() {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const { lang, setLang, t } = useLanguage()
  const { data: session, isPending } = authClient.useSession()

  const [mounted, setMounted] = React.useState(false)
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setOpen(false)
      }
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"
  const user = session?.user

  if (pathname.startsWith("/dashboard")) return null

  const navLinks = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.findSpecialists, href: "/specialists" },
    { label: t.nav.clinicsDepartments, href: "/departments" },
    { label: t.nav.howItWorks, href: "/#how-it-works" },
    { label: t.nav.aiHealthAssistant, href: "/ai-health-assistant" },
  ]

  return (
    <motion.header
      initial={{ y: -25, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/85 shadow-sm shadow-black/[0.02] backdrop-blur-2xl"
    >
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Brand Logo */}
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="group flex shrink-0 items-center gap-3"
        >
          <div className="relative flex size-10 items-center justify-center overflow-hidden rounded-2xl bg-teal-600 shadow-lg shadow-teal-600/20 ring-1 ring-teal-500/20 transition duration-300 group-hover:scale-105 group-hover:shadow-teal-500/30 sm:size-11">
            <Image
              src="/healora-logo.jpg"
              alt="Healora Health logo"
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 640px) 40px, 44px"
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

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 xl:flex">
          {navLinks.map((link, index) => (
            <motion.div
              key={link.href}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07 }}
            >
              <Link
                href={link.href}
                className="group relative flex items-center rounded-full px-3.5 py-2.5 text-[13px] font-semibold text-muted-foreground transition-all duration-200 hover:bg-teal-500/10 hover:text-teal-600 dark:hover:text-teal-400"
              >
                {link.label}
                <span className="absolute bottom-1 left-1/2 h-0.5 w-0 -translate-x-1/2 rounded-full bg-teal-600 transition-all duration-300 group-hover:w-1/2" />
              </Link>
            </motion.div>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">

          {/* Language Switcher */}
          <div className="group relative">
            <div className="flex h-10 items-center gap-2 rounded-full border border-border/70 bg-muted/40 px-3 transition-all hover:border-teal-500/40 hover:bg-teal-500/5">
              <Languages className="size-4 text-teal-600" />

              <select
                aria-label={t.nav.language}
                value={mounted ? lang : "en"}
                onChange={(e) => setLang(e.target.value as Lang)}
                className="max-w-[85px] cursor-pointer appearance-none bg-transparent text-xs font-bold text-foreground outline-none"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>

              <ChevronDown className="size-3 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Theme Toggle */}
          <Button
            variant="outline"
            size="icon"
            aria-label={t.nav.toggleTheme}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="size-10 cursor-pointer rounded-full border-border/70 bg-muted/40 transition-all duration-300 hover:rotate-12 hover:border-teal-500/40 hover:bg-teal-500/10 hover:text-teal-600"
          >
            {mounted ? (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? "sun" : "moon"}
                  initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                >
                  {isDark ? (
                    <Sun className="size-[18px]" />
                  ) : (
                    <Moon className="size-[18px]" />
                  )}
                </motion.span>
              </AnimatePresence>
            ) : (
              <span className="size-4" />
            )}
          </Button>

          {/* Desktop Authentication */}
          <div className="hidden items-center gap-2 sm:flex">
            {isPending ? (
              <div className="size-10 animate-pulse rounded-full bg-muted" />
            ) : user ? (
              <UserMenu user={user} />
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "h-10 cursor-pointer rounded-full px-4 font-semibold text-muted-foreground transition-all hover:bg-teal-500/10 hover:text-teal-600"
                  )}
                >
                  {t.nav.login}
                </Link>

                <Link
                  href="/register"
                  className="group inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-teal-600 px-5 text-sm font-bold text-white shadow-lg shadow-teal-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-xl hover:shadow-teal-600/30"
                >
                  {t.nav.register}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="outline"
            size="icon"
            aria-label={t.nav.toggleMenu}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="size-10 cursor-pointer rounded-full border-border/70 xl:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? "close" : "menu"}
                initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                transition={{ duration: 0.18 }}
              >
                {open ? (
                  <X className="size-5" />
                ) : (
                  <Menu className="size-5" />
                )}
              </motion.span>
            </AnimatePresence>
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-border/50 bg-background/95 backdrop-blur-2xl xl:hidden"
          >
            <nav className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-4 sm:px-6 lg:px-8">

              {/* Mobile Brand */}
              <div className="mb-3 flex items-center gap-2 border-b border-border/50 pb-3">
                <Heart className="size-4 fill-teal-600 text-teal-600" />
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Your Health, Our Priority
                </span>
              </div>

              {navLinks.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-muted-foreground transition-all duration-200 hover:bg-teal-500/10 hover:text-teal-600"
                  >
                    {link.label}
                    <ArrowRight className="size-4 opacity-0 transition-all group-hover:opacity-100" />
                  </Link>
                </motion.div>
              ))}
              {/* Mobile Auth */}
              <div className="mt-3 border-t border-border/50 pt-4">
                {isPending ? (
                  <div className="size-10 animate-pulse rounded-full bg-muted" />
                ) : user ? (
                  <UserMenu user={user} mobile />
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "h-11 cursor-pointer rounded-full font-bold"
                      )}
                    >
                      {t.nav.login}
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-teal-600 px-4 text-sm font-bold text-white shadow-md shadow-teal-600/20 transition-colors hover:bg-teal-700"
                    >
                      {t.nav.register}
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
