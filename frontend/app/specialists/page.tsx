
"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import * as React from "react"
import { Suspense } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  HeartPulse,
  Loader2,
  MapPin,
  Search,
  Star,
  Stethoscope,
  WalletCards,
  RotateCcw,
  ArrowDownWideNarrow,
} from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import type { Lang } from "@/lib/i18n/translations"

type DoctorProfile = {
  userId: string
  name: string
  email: string
  phone: string
  image: string
  bio?: string
  department: string
  specialtyTitle: string
  licenseNumber: string
  consultationFee: number
  clinicAffiliation: string
  city: string
  isVerified?: boolean
  isSuspended?: boolean

  // Optional fields for sorting
  rating?: number
  averageRating?: number
  ratingCount?: number
  experience?: number
  experienceYears?: number
  yearsOfExperience?: number
}

type DoctorsResponse = {
  ok?: boolean
  data?: DoctorProfile[]
  message?: string
}

type DepartmentOption = {
  id: string
  name: string
  icon: string
}

type SortOption =
  | "top-rated"
  | "fee-low"
  | "fee-high"
  | "experience"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

const SORT_OPTIONS: SortOption[] = [
  "top-rated",
  "fee-low",
  "fee-high",
  "experience",
]

function isSortOption(value: string | null): value is SortOption {
  return SORT_OPTIONS.includes(value as SortOption)
}

function getDoctorName(name: string) {
  return name.replace(/^Dr\.?\s*/i, "").trim()
}

