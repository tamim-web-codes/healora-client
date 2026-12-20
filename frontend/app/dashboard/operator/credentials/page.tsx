"use client"

import * as React from "react"
import Image from "next/image"
import {
  BadgeCheck,
  Building2,
  ExternalLink,
  FileBadge,
  FileText,
  Loader2,
  MapPin,
  Save,
  ShieldCheck,
  Stethoscope,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { authClient } from "@/lib/auth-client"
import { uploadImage } from "@/lib/upload-image"
import { ROLES } from "@/lib/roles"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

type DoctorCredentials = {
  userId: string
  name: string
  email: string
  phone?: string
  image?: string
  department: string
  specialtyTitle: string
  bio?: string
  licenseNumber: string
  licenseDocumentUrl?: string
  consultationFee: number
  clinicAffiliation: string
  city: string
  isVerified?: boolean
}

type FormState = {
  name: string
  email: string
  phone: string
  image: string
  department: string
  specialtyTitle: string
  bio: string
  licenseNumber: string
  licenseDocumentUrl: string
  consultationFee: string
  clinicAffiliation: string
  city: string
}

function isImageUrl(url: string) {
  return (
    /\.(png|jpe?g|webp|gif|bmp)(\?.*)?$/i.test(url) ||
    url.includes("i.ibb.co")
  )
}

export default function OperatorCredentialsPage() {
  const { lang, t } = useLanguage()
  const { data: session, isPending } = authClient.useSession()
  const [doctor, setDoctor] =
    React.useState<DoctorCredentials | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)
  const [error, setError] = React.useState("")
  const [form, setForm] = React.useState<FormState>({
    name: "",
    email: "",
    phone: "",
    image: "",
    department: "",
    specialtyTitle: "",
    bio: "",
    licenseNumber: "",
    licenseDocumentUrl: "",
    consultationFee: "",
    clinicAffiliation: "",
    city: "",
  })

  const copy = {
    title: t.operatorDashboard.credentialsDocuments,
    subtitle:
      lang === "bn"
        ? "রেজিস্ট্রেশনে দেওয়া তথ্য আপডেট করুন এবং ডকুমেন্ট পরিবর্তন করুন।"
        : "Update your registration information and submitted document.",
    personal: lang === "bn" ? "ব্যক্তিগত তথ্য" : "Personal Information",
    credentials: lang === "bn" ? "পেশাগত ক্রেডেনশিয়াল" : "Professional Credentials",
    document: lang === "bn" ? "লাইসেন্স ডকুমেন্ট" : "License Document",
    name: lang === "bn" ? "পুরো নাম" : "Full Name",
    email: lang === "bn" ? "ইমেইল" : "Email",
    phone: lang === "bn" ? "ফোন নম্বর" : "Phone Number",
    department: lang === "bn" ? "বিভাগ" : "Department",
    specialty: lang === "bn" ? "স্পেশালিটি" : "Specialty",
    bio: lang === "bn" ? "প্রফেশনাল বায়ো" : "Professional Bio",
    license: lang === "bn" ? "লাইসেন্স নম্বর" : "License Number",
    fee: lang === "bn" ? "কনসাল্টেশন ফি (BDT)" : "Consultation Fee (BDT)",
    clinic: lang === "bn" ? "ক্লিনিক / হাসপাতাল" : "Clinic / Hospital",
    city: lang === "bn" ? "শহর" : "City",
    documentUrl: lang === "bn" ? "ডকুমেন্ট URL" : "Document URL",
    upload: lang === "bn" ? "ডকুমেন্ট আপলোড" : "Upload Document",
    open: lang === "bn" ? "ডকুমেন্ট খুলুন" : "Open Document",
    save: lang === "bn" ? "পরিবর্তন সংরক্ষণ" : "Save Changes",
    saving: lang === "bn" ? "সংরক্ষণ হচ্ছে..." : "Saving...",
    verified: lang === "bn" ? "ভেরিফাইড" : "Verified",
    pending: lang === "bn" ? "ভেরিফিকেশন অপেক্ষমাণ" : "Verification Pending",
  }

  React.useEffect(() => {
    if (isPending) return
    if (!session?.user || session.user.role !== ROLES.OPERATOR) {
      setLoading(false)
      setError(
        lang === "bn"
          ? "শুধুমাত্র অপারেটর এই পেজ দেখতে পারবেন।"
          : "Only operators can view this page."
      )
      return
    }

    const controller = new AbortController()

    async function loadCredentials() {
      setLoading(true)
      setError("")

      try {
        const response = await fetch(
          `${API_URL}/api/doctors/${encodeURIComponent(session?.user?.id ?? "")}/details`,
          {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }
        )
        const data = await response.json()
        if (!response.ok || !data.ok) {
          throw new Error(
            data.message ??
              (lang === "bn"
                ? "ক্রেডেনশিয়াল লোড করা যায়নি।"
                : "Unable to load credentials.")
          )
        }

        const value = data.data.doctor as DoctorCredentials
        setDoctor(value)
        setForm({
          name: value.name ?? "",
          email: value.email ?? "",
          phone: value.phone ?? "",
          image: value.image ?? "",
          department: value.department ?? "",
          specialtyTitle: value.specialtyTitle ?? "",
          bio: value.bio ?? "",
          licenseNumber: value.licenseNumber ?? "",
          licenseDocumentUrl: value.licenseDocumentUrl ?? "",
          consultationFee: String(value.consultationFee ?? 0),
          clinicAffiliation: value.clinicAffiliation ?? "",
          city: value.city ?? "",
        })
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : lang === "bn"
                ? "ক্রেডেনশিয়াল লোড করা যায়নি।"
                : "Unable to load credentials."
          )
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadCredentials()
    return () => controller.abort()
  }, [isPending, lang, session?.user])

  function setField(name: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function uploadDocument(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      toast.error(lang === "bn" ? "ফাইল 5 MB-এর কম হতে হবে।" : "File must be smaller than 5 MB.")
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("image", file)
      const result = await uploadImage(formData)
      if (!result.url) {
        throw new Error(result.error)
      }
      setField("licenseDocumentUrl", result.url)
      toast.success(lang === "bn" ? "ডকুমেন্ট আপলোড হয়েছে।" : "Document uploaded.")
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : lang === "bn"
            ? "ডকুমেন্ট আপলোড করা যায়নি।"
            : "Unable to upload document."
      )
    } finally {
      setUploading(false)
    }
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    if (!session?.user?.id) return
    if (!form.name.trim() || !form.email.trim() || !form.department.trim()) {
      toast.error(
        lang === "bn"
          ? "নাম, ইমেইল এবং বিভাগ প্রয়োজন।"
          : "Name, email and department are required."
      )
      return
    }

    const fee = Number(form.consultationFee)
    if (!Number.isFinite(fee) || fee < 0) {
      toast.error(
        lang === "bn"
          ? "সঠিক কনসাল্টেশন ফি লিখুন।"
          : "Enter a valid consultation fee."
      )
      return
    }

    setSaving(true)
    try {
      const response = await fetch(
        `${API_URL}/api/doctors/${encodeURIComponent(session.user.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            image: form.image.trim(),
            department: form.department.trim(),
            specialtyTitle: form.specialtyTitle.trim(),
            bio: form.bio.trim(),
            licenseNumber: form.licenseNumber.trim(),
            licenseDocumentUrl: form.licenseDocumentUrl.trim(),
            consultationFee: fee,
            clinicAffiliation: form.clinicAffiliation.trim(),
            city: form.city.trim(),
          }),
        }
      )
      const data = await response.json()
      if (!response.ok || !data.ok) {
        throw new Error(
          data.message ??
            (lang === "bn"
              ? "ক্রেডেনশিয়াল আপডেট করা যায়নি।"
              : "Unable to update credentials.")
        )
      }
      setDoctor(data.data)
      toast.success(
        lang === "bn"
          ? "ক্রেডেনশিয়াল সফলভাবে আপডেট হয়েছে।"
          : "Credentials updated successfully."
      )
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : lang === "bn"
            ? "ক্রেডেনশিয়াল আপডেট করা যায়নি।"
            : "Unable to update credentials."
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 dark:bg-[#080f1e] dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-teal-600 dark:text-teal-400">
              <ShieldCheck className="size-4" />
              {copy.title}
            </div>
            <h1 className="mt-2 text-2xl font-black sm:text-3xl">
              {copy.title}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {copy.subtitle}
            </p>
          </div>
          {doctor && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
                doctor.isVerified
                  ? "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400"
                  : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
              }`}
            >
              {doctor.isVerified ? (
                <BadgeCheck className="size-4" />
              ) : (
                <ShieldCheck className="size-4" />
              )}
              {doctor.isVerified ? copy.verified : copy.pending}
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid min-h-72 place-items-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <Loader2 className="size-7 animate-spin text-teal-600" />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-6 text-sm font-bold text-rose-600 dark:border-rose-500/20 dark:bg-slate-900 dark:text-rose-400">
            {error}
          </div>
        ) : (
          <form onSubmit={handleSave} className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <div className="space-y-5">
              <Section title={copy.personal} icon={<Stethoscope />}>
                <Field label={copy.name} value={form.name} onChange={(v) => setField("name", v)} />
                <Field label={copy.email} value={form.email} type="email" onChange={(v) => setField("email", v)} />
                <Field label={copy.phone} value={form.phone} onChange={(v) => setField("phone", v)} />
                <Field label={copy.bio} value={form.bio} textarea onChange={(v) => setField("bio", v)} />
              </Section>

              <Section title={copy.credentials} icon={<FileBadge />}>
                <Field label={copy.department} value={form.department} onChange={(v) => setField("department", v)} />
                <Field label={copy.specialty} value={form.specialtyTitle} onChange={(v) => setField("specialtyTitle", v)} />
                <Field label={copy.license} value={form.licenseNumber} onChange={(v) => setField("licenseNumber", v)} />
                <Field label={copy.fee} value={form.consultationFee} type="number" onChange={(v) => setField("consultationFee", v)} />
                <Field label={copy.clinic} value={form.clinicAffiliation} onChange={(v) => setField("clinicAffiliation", v)} />
                <Field label={copy.city} value={form.city} onChange={(v) => setField("city", v)} />
              </Section>
            </div>

            <div className="space-y-5">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <FileText className="size-5 text-teal-600" />
                  <h2 className="text-sm font-black">{copy.document}</h2>
                </div>
                {form.licenseDocumentUrl && isImageUrl(form.licenseDocumentUrl) && (
                  <div className="relative mt-4 h-52 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                    <Image
                      src={form.licenseDocumentUrl}
                      alt={copy.document}
                      fill
                      unoptimized
                      sizes="340px"
                      className="object-contain"
                    />
                  </div>
                )}
                <div className="mt-4">
                  <label className="text-xs font-bold">{copy.documentUrl}</label>
                  <input
                    value={form.licenseDocumentUrl}
                    onChange={(event) => setField("licenseDocumentUrl", event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <label className="mt-3 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 text-xs font-bold text-teal-700 hover:bg-teal-100 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-300">
                  {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                  {copy.upload}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (file) void uploadDocument(file)
                    }}
                  />
                </label>
                {form.licenseDocumentUrl && (
                  <a
                    href={form.licenseDocumentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 dark:text-teal-400"
                  >
                    {copy.open}
                    <ExternalLink className="size-3.5" />
                  </a>
                )}
              </section>

              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-sm font-bold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60"
              >
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                {saving ? copy.saving : copy.save}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  )
}

function Section({
  title,
  icon,
  children,
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="mb-4 flex items-center gap-2 text-sm font-black">
        <span className="[&>svg]:size-5 [&>svg]:text-teal-600">{icon}</span>
        {title}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  textarea = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  textarea?: boolean
}) {
  const className =
    "mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800"

  return (
    <label className="text-xs font-bold">
      {label}
      {textarea ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className={`${className} py-3`}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${className} h-11`}
        />
      )}
    </label>
  )
}
