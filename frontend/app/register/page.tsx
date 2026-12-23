"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { AnimatePresence, motion, type Variants } from "framer-motion"
import {
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Stethoscope,
  UploadCloud,
  User,
  UserPlus,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { apiFetch } from "@/lib/api-fetch"
import { authClient } from "@/lib/auth-client"
import { ROLES, type Role } from "@/lib/roles"
import { uploadImage } from "@/lib/upload-image"
import { cn } from "@/lib/utils"

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export default function RegisterPage() {
  const { t } = useLanguage()
  const router = useRouter()

  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [role, setRole] = React.useState<Role>(ROLES.PATIENT)
  const [profileImageUrl, setProfileImageUrl] = React.useState("")
  const [imageUploading, setImageUploading] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  // Specialist credentials (UI captured; persisted once doctor onboarding API is wired)
  const [department, setDepartment] = React.useState("")
  const [specialtyTitle, setSpecialtyTitle] = React.useState("")
  const [bio, setBio] = React.useState("")
  const [licenseNumber, setLicenseNumber] = React.useState("")
  const [licenseDocumentUrl, setLicenseDocumentUrl] = React.useState("")
  const [licenseUploading, setLicenseUploading] = React.useState(false)
  const [consultationFee, setConsultationFee] = React.useState("")
  const [clinicAffiliation, setClinicAffiliation] = React.useState("")
  const [city, setCity] = React.useState("")
  const [departmentOptions, setDepartmentOptions] = React.useState<string[]>([])

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadDepartments() {
      try {
        const response = await fetch(`${API_URL}/api/departments`, {
          signal: controller.signal,
          cache: "no-store",
        })
        const json = (await response.json()) as {
          ok?: boolean
          data?: Array<{ name: string }>
        }
        if (response.ok && json.ok) {
          setDepartmentOptions((json.data ?? []).map((item) => item.name))
        }
      } catch (err) {
        if (!(err instanceof DOMException && err.name === "AbortError")) {
          setDepartmentOptions([])
        }
      }
    }

    void loadDepartments()
    return () => controller.abort()
  }, [])

  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const licenseFileInputRef = React.useRef<HTMLInputElement>(null)
  const isDoctor = role === ROLES.OPERATOR

  function validatePassword(value: string) {
    return value.length >= 6 && /[A-Z]/.test(value) && /[a-z]/.test(value)
  }

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error(t.register.imageInvalid)
      e.target.value = ""
      return
    }

    setImageUploading(true)
    try {
      const formData = new FormData()
      formData.append("image", file)
      const result = await uploadImage(formData)

      if (!result.url) {
        toast.error(result.error || t.register.imageFailed)
        return
      }

      setProfileImageUrl(result.url)
      toast.success(t.register.uploaded)
    } catch {
      toast.error(t.register.imageFailed)
    } finally {
      setImageUploading(false)
      e.target.value = ""
    }
  }

  function removeImage() {
    setProfileImageUrl("")
    toast.success(t.register.removeImage)
  }

  async function handleLicenseDocumentChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error(t.register.imageInvalid)
      e.target.value = ""
      return
    }

    setLicenseUploading(true)
    try {
      const formData = new FormData()
      formData.append("image", file)
      const result = await uploadImage(formData)

      if (!result.url) {
        toast.error(result.error || t.register.imageFailed)
        return
      }

      setLicenseDocumentUrl(result.url)
      toast.success(t.register.licenseDocumentUploaded)
    } catch {
      toast.error(t.register.imageFailed)
    } finally {
      setLicenseUploading(false)
      e.target.value = ""
    }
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

    if (isDoctor && !department) {
      toast.error(t.register.fillRequired)
      return
    }

    setLoading(true)
    try {
      const { data, error } = await authClient.signUp.email({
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

      if (isDoctor) {
        const userId = data?.user?.id
        if (userId) {
          try {
            const res = await apiFetch(`/api/doctors`, {
              method: "POST",
              auth: true,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId,
                name: name.trim(),
                email: email.trim(),
                phone: phone.trim(),
                image: profileImageUrl,
                role: "operator",
                department,
                specialtyTitle: specialtyTitle.trim(),
                bio: bio.trim(),
                licenseNumber: licenseNumber.trim(),
                licenseDocumentUrl: licenseDocumentUrl.trim(),
                consultationFee: Number(consultationFee) || 0,
                clinicAffiliation: clinicAffiliation.trim(),
                city: city.trim(),
              }),
            })
            const json = (await res.json()) as { ok?: boolean }
            if (!res.ok || !json.ok) {
              toast.error(t.register.profileSaveFailed)
            }
          } catch {
            toast.error(t.register.profileSaveFailed)
          }
        } else {
          toast.error(t.register.profileSaveFailed)
        }
      }

      toast.success(t.register.success)
      setName("")
      setEmail("")
      setPassword("")
      setPhone("")
      setProfileImageUrl("")
      setDepartment("")
      setSpecialtyTitle("")
      setLicenseNumber("")
      setLicenseDocumentUrl("")
      setConsultationFee("")
      setClinicAffiliation("")
      setCity("")
      setRole(ROLES.PATIENT)
      router.push("/")
    } catch {
      toast.error(t.register.error)
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    "h-11 rounded-xl border-input bg-background/70 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"

  return (
    <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-background px-4 py-10">
      <div className="pointer-events-none absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full bg-teal-400/10 blur-3xl dark:bg-teal-400/5" />
      <div className="pointer-events-none absolute -bottom-40 right-0 size-96 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-400/5" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative w-full max-w-2xl"
      >
        <div className="overflow-hidden rounded-[28px] border border-border/70 bg-card/90 shadow-xl shadow-black/5 backdrop-blur-sm dark:border-border/60">
          <div className="pointer-events-none h-1.5 bg-linear-to-r from-teal-500 via-emerald-500 to-sky-500" />

          <div className="px-5 py-7 sm:px-9 sm:py-9">
            {/* Header */}
            <motion.div variants={fadeUp} initial="hidden" animate="show" className="mb-7 text-center">
              <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl shadow-lg shadow-teal-500/20">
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
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {t.register.title}
              </h1>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                {t.register.subtitle}
              </p>
            </motion.div>

            <form onSubmit={onSubmit} className="space-y-5">
              {/* Role selection cards */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t.register.role}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={!isDoctor}
                  onClick={() => setRole(ROLES.PATIENT)}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200",
                    !isDoctor
                      ? "border-teal-500 bg-teal-50/80 shadow-sm ring-1 ring-teal-500/20 dark:bg-teal-500/10"
                      : "border-border bg-background/60 hover:border-teal-400/60 hover:bg-accent/40"
                  )}
                >
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", !isDoctor ? "bg-teal-600 text-white" : "bg-muted text-muted-foreground")}>
                    <User className="size-4.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{t.register.rolePatient}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{t.register.rolePatientHint}</span>
                  </span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={isDoctor}
                  onClick={() => setRole(ROLES.OPERATOR)}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200",
                    isDoctor
                      ? "border-teal-500 bg-teal-50/80 shadow-sm ring-1 ring-teal-500/20 dark:bg-teal-500/10"
                      : "border-border bg-background/60 hover:border-teal-400/60 hover:bg-accent/40"
                  )}
                >
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", isDoctor ? "bg-teal-600 text-white" : "bg-muted text-muted-foreground")}>
                    <Stethoscope className="size-4.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{t.register.roleDoctor}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{t.register.roleDoctorHint}</span>
                  </span>
                </button>
              </motion.div>

              {/* Common fields */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">{t.register.name} *</Label>
                  <div className="relative">
                    <User className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.register.namePlaceholder} className={cn(inputClass, "pl-9")} required />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">{t.register.email} *</Label>
                  <div className="relative">
                    <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.register.emailPlaceholder} className={cn(inputClass, "pl-9")} required />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">{t.register.password} *</Label>
                  <div className="relative">
                    <LockKeyhole className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.register.passwordPlaceholder}
                      className={cn(inputClass, "pl-9 pr-10")}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? t.register.hidePassword : t.register.showPassword}
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition hover:text-teal-600"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-muted-foreground">{t.register.passwordHint}</p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="phone">{t.register.phone}</Label>
                  <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.register.phonePlaceholder} className={inputClass} />
                </div>
              </motion.div>

              {/* Profile image */}
              <motion.div variants={fadeUp} initial="hidden" animate="show" className="space-y-1.5">
                <Label>{t.register.profileImageUrl}</Label>
                {profileImageUrl ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-teal-200/70 bg-teal-50/60 p-3 dark:border-teal-500/20 dark:bg-teal-500/10">
                    <Image
                      src={profileImageUrl}
                      alt="Profile preview"
                      width={56}
                      height={56}
                      unoptimized
                      className="size-14 rounded-xl border border-border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-400">
                        <CheckCircle2 className="size-4" />
                        {t.register.uploaded}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{t.register.uploadedHint}</p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-1 text-xs font-semibold text-teal-600 hover:underline"
                      >
                        {t.register.changeImage}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={removeImage}
                      aria-label={t.register.removeImage}
                      className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-background text-muted-foreground transition hover:bg-rose-500 hover:text-white"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                      value={profileImageUrl}
                      onChange={(e) => setProfileImageUrl(e.target.value)}
                      placeholder={t.register.profileImagePlaceholder}
                      className={inputClass}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={imageUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="h-11 shrink-0 rounded-xl border-teal-200 bg-teal-50/60 px-4 font-semibold text-teal-700 hover:bg-teal-100 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/20"
                    >
                      {imageUploading ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <UploadCloud className="size-4" />
                      )}
                      {imageUploading ? t.register.uploading : t.register.upload}
                    </Button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={imageUploading}
                />
              </motion.div>

              {/* Specialist credentials */}
              <AnimatePresence initial={false}>
                {isDoctor && (
                  <motion.div
                    key="specialis"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-2xl border border-teal-200/70 bg-teal-50/40 p-4 dark:border-teal-500/20 dark:bg-teal-500/[0.06] sm:p-5">
                      <div className="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-teal-700 uppercase dark:text-teal-400">
                        <Stethoscope className="size-4" />
                        {t.register.specialistCredentials}
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor="department">{t.register.department} *</Label>
                          <select
                            id="department"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className={cn(inputClass, "w-full cursor-pointer border border-teal-200/70 px-3")}
                            required
                          >
                            <option value="">Category</option>
                            {departmentOptions.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="specialtyTitle">{t.register.specialtyTitle}</Label>
                          <Input id="specialtyTitle" value={specialtyTitle} onChange={(e) => setSpecialtyTitle(e.target.value)} placeholder={t.register.specialtyPlaceholder} className={inputClass} />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <Label htmlFor="bio">{t.register.bio}</Label>
                          <textarea
                            id="bio"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder={t.register.bioPlaceholder}

                            rows={4}
                            className={cn(inputClass, "h-32 w-full resize-y px-3 border border-teal-200/70 py-2.5 sm:h-36")}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="licenseNumber">{t.register.licenseNumber}</Label>
                          <Input id="licenseNumber" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} placeholder={t.register.licensePlaceholder} className={inputClass} />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="consultationFee">{t.register.consultationFee}</Label>
                          <Input id="consultationFee" type="number" min="0" value={consultationFee} onChange={(e) => setConsultationFee(e.target.value)} placeholder={t.register.feePlaceholder} className={inputClass} />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="clinicAffiliation">{t.register.clinicAffiliation}</Label>
                          <div className="relative">
                            <Building2 className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input id="clinicAffiliation" value={clinicAffiliation} onChange={(e) => setClinicAffiliation(e.target.value)} placeholder={t.register.clinicPlaceholder} className={cn(inputClass, "pl-9")} />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="city">{t.register.city}</Label>
                          <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder={t.register.cityPlaceholder} className={inputClass} />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <Label htmlFor="licenseDocumentUrl">
                            {t.register.licenseDocumentUrl}
                          </Label>
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <Input
                              id="licenseDocumentUrl"
                              type="url"
                              value={licenseDocumentUrl}
                              onChange={(e) => setLicenseDocumentUrl(e.target.value)}
                              placeholder={t.register.licenseDocumentPlaceholder}
                              className={inputClass}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              disabled={licenseUploading}
                              onClick={() => licenseFileInputRef.current?.click()}
                              className="h-11 shrink-0 rounded-xl border-teal-200 bg-teal-50/60 px-4 font-semibold text-teal-700 hover:bg-teal-100 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/20"
                            >
                              {licenseUploading ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <UploadCloud className="size-4" />
                              )}
                              {licenseUploading
                                ? t.register.uploading
                                : t.register.upload}
                            </Button>
                            {licenseDocumentUrl && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={t.register.removeDocument}
                                onClick={() => setLicenseDocumentUrl("")}
                                className="h-11 w-11 shrink-0 rounded-xl text-muted-foreground hover:text-rose-600"
                              >
                                <X className="size-4" />
                              </Button>
                            )}
                          </div>
                          <input
                            ref={licenseFileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleLicenseDocumentChange}
                            className="hidden"
                            disabled={licenseUploading}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                type="submit"
                disabled={loading || imageUploading || licenseUploading}
                className="h-12 w-full cursor-pointer rounded-xl bg-linear-to-r from-teal-600 to-emerald-600 text-sm font-semibold text-white shadow-lg shadow-teal-600/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-teal-600/25 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    {t.register.loading}
                  </>
                ) : (
                  <>
                    <UserPlus className="mr-2 size-4" />
                    {t.register.submit}
                  </>
                )}
              </Button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              {t.register.hasAccount}{" "}
              <Link href="/login" className="font-semibold text-teal-600 transition hover:text-teal-700 hover:underline">
                {t.register.login}
              </Link>
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 border-t border-border pt-5 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-teal-600" />
              Secure access to your healthcare account
            </div>
          </div>
        </div>
      </motion.div>
    </main>
  )
}
