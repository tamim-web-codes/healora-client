"use client"

import * as React from "react"
import {
  Activity,
  Calendar,
  CheckCircle,
  CircleX,
  Clock3,
  CreditCard,
  Loader2,
  RefreshCw,
} from "lucide-react"
import { toast } from "sonner"

import { usePatientAppointments } from "@/hooks/use-patient-appointments"
import { cn } from "@/lib/utils"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

const statusStyles: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20",
  Unpaid: "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20",
  Pending: "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20",
  Refunded: "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20",
  Failed: "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20",
}

function paymentLabel(paymentStatus: string, bookingStatus: string) {
  if (bookingStatus === "cancelled") return "Cancelled"
  if (paymentStatus === "paid") return "Paid"
  if (paymentStatus === "unpaid") return "Unpaid"
  if (paymentStatus === "pending") return "Pending"
  if (paymentStatus === "refund_requested") return "Refunded"
  if (paymentStatus === "amount_mismatch") return "Failed"
  if (paymentStatus === "cancelled") return "Cancelled"
  return paymentStatus
}

export default function PatientPaymentsPage() {
  const { appointments, loading, error, refresh } = usePatientAppointments()
  const [payingId, setPayingId] = React.useState<string | null>(null)

  const paid = appointments.filter((a) => a.paymentStatus === "paid")
  const unpaid = appointments.filter(
    (a) =>
      a.bookingStatus !== "cancelled" &&
      (a.paymentStatus === "unpaid" || a.paymentStatus === "pending")
  )
  const totalSpent = paid.reduce((sum, a) => sum + a.fee, 0)

  async function handlePay(bookingId: string) {
    setPayingId(bookingId)
    try {
      const response = await fetch(`${API_URL}/api/payments/resume-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ bookingId }),
      })
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean
        url?: string
        message?: string
      }
      if (!response.ok || !data.ok || !data.url) {
        throw new Error(data.message ?? "Unable to start payment. Please try again.")
      }
      window.location.assign(data.url)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to start payment.")
      setPayingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f9fa] px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight">Payment History</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Review your transactions and complete any pending payments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className="size-4" />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Transactions", value: appointments.length, icon: CreditCard },
            { label: "Pending Payments", value: unpaid.length, icon: Clock3 },
            { label: "Total Paid", value: `৳${totalSpent.toLocaleString("en-IN")}`, icon: CheckCircle },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
                <div className="grid size-10 place-items-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-300">
                  <stat.icon className="size-5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-bold">All Transactions</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Every booking and its payment status in one place.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
              <Loader2 className="size-5 animate-spin" />
              Loading transactions…
            </div>
          ) : appointments.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <Activity className="size-9 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-semibold">No transactions yet</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Book a consultation to see your payment records here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((apt) => {
                const label = paymentLabel(apt.paymentStatus, apt.bookingStatus)
                const isPayable =
                  label === "Unpaid" || label === "Pending"

                return (
                  <div
                    key={apt.id}
                    className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold">{apt.doctorName}</p>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset",
                            statusStyles[label] ??
                              "bg-slate-50 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700"
                          )}
                        >
                          {label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {apt.specialty || "Specialist"}
                        {apt.clinicAffiliation ? ` · ${apt.clinicAffiliation}` : ""}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="size-3.5" />
                          {apt.date}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 className="size-3.5" />
                          {apt.startTime} - {apt.endTime}
                        </span>
                      </div>
                      <p className="mt-1.5 font-mono text-[10px] text-slate-400">
                        {apt.transactionId
                          ? `TXN ${apt.transactionId}`
                          : `Booking ${apt.id}`}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                      <p className="text-lg font-black text-teal-700 dark:text-teal-400">
                        ৳{apt.fee.toLocaleString("en-IN")}
                      </p>
                      {isPayable ? (
                        <button
                          type="button"
                          disabled={payingId === apt.id}
                          onClick={() => void handlePay(apt.id)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-700 px-4 text-xs font-bold text-white transition hover:bg-teal-800 disabled:opacity-60"
                        >
                          {payingId === apt.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <CreditCard className="size-3.5" />
                          )}
                          {payingId === apt.id ? "Opening…" : "Pay Now"}
                        </button>
                      ) : label === "Cancelled" ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                          <CircleX className="size-3.5" />
                          No payment due
                        </span>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
