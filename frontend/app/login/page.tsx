
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  Eye,
  EyeOff,
  LogIn,
  Mail,
  LockKeyhole,
  HeartPulse,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import Image from "next/image"

export default function LoginPage() {
  const { t } = useLanguage()
  const router = useRouter()

  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  function validatePassword(value: string) {
    return (
      value.length >= 6 &&
      /[A-Z]/.test(value) &&
      /[a-z]/.test(value)
    )
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!email.trim() || !password) {
      toast.error(t.login.fillRequired)
      return
    }

    if (!validatePassword(password)) {
      toast.error(t.login.passwordInvalid)
      return
    }

    setLoading(true)

    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/",
      })

      if (error) {
        toast.error(error.message || t.login.error)
        return
      }

      toast.success(t.login.success)

      setEmail("")
      setPassword("")
      router.push("/")
    } catch {
      toast.error(t.login.error)
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleLogin() {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
    })

    if (error) {
      toast.info(t.login.googleNotConfigured)
    }
  }

  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6 lg:py-16">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-40 top-10 size-96 rounded-full bg-teal-500/[0.07] blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 size-96 rounded-full bg-cyan-500/[0.07] blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-6xl items-center justify-center">
        {/* Login Card */}
        <motion.section
          initial={{ opacity: 0, y: 25, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto w-full max-w-md"
        >
          <div className="rounded-[28px] border border-border/70 bg-card/90 p-6 shadow-2xl shadow-teal-950/[0.06] backdrop-blur-xl sm:p-9">

            {/* Card Header */}
            <div className="mb-8 text-center">

              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl ">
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
              </div>

              <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-teal-600">
                <Sparkles className="size-3.5" />
                Welcome Back
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
                {t.login.title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t.login.subtitle}
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={onSubmit} className="space-y-5">

              {/* Email */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-semibold text-foreground"
                >
                  {t.login.email}
                </label>

                <div className="group relative">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-teal-600" />

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.login.emailPlaceholder}
                    autoComplete="email"
                    className="h-12 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm text-foreground outline-none transition-all duration-200 placeholder:text-muted-foreground/60 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-foreground"
                >
                  {t.login.password}
                </label>

                <div className="group relative">
                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-teal-600" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.login.passwordPlaceholder}
                    autoComplete="current-password"
                    className="h-12 w-full rounded-xl border border-input bg-background pl-11 pr-12 text-sm text-foreground outline-none transition-all duration-200 placeholder:text-muted-foreground/60 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-teal-600"
                    aria-label={
                      showPassword
                        ? t.login.hidePassword
                        : t.login.showPassword
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="size-[18px]" />
                    ) : (
                      <Eye className="size-[18px]" />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="group h-12 w-full cursor-pointer rounded-xl bg-teal-600 text-sm font-bold text-white shadow-lg shadow-teal-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-xl hover:shadow-teal-600/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    {t.login.loading}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <LogIn className="size-[18px]" />
                    {t.login.submit}

                  </span>
                )}
              </Button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium text-muted-foreground">
                {t.login.or}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Google Login */}
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleLogin}
              className="h-12 w-full cursor-pointer rounded-xl border-border bg-background text-sm font-semibold transition-all duration-200 hover:border-teal-500/40 hover:bg-teal-500/5 hover:text-foreground"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.67-2.84z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {t.login.google}
            </Button>

            {/* Register Link */}
            <p className="mt-7 text-center text-sm text-muted-foreground">
              {t.login.noAccount}{" "}
              <Link
                href="/register"
                className="cursor-pointer font-bold text-teal-600 underline-offset-4 transition-colors hover:text-teal-700 hover:underline dark:text-teal-400"
              >
                {t.login.register}
              </Link>
            </p>

            {/* Security Note */}
            <div className="mt-6 flex items-center justify-center gap-2 border-t border-border/60 pt-5 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-teal-600" />
              Secure access to your healthcare account
            </div>
          </div>
        </motion.section>
      </div>
    </main>
  )
}
