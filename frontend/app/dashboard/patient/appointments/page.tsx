
"use client"

import * as React from "react"
import Link from "next/link"
import {
  Activity,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  MapPin,
  Plus,
  Search,
  Trash2,
  Video,
  Loader2,
  Stethoscope,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { usePatientAppointments } from "@/hooks/use-patient-appointments"
import { cn } from "@/lib/utils"

const badgeStyles: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20",
  Unpaid: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20",
  Refunded: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20",
  Confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20",
  Completed: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20",
}

function Badge({ label }: { label: string }) {
  const { lang } = useLanguage()
  const translatedLabel =
    lang === "bn"
      ? {
          Paid: "পরিশোধিত",
          Unpaid: "বাকি",
          Refunded: "ফেরত",
          Cancelled: "বাতিল",
          Pending: "অপেক্ষমাণ",
          Confirmed: "নিশ্চিত",
          Completed: "সম্পন্ন",
        }[label] ?? label
      : label

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset",
        badgeStyles[label] ??
        "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
      )}
    >
      {translatedLabel}
    </span>
  )
}

function getPaymentLabel(status: string) {
  switch (status) {
    case "paid":
      return "Paid"
    case "unpaid":
      return "Unpaid"
    case "refund_requested":
      return "Refunded"
    case "cancelled":
      return "Cancelled"
    default:
      return status
  }
}

function AppointmentActions({
  apt,
  cancellingId,
  onCancel,
}: {
  apt: any
  cancellingId: string | null
  onCancel: (id: string) => void
}) {
  const { lang, t } = useLanguage()
  const canCancel =
    apt.status === "Pending" || apt.status === "Confirmed"

  const canJoin =
    apt.status === "Confirmed" &&
    apt.mode === "Online" &&
    Boolean(apt.meetLink)

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canJoin && (
        <a
          href={apt.meetLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800 hover:shadow-md"
        >
          <Video className="size-3.5" />
          {lang === "bn" ? "মিটিংয়ে যোগ দিন" : "Join Meeting"}
          <ArrowUpRight className="size-3" />
        </a>
      )}

      {apt.status === "Confirmed" &&
        apt.mode === "Online" &&
        !apt.meetLink && (
          <span className="text-[11px] font-medium text-amber-600">
            {lang === "bn" ? "মিটিং লিংক এখনো নেই" : "Meeting link unavailable"}
          </span>
        )}

      {canCancel && (
        <button
          type="button"
          disabled={cancellingId === apt.id}
          onClick={() => onCancel(apt.id)}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-300 dark:hover:bg-rose-950/30"
        >
          {cancellingId === apt.id ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Trash2 className="size-3.5" />
          )}
          {t.patientAppointments.cancel}
        </button>
      )}
    </div>
  )
}

