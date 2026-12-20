
"use client"

import * as React from "react"
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  CircleX,
  Clock3,
  CreditCard,
  History,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Wallet,
  Stethoscope,
  ReceiptText,
} from "lucide-react"
import { toast } from "sonner"

import { usePatientAppointments } from "@/hooks/use-patient-appointments"
import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

const statusStyles: Record<string, string> = {
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20",
  Unpaid: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
  Pending: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20",
  Refunded: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-400 dark:border-sky-500/20",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
  Failed: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20",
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

function formatCurrency(amount: number) {
  return `৳${amount.toLocaleString("en-IN")}`
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
}: {
  title: string
  value: string | number
  description: string
  icon: React.ElementType
  accent: "teal" | "amber" | "blue"
}) {
  const styles = {
    teal: {
      icon: "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-400",
      glow: "bg-teal-400/10",
    },
    amber: {
      icon: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
      glow: "bg-amber-400/10",
    },
    blue: {
      icon: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
      glow: "bg-blue-400/10",
    },
  }

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 size-28 rounded-full blur-2xl",
          styles[accent].glow
        )}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-3 break-words text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>

        <div
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-110",
            styles[accent].icon
          )}
        >
          <Icon className="size-5" />
        </div>
      </div>
    </div>
  )
}

export default function PatientPaymentsPage() {
  const { t } = useLanguage()
  const { appointments, loading, error, refresh } =
    usePatientAppointments()

  const [payingId, setPayingId] = React.useState<string | null>(null)

  const paid = appointments.filter(
    (a) => a.paymentStatus === "paid"
  )

  const unpaid = appointments.filter(
    (a) =>
      a.bookingStatus !== "cancelled" &&
      (a.paymentStatus === "unpaid" ||
        a.paymentStatus === "pending")
  )

  const totalSpent = paid.reduce(
    (sum, a) => sum + a.fee,
    0
  )

  async function handlePay(bookingId: string) {
    setPayingId(bookingId)

    try {
      const response = await fetch(
        `${API_URL}/api/payments/resume-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ bookingId }),
        }
      )

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean
        url?: string
        message?: string
      }

      if (!response.ok || !data.ok || !data.url) {
        throw new Error(
          data.message ||
          t.patientPayments.unablePayment
        )
      }

      window.location.assign(data.url)
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : t.patientPayments.unablePayment
      )
      setPayingId(null)
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f9fc] px-4 py-6 text-slate-900 dark:bg-[#080f1c] dark:text-white sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-[1240px]">

        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/20">
              <Wallet className="size-6" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {t.patientPayments.title}
                </h1>
                <span className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-400">
                  {t.nav.dashboard}
                </span>
              </div>

              <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                {t.patientPayments.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500/40 dark:hover:bg-teal-500/10 sm:self-auto"
          >
            <RefreshCw
              className={cn(
                "size-4",
                loading && "animate-spin"
              )}
            />
            {loading ? t.patientPayments.refreshing : t.patientPayments.refresh}
          </button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title={t.patientPayments.total}
            value={appointments.length}
            description={t.patientPayments.totalDescription}
            icon={CreditCard}
            accent="blue"
          />

          <StatCard
            title={t.patientPayments.pending}
            value={unpaid.length}
            description={t.patientPayments.pendingDescription}
            icon={Clock3}
            accent="amber"
          />

          <StatCard
            title={t.patientPayments.successful}
            value={paid.length}
            description={t.patientPayments.successfulDescription}
            icon={CheckCircle2}
            accent="teal"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-400">
            <CircleX className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-bold">
                {t.patientPayments.loadError}
              </p>
              <p className="mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Transactions */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

          {/* Section Header */}
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <History className="size-5" />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">
                  {t.patientPayments.allTransactions}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t.patientPayments.allTransactionsSubtitle}
                </p>
              </div>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Activity className="size-3.5 text-teal-600" />
              {appointments.length} {t.patientPayments.records}
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="space-y-4 p-5 sm:p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex animate-pulse items-center gap-4 rounded-xl border border-slate-100 p-4 dark:border-slate-800"
                >
                  <div className="size-11 shrink-0 rounded-xl bg-slate-200 dark:bg-slate-800" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-2.5 w-48 max-w-full rounded bg-slate-100 dark:bg-slate-800" />
                  </div>
                  <div className="h-7 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          ) : appointments.length === 0 ? (
            /* Empty State */
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <div className="grid size-16 place-items-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
                <ReceiptText className="size-8" />
              </div>

              <h3 className="mt-5 text-base font-bold">
                {t.patientPayments.noTransactions}
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                {t.patientPayments.noTransactionsDescription}
              </p>
            </div>
          ) : (
            /* Transaction List */
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {appointments.map((apt) => {
                const label = paymentLabel(
                  apt.paymentStatus,
                  apt.bookingStatus
                )

                const isPayable =
                  label === "Unpaid" || label === "Pending"

                return (
                  <article
                    key={apt.id}
                    className="group px-5 py-5 transition-colors duration-200 hover:bg-slate-50/80 dark:hover:bg-slate-800/30 sm:px-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                      {/* Left Information */}
                      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                        <div
                          className={cn(
                            "grid size-11 shrink-0 place-items-center rounded-xl border",
                            label === "Paid"
                              ? "border-emerald-100 bg-emerald-50 text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400"
                              : label === "Cancelled" ||
                                label === "Failed"
                                ? "border-rose-100 bg-rose-50 text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
                                : "border-amber-100 bg-amber-50 text-amber-600 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400"
                          )}
                        >
                          {label === "Paid" ? (
                            <CheckCircle2 className="size-5" />
                          ) : (
                            <Stethoscope className="size-5" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                              {apt.doctorName}
                            </h3>

                            <span
                              className={cn(
                                "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-bold",
                                statusStyles[label] ||
                                "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              )}
                            >
                              {label}
                            </span>
                          </div>

                          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                            {apt.specialty || t.patientPayments.specialist}
                            {apt.clinicAffiliation
                              ? ` · ${apt.clinicAffiliation}`
                              : ""}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="size-3.5 text-teal-600" />
                              {apt.date}
                            </span>

                            <span className="inline-flex items-center gap-1.5">
                              <Clock3 className="size-3.5 text-teal-600" />
                              {apt.startTime} - {apt.endTime}
                            </span>
                          </div>

                          <p className="mt-2 break-all font-mono text-[10px] text-slate-400">
                            {apt.transactionId
                              ? `TXN ${apt.transactionId}`
                              : `Booking ${apt.id}`}
                          </p>
                        </div>
                      </div>

                      {/* Right Payment Information */}
                      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-slate-800 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                        <div className="sm:text-right">
                          <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                            {t.patientPayments.amount}
                          </p>

                          <p className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                            {formatCurrency(apt.fee)}
                          </p>
                        </div>

                        {isPayable ? (
                          <button
                            type="button"
                            disabled={payingId === apt.id}
                            onClick={() => void handlePay(apt.id)}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-xs font-bold text-white shadow-sm shadow-teal-700/20 transition-all hover:-translate-y-0.5 hover:bg-teal-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {payingId === apt.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <CreditCard className="size-3.5" />
                            )}

                            {payingId === apt.id
                              ? t.patientPayments.opening
                              : t.patientPayments.payNow}

                            {payingId !== apt.id && (
                              <ArrowUpRight className="size-3.5" />
                            )}
                          </button>
                        ) : label === "Paid" ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-3.5" />
                            {t.patientPayments.completed}
                          </span>
                        ) : label === "Cancelled" ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                            <CircleX className="size-3.5" />
                            {t.patientPayments.noPaymentDue}
                          </span>
                        ) : label === "Refunded" ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
                            <ArrowDownLeft className="size-3.5" />
                            {t.patientPayments.refundStatus}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Footer Security Note */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 pb-5 text-center text-xs text-slate-400">
          <ShieldCheck className="size-4 text-teal-600" />
          Your payment information is securely handled.
        </div>
      </div>
    </main>
  )
}
