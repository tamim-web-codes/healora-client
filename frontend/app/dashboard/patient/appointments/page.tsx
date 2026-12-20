"use client"

import * as React from "react"
import Link from "next/link"
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Search,
  Trash2,
  Video,
} from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { usePatientAppointments } from "@/hooks/use-patient-appointments"
import { cn } from "@/lib/utils"

const badgeStyles: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20",
  Unpaid: "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20",
  Refunded: "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20",
  Pending:
    "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20",
  Confirmed:
    "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20",
  Completed:
    "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20",
}

function Badge({ label }: { label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset",
        badgeStyles[label] ??
          "bg-slate-50 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
      )}
    >
      {label}
    </span>
  )
}

export default function PatientAppointmentsPage() {
  const { t } = useLanguage()
  const { appointments, loading, error, refresh, cancelAppointment } =
    usePatientAppointments()
  const [query, setQuery] = React.useState("")
  const [pageSize, setPageSize] = React.useState(10)
  const [page, setPage] = React.useState(1)
  const [cancellingId, setCancellingId] = React.useState<string | null>(null)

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  async function handleCancel(id: string) {
    setCancellingId(id)
    try {
      const message = await cancelAppointment(id)
      toast.success(message)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to cancel appointment.")
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f9fa] px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight">My Appointments</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Track consultations, complete pending payments, and view digital
              prescriptions.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                placeholder="Search specialist or status..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-900 sm:w-64"
              />
            </div>
            <Link
              href="/specialists"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 text-sm font-bold text-white transition hover:bg-teal-800"
            >
              <Plus size={16} />
              Book Consultation
            </Link>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                  <th className="px-5 py-3.5 font-bold">Specialist</th>
                  <th className="px-4 py-3.5 font-bold">Schedule &amp; Mode</th>
                  <th className="px-4 py-3.5 font-bold">Fee</th>
                  <th className="px-4 py-3.5 font-bold">Payment</th>
                  <th className="px-4 py-3.5 font-bold">Status</th>
                  <th className="px-5 py-3.5 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center">
                      <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                        <Loader2 className="size-5 animate-spin" />
                        Loading appointments…
                      </div>
                    </td>
                  </tr>
                ) : visible.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-16 text-center">
                      <Activity className="mx-auto size-8 text-slate-300 dark:text-slate-600" />
                      <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        {query ? "No matching appointments" : "No appointments yet"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {query
                          ? "Try a different specialist name or status."
                          : "Book a consultation with a specialist to see it here."}
                      </p>
                      {!query && (
                        <Link
                          href="/specialists"
                          className="mt-4 inline-flex h-9 items-center rounded-lg bg-teal-700 px-4 text-xs font-bold text-white"
                        >
                          Find Specialists
                        </Link>
                      )}
                    </td>
                  </tr>
                ) : (
                  visible.map((apt) => {
                    const paymentLabel =
                      apt.paymentStatus === "paid"
                        ? "Paid"
                        : apt.paymentStatus === "unpaid"
                          ? "Unpaid"
                          : apt.paymentStatus === "refund_requested"
                            ? "Refunded"
                            : apt.paymentStatus === "cancelled"
                              ? "Cancelled"
                              : apt.paymentStatus
                    const canCancel =
                      apt.status === "Pending" || apt.status === "Confirmed"

                    return (
                      <tr
                        key={apt.id}
                        className="border-b border-slate-100 transition hover:bg-slate-50/70 last:border-0 dark:border-slate-800 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {apt.doctorName}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {apt.specialty || "Specialist"}
                            {apt.clinicAffiliation ? ` · ${apt.clinicAffiliation}` : ""}
                          </p>
                          {apt.transactionId && (
                            <p className="mt-1 font-mono text-[10px] text-slate-400">
                              TXN {apt.transactionId}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                            {apt.date} <span className="text-slate-400">•</span>{" "}
                            {apt.startTime} - {apt.endTime}
                          </p>
                          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                            {apt.mode}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            ৳{apt.fee.toLocaleString("en-IN")}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <Badge label={paymentLabel} />
                        </td>
                        <td className="px-4 py-4">
                          <Badge label={apt.status} />
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            {apt.status === "Confirmed" && apt.mode === "Online" && (
                              <a
                                href={apt.meetLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open video consultation room"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-bold text-white transition hover:bg-teal-800"
                              >
                                <Video className="size-3.5" />
                                Join
                              </a>
                            )}
                            {canCancel && (
                              <button
                                type="button"
                                disabled={cancellingId === apt.id}
                                onClick={() => void handleCancel(apt.id)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-200 px-3 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/30"
                              >
                                {cancellingId === apt.id ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="size-3.5" />
                                )}
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <span>Items per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value))
                  setPage(1)
                }}
                className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
              <span className="ml-2">Total: {filtered.length}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2 font-semibold disabled:opacity-40 dark:border-slate-700"
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <span className="grid size-8 place-items-center rounded-md bg-teal-700 text-xs font-bold text-white">
                {currentPage}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2 font-semibold disabled:opacity-40 dark:border-slate-700"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-400">
          {t.nav.dashboard} / My Appointments
        </p>
      </div>
    </div>
  )
}