function getInitials(name: string) {
  return getDoctorName(name)
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

function formatFee(fee: number, lang: Lang) {
  return `৳${Number(fee || 0).toLocaleString(lang === "bn" ? "bn-BD" : "en-IN")}`
}

function getDepartmentLabel(
  department: string,
  labels: Record<string, string>
) {
  return labels[department] ?? department
}

function getDoctorRating(doctor: DoctorProfile) {
  return Number(doctor.rating ?? doctor.averageRating ?? 0)
}

function getDoctorExperience(doctor: DoctorProfile) {
  return Number(
    doctor.experienceYears ??
    doctor.yearsOfExperience ??
    doctor.experience ??
    0
  )
}

function SpecialistsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { lang, t } = useLanguage()

  const [doctors, setDoctors] = React.useState<DoctorProfile[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<
    { kind: "generic" } | { kind: "message"; text: string } | null
  >(null)

  // Filters start from the URL so a refresh keeps the same search.
  const [search, setSearch] = React.useState(
    () => searchParams.get("query") ?? searchParams.get("search") ?? ""
  )
  const [department, setDepartment] = React.useState(
    () => searchParams.get("department") ?? ""
  )
  const [city, setCity] = React.useState(() => searchParams.get("city") ?? "")
  const [minFee, setMinFee] = React.useState(
    () => searchParams.get("minFee") ?? ""
  )
  const [maxFee, setMaxFee] = React.useState(
    () => searchParams.get("maxFee") ?? ""
  )
  const [sortBy, setSortBy] = React.useState<SortOption>(() => {
    const value = searchParams.get("sort")
    return isSortOption(value) ? value : "top-rated"
  })
  const [departmentOptions, setDepartmentOptions] = React.useState<DepartmentOption[]>([])

  React.useEffect(() => {
    const params = new URLSearchParams()

    if (search) params.set("query", search)
    if (department) params.set("department", department)
    if (city) params.set("city", city)
    if (minFee) params.set("minFee", minFee)
    if (maxFee) params.set("maxFee", maxFee)
    if (sortBy !== "top-rated") params.set("sort", sortBy)

    const next = params.toString()
    if (next === searchParams.toString()) return
    console.log('');
    router.replace(next ? `/specialists?${next}` : "/specialists", {
      scroll: false,
    })
  }, [search, department, city, minFee, maxFee, sortBy, router, searchParams])

  React.useEffect(() => {
    const controller = new AbortController()

    async function loadDepartments() {
      try {
        const response = await fetch(`${API_URL}/api/departments?page=1&limit=1000`, {
          signal: controller.signal,
          cache: "no-store",
        })
        const json = (await response.json()) as {
          ok?: boolean
          data?: DepartmentOption[]
        }
        if (response.ok && json.ok) {
          setDepartmentOptions(json.data ?? [])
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

  // Fetch doctors from API
  React.useEffect(() => {
    const controller = new AbortController()

    async function loadDoctors() {
      setLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams()

        if (search.trim()) {
          params.set("search", search.trim())
        }

        if (department) {
          params.set("department", department)
        }

        if (city.trim()) {
          params.set("city", city.trim())
        }

        const response = await fetch(
          `${API_URL}/api/doctors?${params.toString()}`,
          {
            signal: controller.signal,
          }
        )

        const json = (await response.json()) as DoctorsResponse

        if (!response.ok || !json.ok) {
          setError(
            json.message
              ? { kind: "message", text: json.message }
              : { kind: "generic" }
          )
          return
        }

        setDoctors(json.data || [])
      } catch (err) {
        if (
          err instanceof DOMException &&
          err.name === "AbortError"
        ) {
          return
        }

        setError(
          err instanceof Error && err.message
            ? { kind: "message", text: err.message }
            : { kind: "generic" }
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    const timeout = window.setTimeout(loadDoctors, 350)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [search, department, city])

  const departments = React.useMemo(
    () => departmentOptions.map((item) => item.name),
    [departmentOptions]
  )

  // Validate fee inputs
  const invalidFeeRange =
    (minFee !== "" &&
      (!Number.isFinite(Number(minFee)) || Number(minFee) < 0)) ||
    (maxFee !== "" &&
      (!Number.isFinite(Number(maxFee)) || Number(maxFee) < 0)) ||
    (minFee !== "" &&
      maxFee !== "" &&
      Number(minFee) > Number(maxFee))

  // Defensive client-side guard + fee range filter
  const filteredDoctors = React.useMemo(() => {
    if (invalidFeeRange) return []

    const minimum =
      minFee.trim() === "" ? null : Number(minFee)

    const maximum =
      maxFee.trim() === "" ? null : Number(maxFee)

    return doctors.filter((doctor) => {
      if (doctor.isVerified !== true || doctor.isSuspended === true) {
        return false
      }

      const fee = Number(doctor.consultationFee || 0)

      if (minimum !== null && fee < minimum) {
        return false
      }

      if (maximum !== null && fee > maximum) {
        return false
      }

      return true
    })
  }, [doctors, minFee, maxFee, invalidFeeRange])

  // Sorting doctors
  const visibleDoctors = React.useMemo(() => {
    const sorted = [...filteredDoctors]

    switch (sortBy) {
      case "top-rated":
        sorted.sort((a, b) => {
          return getDoctorRating(b) - getDoctorRating(a)
        })
        break

      case "fee-low":
        sorted.sort((a, b) => {
          return (
            Number(a.consultationFee || 0) -
            Number(b.consultationFee || 0)
          )
        })
        break

      case "fee-high":
        sorted.sort((a, b) => {
          return (
            Number(b.consultationFee || 0) -
            Number(a.consultationFee || 0)
          )
        })
        break

      case "experience":
        sorted.sort((a, b) => {
          return getDoctorExperience(b) - getDoctorExperience(a)
        })
        break
    }

    return sorted
  }, [filteredDoctors, sortBy])

  // Reset all filters
  function resetFilters() {
    setSearch("")
    setDepartment("")
    setCity("")
    setMinFee("")
    setMaxFee("")
    setSortBy("top-rated")
  }

  const hasFilters =
    search.trim() !== "" ||
    department !== "" ||
    city.trim() !== "" ||
    minFee !== "" ||
    maxFee !== "" ||
    sortBy !== "top-rated"

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0F172A] dark:text-white">

      {/* Background */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top_left,rgba(20,184,166,0.13),transparent_55%),radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.10),transparent_50%)]" />

      <div className="relative mx-auto max-w-[1440px] px-3 py-8 sm:px-6 sm:py-12 lg:px-8">

        {/* Heading */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-8 sm:mb-10"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-teal-700 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-400 sm:text-xs">
            <HeartPulse className="size-3.5" />
            {t.specialists.badge}
          </div>

          <h1 className="max-w-3xl text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            {t.specialists.title}
            <span className="block text-teal-600 dark:text-teal-400">
              {t.specialists.titleHighlight}
            </span>
          </h1>

          <p className="mt-3 max-w-xl text-xs leading-6 text-slate-600 dark:text-slate-400 sm:text-base">
            {t.specialists.subtitle}
          </p>
        </motion.section>

        {/* Filter section */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.4 }}
          className="mb-8 rounded-2xl border border-white/80 bg-white/80 p-3 shadow-[0_15px_45px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-slate-700/70 dark:bg-slate-900/70 sm:rounded-3xl sm:p-4"
        >
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-12">

            {/* Search */}
            <label className="relative col-span-2 lg:col-span-3">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.specialists.searchPlaceholder}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-xs outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-[#0F172A] dark:text-white sm:text-sm"
              />
            </label>

            {/* Department */}
            <label className="relative col-span-1 lg:col-span-2">
              <Stethoscope className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-teal-600 dark:text-teal-400" />

              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-2 text-[10px] font-semibold text-slate-700 outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 sm:pl-9 sm:text-xs cursor-pointer"
              >
                <option value="">{t.specialists.allDepartments}</option>

                {departments.map((item) => (
                  <option key={item} value={item}>
                    {getDepartmentLabel(item, t.specialists.departmentLabels)}
                  </option>
                ))}
              </select>
            </label>

            {/* City */}
            <label className="relative col-span-1 lg:col-span-2">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-teal-600 dark:text-teal-400" />

              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={t.specialists.cityPlaceholder}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-2 text-[10px] font-semibold text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-500 dark:border-slate-700 dark:bg-[#0F172A] dark:text-white sm:pl-9 sm:text-xs"
              />
            </label>

            {/* Minimum fee */}
            <label className="relative col-span-1 lg:col-span-1">
              <WalletCards className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-teal-600 dark:text-teal-400" />

              <input
                type="number"
                min="0"
                value={minFee}
                onChange={(e) => setMinFee(e.target.value)}
                placeholder={t.specialists.minFeePlaceholder}
                aria-label={t.specialists.minFeeLabel}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-1 text-[10px] font-semibold outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-[#0F172A] dark:text-white sm:text-xs"
              />
            </label>

            {/* Maximum fee */}
            <label className="relative col-span-1 lg:col-span-1">
              <WalletCards className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-teal-600 dark:text-teal-400" />

              <input
                type="number"
                min="0"
                value={maxFee}
                onChange={(e) => setMaxFee(e.target.value)}
                placeholder={t.specialists.maxFeePlaceholder}
                aria-label={t.specialists.maxFeeLabel}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-1 text-[10px] font-semibold outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-[#0F172A] dark:text-white sm:text-xs"
              />
            </label>

            {/* Sorting */}
            <label className="relative col-span-1 lg:col-span-2">
              <ArrowDownWideNarrow className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-teal-600 dark:text-teal-400" />

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as SortOption)
                }
                className="h-11 w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-2 text-[10px] font-semibold text-slate-700 outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-200 sm:text-xs cursor-pointer"
              >
                <option value="top-rated">{t.specialists.sortTopRated}</option>
                <option value="fee-low">{t.specialists.sortFeeLow}</option>
                <option value="fee-high">{t.specialists.sortFeeHigh}</option>
                <option value="experience">{t.specialists.sortExperience}</option>
              </select>
            </label>
            {/* Reset */}
            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasFilters}
              title={t.specialists.resetAllFilters}
              aria-label={t.specialists.resetAllFilters}
              className="col-span-1 flex h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-[#0F172A] dark:hover:border-red-900 dark:hover:bg-red-950/30 lg:col-span-1"
            >
              <RotateCcw className="size-4" />
            </button>
          </div>

          {/* Invalid fee message */}
          {invalidFeeRange && (
            <p className="mt-3 text-xs font-medium text-red-500">
              {t.specialists.invalidFeeRange}
            </p>
          )}
        </motion.section>

        {/* Results heading */}
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400 sm:text-xs">
              <span className="size-2 rounded-full bg-teal-500" />
              {t.specialists.directoryLabel}
            </p>

            <h2 className="mt-1 text-lg font-extrabold tracking-tight sm:text-2xl">
              {t.specialists.availableDoctors}
            </h2>
          </div>

          {!loading && !error && (
            <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 sm:text-xs">
              {lang === "bn"
                ? visibleDoctors.length.toLocaleString("bn-BD")
                : visibleDoctors.length}{" "}
              {visibleDoctors.length === 1
                ? t.specialists.doctorFound
                : t.specialists.doctorsFound}
            </span>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid min-h-64 place-items-center rounded-3xl border border-slate-200 bg-white/70 dark:border-slate-700 dark:bg-slate-900/60">
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-500">
              <Loader2 className="size-5 animate-spin text-teal-600" />
              {t.specialists.loading}
            </div>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error.kind === "message" ? error.text : t.specialists.loadError}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && visibleDoctors.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900/60">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Search className="size-6" />
            </div>

            <h3 className="mt-4 text-base font-bold sm:text-lg">
              {t.specialists.emptyTitle}
            </h3>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              {t.specialists.emptyDescription}
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 cursor-pointer rounded-xl bg-teal-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-teal-700"
            >
              {t.specialists.resetFilters}
            </button>
          </div>
        )}

        {/* Doctor cards */}
        {!loading && !error && visibleDoctors.length > 0 && (
          <motion.div
            layout
            className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-5"
          >
            <AnimatePresence mode="popLayout">
              {visibleDoctors.map((doctor, index) => (
                <motion.article
                  key={doctor.userId}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(index * 0.035, 0.2),
                  }}
                  className="group min-w-0 overflow-hidden rounded-xl border border-sky-100/90 bg-gradient-to-br from-sky-50 via-white to-indigo-50/80 shadow-[0_6px_22px_rgba(15,23,42,0.045)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-300 hover:shadow-[0_15px_35px_rgba(13,148,136,0.12)] dark:border-slate-700/80 dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950/40 sm:rounded-2xl"
                >
                  <div className="p-2.5 sm:p-4">

                    {/* Doctor identity */}
                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-teal-100 to-sky-200 shadow-sm dark:border-slate-700 dark:from-teal-900 dark:to-slate-700 sm:size-14 lg:size-16">
                        {doctor.image ? (
                          <Image
                            src={doctor.image}
                            alt={getDoctorName(doctor.name)}
                            fill
                            unoptimized
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="grid size-full place-items-center text-xs font-extrabold text-teal-700 dark:text-teal-300 sm:text-base">
                            {getInitials(doctor.name)}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3
                          title={`${t.specialists.doctorPrefix} ${getDoctorName(doctor.name)}`}
                          className="truncate text-[13px] font-extrabold leading-tight text-slate-900 dark:text-white sm:text-sm lg:text-base"
                        >
                          {t.specialists.doctorPrefix} {getDoctorName(doctor.name)}
                        </h3>

                        <p className="mt-1 truncate text-[11px] font-medium text-slate-600 dark:text-slate-400 sm:text-xs">
                          {doctor.specialtyTitle ||
                            getDepartmentLabel(
                              doctor.department,
                              t.specialists.departmentLabels
                            )}
                        </p>

                        <p className="mt-0.5 truncate text-[11px] font-semibold text-teal-700 dark:text-teal-400 sm:text-xs">
                          {getDepartmentLabel(
                            doctor.department,
                            t.specialists.departmentLabels
                          )}
                        </p>

                        {doctor.isVerified && (
                          <span
                            title={t.specialists.verifiedTooltip}
                            className="mt-1 inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-300"
                          >
                            <BadgeCheck className="size-3 shrink-0" />
                            <span>{t.specialists.verifiedBadge}</span>
                          </span>
                        )}

                        <span
                          title={`${doctor.ratingCount ?? 0} rating(s)`}
                          className="mt-1 ml-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[10px] font-black text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                        >
                          <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                          {getDoctorRating(doctor).toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="mt-3 space-y-1.5 border-t border-slate-200/70 pt-2.5 dark:border-slate-700/70 sm:mt-4 sm:space-y-2.5 sm:pt-3">
                      {doctor.clinicAffiliation && (
                        <div className="flex min-w-0 items-center gap-1.5 text-slate-600 dark:text-slate-300 sm:gap-2">
                          <Building2 className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />

                          <span
                            title={doctor.clinicAffiliation}
                            className="truncate text-[11px]"
                          >
                            {doctor.clinicAffiliation}
                          </span>
                        </div>
                      )}

                      {doctor.city && (
                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 sm:gap-2">
                          <MapPin className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" />

                          <span className="truncate text-[11px]">
                            {doctor.city}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Consultation fee */}
                    <div className="mt-3 flex items-center justify-between gap-1 rounded-lg bg-white/70 px-2.5 py-2 dark:bg-slate-950/50 sm:mt-4 sm:rounded-xl sm:px-3 sm:py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                          {t.specialists.consultationFee}
                        </p>

                        <p className="mt-0.5 truncate text-sm font-extrabold text-teal-700 dark:text-teal-400 sm:text-base">
                          {formatFee(doctor.consultationFee, lang)}
                        </p>
                      </div>

                      <WalletCards className="size-4 shrink-0 text-teal-600 dark:text-teal-400" />
                    </div>

                    {/* Profile */}
                    <Link
                      href={`/specialists/${encodeURIComponent(doctor.userId)}`}
                      className="mt-3 flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-teal-600 px-2 py-2 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:bg-teal-700 hover:shadow-md active:scale-[0.97] dark:bg-teal-600 dark:hover:bg-teal-500 sm:mt-4 sm:gap-2"
                    >
                      <span>{lang === "bn" ? "প্রোফাইল দেখুন" : "View Profile"}</span>
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </main>
  )
}

function SpecialistsFallback() {
  const { t } = useLanguage()

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 text-sm font-semibold text-slate-500 dark:bg-[#0F172A] dark:text-slate-300">
      <span className="inline-flex items-center gap-3">
        <Loader2 className="size-5 animate-spin text-teal-600" />
        {t.specialists.loading}
      </span>
    </main>
  )
}

export default function SpecialistsPageRoute() {
  return (
    <Suspense fallback={<SpecialistsFallback />}>
      <SpecialistsPage />
    </Suspense>
  )
}
