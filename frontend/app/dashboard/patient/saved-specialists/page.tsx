
"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Wallet,
  X,
  AlertTriangle,
} from "lucide-react"
import { toast } from "sonner"
import { useLanguage } from "@/components/language-provider"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

type Doctor = {
  userId: string
  name: string
  image?: string
  department: string
  specialtyTitle: string
  clinicAffiliation: string
  city: string
  consultationFee: number
  rating?: number
  ratingCount?: number
  isVerified?: boolean
}

export default function SavedSpecialistsPage() {
  const { t } = useLanguage()
  const [doctors, setDoctors] = React.useState<Doctor[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [removingId, setRemovingId] = React.useState<string | null>(null)
  const [doctorToDelete, setDoctorToDelete] =
    React.useState<Doctor | null>(null)

  // Load saved specialists
  React.useEffect(() => {
    const controller = new AbortController()

    async function loadSavedDoctors() {
      setLoading(true)
      setError("")

      try {
        const savedResponse = await fetch(
          `${API_URL}/api/patients/saved-specialists`,
          {
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }
        )

        const savedData = await savedResponse.json()

        if (!savedResponse.ok || !savedData.ok) {
          throw new Error(
            savedData.message ?? t.savedSpecialists.loadError
          )
        }

        const ids: string[] = Array.isArray(savedData.data)
          ? savedData.data.map(String)
          : []

        const profiles = await Promise.all(
          ids.map(async (doctorId) => {
            try {
              const response = await fetch(
                `${API_URL}/api/doctors/${encodeURIComponent(doctorId)}/details`,
                {
                  cache: "no-store",
                  signal: controller.signal,
                }
              )

              const data = await response.json()

              return response.ok && data.ok
                ? data.data.doctor
                : null
            } catch (err) {
              if (
                err instanceof Error &&
                err.name === "AbortError"
              ) {
                throw err
              }

              return null
            }
          })
        )

        if (!controller.signal.aborted) {
          setDoctors(
            profiles.filter(
              (doctor): doctor is Doctor => Boolean(doctor)
            )
          )
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : t.savedSpecialists.loadError
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadSavedDoctors()

    return () => controller.abort()
  }, [])

  // Remove saved specialist
  async function removeSaved(doctorId: string) {
    if (removingId) return

    const previousDoctors = doctors

    setRemovingId(doctorId)

    // Optimistic UI update
    setDoctors((current) =>
      current.filter((doctor) => doctor.userId !== doctorId)
    )

    try {
      const response = await fetch(
        `${API_URL}/api/patients/saved-specialists/${encodeURIComponent(doctorId)}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      )

      const data = await response.json()

      if (!response.ok || !data.ok) {
        throw new Error(
          data.message ?? t.savedSpecialists.removeError
        )
      }

      toast.success(t.savedSpecialists.removed)
    } catch (err) {
      // Restore previous list if request fails
      setDoctors(previousDoctors)

      toast.error(
        err instanceof Error
          ? err.message
          : t.savedSpecialists.removeError
      )
    } finally {
      setRemovingId(null)
    }
  }

  // Confirm delete
  async function handleConfirmDelete() {
    if (!doctorToDelete || removingId) return

    const doctorId = doctorToDelete.userId

    await removeSaved(doctorId)
    setDoctorToDelete(null)
  }

  const averageRating =
    doctors.length > 0
      ? doctors.reduce(
        (total, doctor) => total + (doctor.rating ?? 0),
        0
      ) / doctors.length
      : 0

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 dark:bg-[#080f1e] sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">

        {/* Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.18em] text-teal-600 dark:text-teal-400">
              <Bookmark className="size-3.5" />
              {t.savedSpecialists.collection}
            </div>

            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t.savedSpecialists.title}
            </h1>

            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {t.savedSpecialists.subtitle}
            </p>
          </div>

          <Link
            href="/specialists"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-600 px-4 text-xs font-bold text-white transition hover:bg-teal-700"
          >
            <Search className="size-3.5" />
            {t.savedSpecialists.findDoctors}
          </Link>
        </div>

        {/* Summary */}
        {!loading && !error && doctors.length > 0 && (
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <Bookmark className="size-4 text-teal-500" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {doctors.length} {t.savedSpecialists.savedDoctors}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <Star className="size-4 fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {averageRating.toFixed(1)} {t.savedSpecialists.averageRating}
              </span>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-[280px] animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111b30]"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center dark:border-rose-500/20 dark:bg-[#111b30]">
            <p className="text-sm font-bold text-rose-600 dark:text-rose-400">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-teal-700"
            >
              {t.savedSpecialists.tryAgain}
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && doctors.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-[#111b30]">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
              <Bookmark className="size-6" />
            </div>

            <h2 className="mt-4 text-lg font-black text-slate-900 dark:text-white">
              {t.savedSpecialists.emptyTitle}
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500 dark:text-slate-400">
              {t.savedSpecialists.emptyDescription}
            </p>

            <Link
              href="/specialists"
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-teal-600 px-5 text-xs font-bold text-white hover:bg-teal-700"
            >
              <Search className="size-4" />
              {t.savedSpecialists.explore}
            </Link>
          </div>
        )}

        {/* Saved Doctor Cards */}
        {!loading && !error && doctors.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {doctors.map((doctor) => {
              const isRemoving = removingId === doctor.userId

              return (
                <article
                  key={doctor.userId}
                  className="group rounded-[20px] border border-slate-200 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-teal-500/40 hover:shadow-lg dark:border-[#26344d] dark:bg-[#111b30] dark:hover:border-teal-500/40 sm:p-4">
                  {/* Doctor Info */}
                  <div className="flex items-center gap-3">

                    {/* Avatar */}
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 sm:size-[66px]">
                      {doctor.image ? (
                        <Image
                          src={doctor.image}
                          alt={doctor.name}
                          fill
                          unoptimized
                          sizes="66px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-2xl font-black text-teal-600">
                          {doctor.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* Name & Specialty */}
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-[11px] font-extrabold text-slate-900 dark:text-white sm:text-sm">
                        {/^Dr\.?\s*/i.test(doctor.name)
                          ? doctor.name
                          : `Dr. ${doctor.name}`}
                      </h2>

                      <p className="mt-1 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {doctor.specialtyTitle || doctor.department}
                      </p>

                      <p className="mt-1 truncate text-[11px] font-bold text-teal-600 dark:text-teal-400">
                        {doctor.department}
                      </p>

                      {/* Badges */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {doctor.isVerified && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-teal-500/20 bg-teal-500/10 px-2 py-0.5 text-[9px] font-bold text-teal-600 dark:text-teal-400">
                            <ShieldCheck className="size-3" />
                            {t.savedSpecialists.verified}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[9px] font-extrabold text-amber-600 dark:text-amber-400">
                          <Star className="size-2.5 fill-current" />
                          {(doctor.rating ?? 0).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="my-4 border-t border-slate-200 dark:border-[#26344d]" />

                  {/* Clinic & Location */}
                  <div className="space-y-2.5">
                    {doctor.clinicAffiliation && (
                      <div className="flex items-center gap-2.5">
                        <Building2 className="size-3.5 shrink-0 text-teal-500" />
                        <span className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          {doctor.clinicAffiliation}
                        </span>
                      </div>
                    )}

                    {doctor.city && (
                      <div className="flex items-center gap-2.5">
                        <MapPin className="size-3.5 shrink-0 text-teal-500" />
                        <span className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          {doctor.city}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Consultation Fee */}
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-800 dark:bg-[#0b1428]">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {t.savedSpecialists.consultationFee}
                      </p>

                      <p className="mt-0.5 text-lg font-black tracking-tight text-teal-600 dark:text-teal-400">
                        ৳{(doctor.consultationFee || 0).toLocaleString("en-BD")}
                      </p>
                    </div>

                    <div className="flex size-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-500">
                      <Wallet className="size-4" />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 grid grid-cols-[1fr_44px] gap-2">
                    <Link
                      href={`/specialists/${encodeURIComponent(doctor.userId)}`}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-teal-600 px-3 text-[11px] font-extrabold text-white transition hover:bg-teal-700"
                    >
                      {t.savedSpecialists.viewProfile}
                      <ArrowUpRight className="size-3.5" />
                    </Link>

                    <button
                      type="button"
                      disabled={Boolean(removingId)}
                      onClick={() => setDoctorToDelete(doctor)}
                      title={t.savedSpecialists.removeTitle}
                      aria-label={`Delete ${doctor.name} from saved specialists`}
                      className="flex h-10 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 transition hover:border-rose-500 hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {doctorToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 px-4 py-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !removingId
            ) {
              setDoctorToDelete(null)
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            className="w-full max-w-[380px] overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-[#111b30]"
          >
            {/* Close Button */}
            <div className="flex justify-end">
              <button
                type="button"
                disabled={Boolean(removingId)}
                onClick={() => setDoctorToDelete(null)}
                aria-label={t.savedSpecialists.cancel}
                className="flex size-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Warning Icon */}
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
              <AlertTriangle className="size-6" />
            </div>

            {/* Dialog Content */}
            <div className="mt-4 text-center">
              <h3
                id="delete-dialog-title"
                className="text-lg font-black text-slate-900 dark:text-white"
              >
                {t.savedSpecialists.removeTitle}
              </h3>

              <p
                id="delete-dialog-description"
                className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400"
              >
                {t.savedSpecialists.removeDescription}
                {" "}
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {doctorToDelete.name}
                </span>
              </p>

              <p className="mt-2 text-[10px] font-medium text-rose-500">
                {t.savedSpecialists.removeWarning}
              </p>
            </div>

            {/* Dialog Actions */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={Boolean(removingId)}
                onClick={() => setDoctorToDelete(null)}
                className="h-11 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {t.savedSpecialists.cancel}
              </button>

              <button
                type="button"
                disabled={Boolean(removingId)}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {removingId === doctorToDelete.userId ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    {t.savedSpecialists.removing}
                  </>
                ) : (
                  <>
                    <Trash2 className="size-3.5" />
                    {t.savedSpecialists.delete}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
