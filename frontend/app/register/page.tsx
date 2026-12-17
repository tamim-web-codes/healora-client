
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  Eye,
  EyeOff,
  HeartPulse,
  User,
  Mail,
  LockKeyhole,
  UploadCloud,
  ImagePlus,
  X,
  UserPlus,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  CheckCircle2,
  Loader2,
  ArrowRight,
} from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { ROLES, type Role } from "@/lib/roles"
import { uploadImage } from "@/lib/upload-image"
import Image from "next/image"

export default function RegisterPage() {
  const { t } = useLanguage()
  const router = useRouter()

  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [role, setRole] = React.useState<Role>(ROLES.PATIENT)
  const [profileImageUrl, setProfileImageUrl] = React.useState("")
  const [imageUploading, setImageUploading] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  const fileInputRef = React.useRef<HTMLInputElement>(null)

  function validatePassword(value: string) {
    return (
      value.length >= 6 &&
      /[A-Z]/.test(value) &&
      /[a-z]/.test(value)
    )
  }

  async function handleImageChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.")
      e.target.value = ""
      return
    }

    setImageUploading(true)

    try {
      const formData = new FormData()
      formData.append("image", file)

      const result = await uploadImage(formData)

      if (!result.url) {
        toast.error(result.error || "Image upload failed.")
        return
      }

      setProfileImageUrl(result.url)
      toast.success("Profile image uploaded successfully!")
    } catch {
      toast.error("Unable to upload image. Please try again.")
    } finally {
      setImageUploading(false)
      e.target.value = ""
    }
  }

  function removeImage() {
    setProfileImageUrl("")
    toast.success("Profile image removed.")
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!name.trim() || !email.trim() || !password) {
      toast.error(t.register.fillRequired)
      return
    }

    if (!validatePassword(password)) {
      toast.error(t.register.passwordInvalid)
      return
    }

    setLoading(true)

    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: profileImageUrl || undefined,
        role,
      })

      if (error) {
        toast.error(error.message || t.register.error)
        return
      }

      toast.success(t.register.success)

      setName("")
      setEmail("")
      setPassword("")
      setProfileImageUrl("")
      setRole(ROLES.PATIENT)
      router.push("/")
    } catch {
      toast.error(t.register.error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-10">

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="rounded-[28px] border border-foreground/80 bg-card p-6 shadow-sm sm:p-9">

          {/* Header */}
          <div className="mb-7 text-center">

            <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-lg shadow-teal-500/20">
              <HeartPulse className="size-7" />
            </div>

            <div className="mb-2 flex items-center justify-center gap-2 text-xs font-bold tracking-[0.2em] text-teal-600">
              <Sparkles className="size-4" />
              JOIN HEALORA
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {t.register.title}
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {t.register.subtitle}
            </p>

          </div>

          {/* Registration Form */}
          <form onSubmit={onSubmit} className="space-y-5">

            {/* Name */}
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="text-sm font-semibold text-foreground"
              >
                {t.register.name}
              </label>

              <div className="relative">
                <User className="absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-foreground" />

                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.register.namePlaceholder}
                  className="h-12 w-full rounded-xl border border-input px-11 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-muted/40"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-semibold text-foreground"
              >
                {t.register.email}
              </label>

              <div className="relative">
                <Mail className="absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-foreground" />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.register.emailPlaceholder}
                  className="h-12 w-full rounded-xl border border-input px-11 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-muted/40"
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
                {t.register.password}
              </label>

              <div className="relative">
                <LockKeyhole className="absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-foreground" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.register.passwordPlaceholder}
                  className="h-12 w-full rounded-xl border border-input px-11 pr-12 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-muted/40"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground transition hover:text-teal-600"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff className="size-[18px]" />
                  ) : (
                    <Eye className="size-[18px]" />
                  )}
                </button>
              </div>

              <p className="text-xs text-muted-foreground">
                {t.register.passwordHint}
              </p>
            </div>

            {/* Role */}
            <div className="space-y-2">
              <label
                htmlFor="role"
                className="text-sm font-semibold text-foreground"
              >
                {t.register.role}
              </label>

              <div className="relative">
                <Stethoscope className="absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-foreground" />

                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as Role)}
                  className="h-12 w-full appearance-none rounded-xl border border-input px-11 text-sm text-foreground outline-none transition-all focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:bg-muted/40 cursor-pointer"
                >
                  <option value={ROLES.PATIENT}>
                    {t.register.rolePatient}
                  </option>
                  <option value={ROLES.OPERATOR}>
                    {t.register.roleDoctor}
                  </option>
                </select>
              </div>
            </div>

            {/* Modern Profile Image Upload */}
            <div className="space-y-2">

              <label className="text-sm font-semibold text-foreground">
                {t.register.profileImageUrl}
              </label>

              <div className="relative">

                {profileImageUrl ? (

                  /* Image Preview */
                  <div className="flex items-center gap-4 rounded-2xl border border-teal-500/30 bg-teal-50/50 p-4 dark:bg-teal-950/20">

                    <Image
                      src={profileImageUrl}
                      alt="Profile preview"
                      className="size-16 rounded-xl border border-border object-cover shadow-sm"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
                        <CheckCircle2 className="size-4" />
                        Image uploaded
                      </div>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Your profile image is ready.
                      </p>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-2 text-xs font-semibold text-teal-600 hover:underline"
                      >
                        Change image
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={removeImage}
                      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition hover:bg-destructive hover:text-white"
                      aria-label="Remove image"
                    >
                      <X className="size-4" />
                    </button>

                  </div>

                ) : (

                  /* Upload Area */
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={imageUploading}
                    className="group flex min-h-36 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-500/40 bg-teal-50/40 px-4 py-5 text-center cursor-pointer transition-all hover:border-teal-500 hover:bg-teal-50/80 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-950/10 dark:hover:bg-teal-950/30"
                  >
                    <div className="mb-3 flex size-12 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 transition-transform group-hover:scale-110">
                      {imageUploading ? (
                        <Loader2 className="size-6 animate-spin" />
                      ) : (
                        <ImagePlus className="size-6" />
                      )}
                    </div>

                    <p className="text-sm font-semibold text-foreground">
                      {imageUploading
                        ? "Uploading image..."
                        : "Upload your profile picture"}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Click to browse your device
                    </p>

                    <div className="mt-3 flex items-center gap-1 text-xs font-medium text-teal-600">
                      <UploadCloud className="size-3.5" />
                      Select Image
                    </div>
                  </button>

                )}

                <input
                  ref={fileInputRef}
                  id="profileImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={imageUploading}
                />

              </div>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading || imageUploading}
              className="h-12 w-full cursor-pointer rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 transition-all hover:from-teal-700 hover:to-teal-600 hover:shadow-teal-500/30 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  {t.register.loading}
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 size-[18px]" />
                
                  {t.register.submit}
                </>
              )}
            </Button>

          </form>

          {/* Login Link */}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t.register.hasAccount}{" "}
            <Link
              href="/login"
              className="font-semibold text-teal-600 transition hover:text-teal-700 hover:underline"
            >
              {t.register.login}
            </Link>
          </p>

          {/* Security Footer */}
          <div className="mt-7 border-t border-border pt-5">

            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-teal-600" />
              Secure access to your healthcare account
            </div>

          </div>

        </div>

        {/* Copyright */}
        <p className="mt-6 text-center text-xs text-muted-foreground">
          © 2026 Healora Health. All rights reserved.
        </p>

      </motion.div>
    </main>
  )
}
