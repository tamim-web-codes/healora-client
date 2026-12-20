"use client"

import Link from "next/link"
import {
  Calendar,
  CreditCard,
  Trash2,
  Activity,
  CheckCircle,
  UserCog,
} from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { usePatientAppointments } from "@/hooks/use-patient-appointments"
import { cn } from "@/lib/utils"

type Payment = {
  id: string
  date: string
  doctorName: string
  amount: number
  status: "Paid" | "Unpaid" | "Refunded"
}

const statusColors: Record<string, string> = {
  Pending: "bg-amber-50/100 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900",
  Confirmed: "bg-teal-50/100 text-teal-700 border-teal-200 dark:bg-teal-950/20 dark:text-teal-400 dark:border-teal-900",
  Completed: "bg-sky-50/100 text-sky-700 border-sky-200 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-900",
  Cancelled: "bg-rose-50/100 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900",
}

export default function PatientDashboard() {
  const { t } = useLanguage()
  const { appointments, loading, error, cancelAppointment } = usePatientAppointments()

  const payments: Payment[] = appointments
    .filter((a) => a.paymentStatus === "paid")
    .map((a) => ({
      id: a.transactionId ?? a.id,
      date: a.createdAt ?? a.date,
      doctorName: a.doctorName,
      amount: a.fee,
      status: a.paymentStatus === "refund_requested" ? "Refunded" : "Paid",
    }))

  const handleCancel = async (id: string) => {
    try {
      const message = await cancelAppointment(id)
      toast.success(message)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to cancel appointment.")
    }
  }

  const upcomingCount = appointments.filter((a) => a.status === "Pending" || a.status === "Confirmed").length
  const completedCount = appointments.filter((a) => a.status === "Completed").length
  const totalSpent = payments.filter((p) => p.status === "Paid").reduce((sum, p) => sum + p.amount, 0)

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" /></div>
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{t.nav.dashboard}</h1>
            <p className="text-muted-foreground">Welcome back! Here is your health overview.</p>
          </div>
          <Link href="/profile" className="inline-flex items-center gap-2 rounded-xl border border-input bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent transition-colors">
            <UserCog className="size-4" /> Profile Settings
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Upcoming Appointments</p><p className="text-2xl font-bold text-foreground">{upcomingCount}</p></div><div className="rounded-lg bg-blue-50 p-3 text-blue-600"><Calendar className="size-5" /></div></div>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Completed Consultations</p><p className="text-2xl font-bold text-foreground">{completedCount}</p></div><div className="rounded-lg bg-teal-50 p-3 text-teal-600"><CheckCircle className="size-5" /></div></div>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Total Spent</p><p className="text-2xl font-bold text-foreground">{totalSpent} ৳</p></div><div className="rounded-lg bg-rose-50 p-3 text-rose-600"><CreditCard className="size-5" /></div></div>
          </div>
        </div>

        <div className="grid gap-6 mb-8 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-6"><h2 className="text-lg font-semibold text-foreground">My Appointments</h2><p className="text-sm text-muted-foreground">Manage your upcoming consultations</p></div>
            <div className="space-y-3">
              {appointments.length === 0 ? <div className="text-center py-8"><Activity className="mx-auto size-8 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground">No appointments scheduled.</p></div> : appointments.map((apt) => (
                <div key={apt.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors">
                  <div>
                    <p className="font-semibold text-foreground">{apt.doctorName}</p>
                    <p className="text-sm text-muted-foreground">
                      {apt.specialty} • {apt.mode} • {apt.date} {apt.startTime}–{apt.endTime}
                    </p>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">
                      Payment: {apt.paymentStatus}
                      {apt.transactionId ? ` • TXN ${apt.transactionId}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", statusColors[apt.status])}>{apt.status}</span>
                    {(apt.status === "Pending" || apt.status === "Confirmed") && <button onClick={() => handleCancel(apt.id)} className="flex items-center gap-1 text-sm text-rose-600 hover:text-rose-700"><Trash2 className="size-4" /> Cancel</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-6"><h2 className="text-lg font-semibold text-foreground">Payment History</h2><p className="text-sm text-muted-foreground">Your transaction records</p></div>
            <div className="space-y-3">
              {payments.length === 0 ? <div className="text-center py-8"><CreditCard className="mx-auto size-8 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground">No payment records found.</p></div> : payments.map((pay) => (
                <div key={pay.id} className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-accent/50 transition-colors">
                  <div><p className="text-sm font-semibold text-foreground">{pay.doctorName}</p><p className="text-xs text-muted-foreground">{pay.date}</p></div>
                  <div className="text-right"><p className="text-sm font-semibold text-foreground">{pay.amount} ৳</p><span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold", pay.status === "Paid" ? "bg-emerald-50/100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900" : "bg-amber-50/100 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900")}>{pay.status}</span></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
