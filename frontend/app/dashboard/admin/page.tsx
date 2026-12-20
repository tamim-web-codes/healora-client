"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ShieldCheck, Users, DollarSign, Activity } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/components/language-provider"

type DoctorApplication = { id: string; name: string; specialty: string; email: string; licenseNumber: string; status: "Pending" | "Approved" | "Rejected"; submittedAt: string }
type Transaction = { id: string; patientName: string; doctorName: string; amount: number; date: string; status: "Paid" | "Unpaid" | "Refunded" }

export default function AdminDashboard() {
  const { t } = useLanguage()
  const [applications, setApplications] = useState<DoctorApplication[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // TODO: fetch applications and transactions from API
    setLoading(false)
  }, [])

  const pendingCount = applications.filter((a) => a.status === "Pending").length
  const totalRevenue = transactions.filter((t) => t.status === "Paid").reduce((sum, t) => sum + t.amount, 0)
  const statusColors: Record<string, string> = {
    Pending: "bg-amber-50/100 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900",
    Approved: "bg-teal-50/100 text-teal-700 border-teal-200 dark:bg-teal-950/20 dark:text-teal-400 dark:border-teal-900",
    Rejected: "bg-rose-50/100 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900",
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" /></div>

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div><h1 className="text-2xl font-bold text-foreground">{t.adminDashboard.title}</h1><p className="text-muted-foreground">{t.adminDashboard.subtitle}</p></div>
          <Link href="/profile" className="inline-flex items-center gap-2 rounded-xl border border-input bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent transition-colors"><ShieldCheck className="size-4" /> {t.sidebar.profileSettings}</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">{t.adminDashboard.totalUsers}</p><p className="text-2xl font-bold text-foreground">0</p></div><div className="rounded-lg bg-blue-50 p-3 text-blue-600"><Users className="size-5" /></div></div></div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">{t.adminDashboard.totalRevenue}</p><p className="text-2xl font-bold text-foreground">{totalRevenue} ৳</p></div><div className="rounded-lg bg-teal-50 p-3 text-teal-600"><DollarSign className="size-5" /></div></div></div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">{t.adminDashboard.activeAppointments}</p><p className="text-2xl font-bold text-foreground">0</p></div><div className="rounded-lg bg-sky-50 p-3 text-sky-600"><Activity className="size-5" /></div></div></div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">{t.adminDashboard.pendingVerifications}</p><p className="text-2xl font-bold text-foreground">{pendingCount}</p></div><div className="rounded-lg bg-amber-50 p-3 text-amber-600"><ShieldCheck className="size-5" /></div></div></div>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-6"><h2 className="text-lg font-semibold text-foreground">{t.adminDashboard.doctorVerification}</h2><p className="text-sm text-muted-foreground">{t.adminDashboard.verificationSubtitle}</p></div>
            <div className="space-y-3">
              {applications.map((app) => (
                <div key={app.id} className="flex flex-col gap-2 rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors">
                  <div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-foreground">{app.name}</p><p className="text-sm text-muted-foreground">{app.specialty} • {app.email}</p><p className="text-xs text-muted-foreground">{t.adminDashboard.license}: {app.licenseNumber} • {app.submittedAt}</p></div><span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", statusColors[app.status])}>{app.status === "Pending" ? t.adminDashboard.pending : app.status === "Approved" ? t.adminDashboard.approved : t.adminDashboard.rejected}</span></div>
                  {app.status === "Pending" && (
                    <div className="flex gap-2">
                      <button onClick={() => { setApplications((prev) => prev.map((a) => a.id === app.id ? { ...a, status: "Approved" } : a)); toast.success(t.adminDashboard.approvedToast) }} className="text-xs px-3 py-1.5 rounded-lg border border-teal-200 bg-teal-50 text-teal-600 font-semibold hover:bg-teal-100 dark:border-teal-900 dark:bg-teal-950/20 dark:text-teal-400">{t.adminDashboard.approve}</button>
                      <button onClick={() => { setApplications((prev) => prev.map((a) => a.id === app.id ? { ...a, status: "Rejected" } : a)); toast.error(t.adminDashboard.rejectedToast) }} className="text-xs px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 font-semibold hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/20 dark:text-rose-400">{t.adminDashboard.reject}</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-6"><h2 className="text-lg font-semibold text-foreground">{t.adminDashboard.transactionAudit}</h2><p className="text-sm text-muted-foreground">{t.adminDashboard.transactionSubtitle}</p></div>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead><tr className="bg-muted/50 text-muted-foreground"><th className="px-4 py-3 text-left font-medium">{t.adminDashboard.patient}</th><th className="px-4 py-3 text-left font-medium">{t.adminDashboard.doctor}</th><th className="px-4 py-3 text-left font-medium">{t.adminDashboard.amount}</th><th className="px-4 py-3 text-left font-medium">{t.adminDashboard.status}</th></tr></thead>
                <tbody className="divide-y divide-border">
                  {transactions.map((txn) => (
                    <tr key={txn.id} className="hover:bg-accent/50 transition-colors"><td className="px-4 py-3 text-foreground">{txn.patientName}</td><td className="px-4 py-3 text-foreground">{txn.doctorName}</td><td className="px-4 py-3 text-foreground">{txn.amount} ৳</td><td className="px-4 py-3"><span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold", txn.status === "Paid" ? "bg-emerald-50/100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900" : "bg-amber-50/100 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900")}>{txn.status === "Paid" ? t.adminDashboard.paid : txn.status === "Unpaid" ? t.adminDashboard.unpaid : t.adminDashboard.refunded}</span></td></tr>
                  ))}
                  {transactions.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">{t.adminDashboard.noTransactions}</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