export default function PatientAppointmentsPage() {
  const { t } = useLanguage()

  const {
    appointments,
    loading,
    error,
    refresh,
    cancelAppointment,
  } = usePatientAppointments()

  const [query, setQuery] = React.useState("")
  const [pageSize, setPageSize] = React.useState(10)
  const [page, setPage] = React.useState(1)
  const [cancellingId, setCancellingId] =
    React.useState<string | null>(null)

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase()

    if (!needle) return appointments

    return appointments.filter((apt) =>
      [
        apt.doctorName,
        apt.specialty,
        apt.clinicAffiliation,
        apt.status,
        apt.paymentStatus,
        apt.mode,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle)
    )
  }, [appointments, query])

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize)
  )

  const currentPage = Math.min(page, totalPages)

  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const stats = React.useMemo(
    () => ({
      total: appointments.length,
      confirmed: appointments.filter(
        (apt) => apt.status === "Confirmed"
      ).length,
      pending: appointments.filter(
        (apt) => apt.status === "Pending"
      ).length,
      completed: appointments.filter(
        (apt) => apt.status === "Completed"
      ).length,
    }),
    [appointments]
  )

  async function handleCancel(id: string) {
    setCancellingId(id)

    try {
      const message = await cancelAppointment(id)
      toast.success(message)
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to cancel appointment."
      )
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f8fa] px-4 py-7 text-slate-900 dark:bg-[#080f1c] dark:text-white sm:px-6 lg:px-8 lg:py-10">

      <div className="mx-auto max-w-[1240px]">

        {/* Header */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-400">
              <span className="size-2 rounded-full bg-teal-500" />
              {t.patientAppointments.badge}
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              {t.patientAppointments.title}
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
              {t.patientAppointments.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <RefreshCw className={cn("size-4", loading && "animate-spin")} />
              {t.patientAppointments.refresh}
            </button>

            <Link
              href="/specialists"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-bold text-white shadow-lg shadow-teal-700/15 transition hover:-translate-y-0.5 hover:bg-teal-800"
            >
              <Plus className="size-4" />
              {t.patientAppointments.book}
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">

          {[
            {
              label: t.patientAppointments.total,
              value: stats.total,
              icon: CalendarDays,
              color: "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400",
            },
            {
              label: t.patientAppointments.confirmed,
              value: stats.confirmed,
              icon: Activity,
              color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
            },
            {
              label: t.patientAppointments.pending,
              value: stats.pending,
              icon: Clock3,
              color: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
            },
            {
              label: t.patientAppointments.completed,
              value: stats.completed,
              icon: Stethoscope,
              color: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
            },
          ].map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={cn("grid size-10 place-items-center rounded-xl", item.color)}>
                    <Icon className="size-5" />
                  </span>
                </div>

                <p className="mt-4 text-2xl font-black tracking-tight">
                  {item.value}
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {item.label}
                </p>
              </div>
            )
          })}
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void refresh()}
              className="shrink-0 font-bold underline"
            >
              {t.patientAppointments.retry}
            </button>
          </div>
        )}

        {/* Main Content */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

          {/* Toolbar */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:p-5">

            <div>
              <h2 className="text-base font-extrabold">
                {t.patientAppointments.history}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.patientAppointments.historySubtitle}
              </p>
            </div>

            <div className="relative w-full sm:max-w-[300px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                placeholder={t.patientAppointments.search}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950 dark:focus:bg-slate-900"
              />
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <Loader2 className="size-8 animate-spin text-teal-600" />
              <p className="text-sm font-semibold text-slate-500">
                {t.patientAppointments.loading}
              </p>
            </div>
          )}

          {/* Empty */}
          {!loading && visible.length === 0 && (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">

              <div className="grid size-16 place-items-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400">
                {query ? (
                  <Search className="size-7" />
                ) : (
                  <CalendarDays className="size-7" />
                )}
              </div>

              <h3 className="mt-5 text-base font-extrabold">
                {query
                  ? t.patientAppointments.noMatches
                  : t.patientAppointments.noAppointments}
              </h3>

              <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500 dark:text-slate-400">
                {query
                  ? t.patientAppointments.noMatchesDescription
                  : t.patientAppointments.noAppointmentsDescription}
              </p>

              {!query && (
                <Link
                  href="/specialists"
                  className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-teal-700 px-5 text-xs font-bold text-white hover:bg-teal-800"
                >
                  <Plus className="size-4" />
                  {t.patientAppointments.findSpecialist}
                </Link>
              )}
            </div>
          )}

          {/* Desktop Table */}
          {!loading && visible.length > 0 && (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-800/40">
                      <th className="px-5 py-4">{t.patientAppointments.specialist}</th>
                      <th className="px-4 py-4">{t.patientAppointments.schedule}</th>
                      <th className="px-4 py-4">{t.patientAppointments.consultation}</th>
                      <th className="px-4 py-4">{t.patientAppointments.fee}</th>
                      <th className="px-4 py-4">{t.patientAppointments.payment}</th>
                      <th className="px-4 py-4">{t.patientAppointments.status}</th>
                      <th className="px-5 py-4 text-right">{t.patientAppointments.actions}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visible.map((apt) => (
                      <tr
                        key={apt.id}
                        className="border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:bg-slate-800/30"
                      >
                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400">
                              <Stethoscope className="size-5" />
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-bold">
                                {apt.doctorName}
                              </p>
                              <p className="mt-1 max-w-[180px] truncate text-[11px] text-slate-500">
                                {apt.specialty || t.patientAppointments.specialist}
                              </p>
                              {apt.clinicAffiliation && (
                                <p className="mt-1 max-w-[180px] truncate text-[10px] text-slate-400">
                                  {apt.clinicAffiliation}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-5">
                          <p className="text-xs font-bold">{apt.date}</p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {apt.startTime} - {apt.endTime}
                          </p>
                        </td>

                        <td className="px-4 py-5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {apt.mode === "Online" ? (
                              <Video className="size-4 text-teal-600" />
                            ) : (
                              <MapPin className="size-4 text-slate-400" />
                            )}
                            {apt.mode}
                          </span>
                        </td>

                        <td className="px-4 py-5">
                          <span className="text-sm font-extrabold">
                            ৳{apt.fee.toLocaleString("en-IN")}
                          </span>
                        </td>

                        <td className="px-4 py-5">
                          <Badge label={getPaymentLabel(apt.paymentStatus)} />
                        </td>

                        <td className="px-4 py-5">
                          <Badge label={apt.status} />
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex justify-end">
                            <AppointmentActions
                              apt={apt}
                              cancellingId={cancellingId}
                              onCancel={(id) => void handleCancel(id)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile / Tablet Cards */}
              <div className="grid gap-3 p-3 sm:grid-cols-2 sm:p-4 lg:hidden">
                {visible.map((apt) => (
                  <article
                    key={apt.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-teal-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-teal-900"
                  >
                    <div className="flex items-start justify-between gap-3">

                      <div className="flex min-w-0 items-center gap-3">
                        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400">
                          <Stethoscope className="size-5" />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-extrabold">
                            {apt.doctorName}
                          </h3>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            {apt.specialty || t.patientAppointments.specialist}
                          </p>
                        </div>
                      </div>

                      <Badge label={apt.status} />
                    </div>

                    {apt.clinicAffiliation && (
                      <p className="mt-3 truncate text-xs text-slate-500">
                        {apt.clinicAffiliation}
                      </p>
                    )}

                    <div className="my-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-900">

                      <div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          <CalendarDays className="size-3.5" />
                          {t.patientAppointments.date}
                        </div>
                        <p className="mt-1.5 text-xs font-bold">
                          {apt.date}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          <Clock3 className="size-3.5" />
                          {t.patientAppointments.time}
                        </div>
                        <p className="mt-1.5 text-xs font-bold">
                          {apt.startTime} - {apt.endTime}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          {apt.mode === "Online" ? (
                            <Video className="size-3.5" />
                          ) : (
                            <MapPin className="size-3.5" />
                          )}
                          {t.patientAppointments.mode}
                        </div>
                        <p className="mt-1.5 text-xs font-bold">
                          {apt.mode}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          <CreditCard className="size-3.5" />
                          {t.patientAppointments.fee}
                        </div>
                        <p className="mt-1.5 text-xs font-extrabold">
                          ৳{apt.fee.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                          {t.patientAppointments.payment}
                        </p>
                        <Badge label={getPaymentLabel(apt.paymentStatus)} />
                      </div>

                      <AppointmentActions
                        apt={apt}
                        cancellingId={cancellingId}
                        onCancel={(id) => void handleCancel(id)}
                      />
                    </div>

                    {apt.transactionId && (
                      <p className="mt-3 truncate border-t border-slate-100 pt-3 font-mono text-[10px] text-slate-400 dark:border-slate-800">
                        TXN: {apt.transactionId}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </>
          )}

          {/* Pagination */}
          {!loading && filtered.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-5">

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{t.patientAppointments.show}</span>

                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setPage(1)
                  }}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-bold outline-none dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>

                <span>
                  {t.patientAppointments.of} <strong className="text-slate-700 dark:text-white">{filtered.length}</strong> {t.patientAppointments.appointmentsCount}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-bold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="size-3.5" />
                  {t.patientAppointments.previous}
                </button>

                <span className="grid size-9 place-items-center rounded-lg bg-teal-700 text-xs font-black text-white">
                  {currentPage}
                </span>

                <span className="text-xs text-slate-400">
                  / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-bold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  {t.patientAppointments.next}
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        <p className="mt-5 text-center text-[11px] font-medium text-slate-400">
          {t.nav.dashboard} / {t.patientAppointments.title}
        </p>
      </div>
    </main>
  )
}
