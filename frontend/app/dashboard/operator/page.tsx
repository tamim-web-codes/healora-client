"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Calendar, Users, Activity, ChevronRight } from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { cn } from "@/lib/utils"

type Slot = { id: string; date: string; startTime: string; endTime: string; fee: number; mode: "In-Person" | "Online"; isBooked: boolean }
type PatientQueue = { id: string; patientName: string; symptom: string; slotTime: string; status: "Pending" | "In-Progress" | "Completed" }

export default function OperatorDashboard() {
  const { t } = useLanguage()
  const [slots, setSlots] = useState<Slot[]>([])
  const [queue, setQueue] = useState<PatientQueue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // TODO: fetch slots and patient queue from API
    setLoading(false)
  }, [])

  const todaySlots = slots.filter((s) => s.date === "2026-12-20")
  const bookedSlots = todaySlots.filter((s) => s.isBooked).length
  const totalEarnings = slots.filter((s) => s.isBooked).reduce((sum, s) => sum + s.fee, 0)
  const statusColors: Record<string, string> = {
    Pending: "bg-amber-50/100 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900",
    "In-Progress": "bg-blue-50/100 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900",
    Completed: "bg-teal-50/100 text-teal-700 border-teal-200 dark:bg-teal-950/20 dark:text-teal-400 dark:border-teal-900",
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" /></div>

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div><h1 className="text-2xl font-bold text-foreground">{t.nav.scheduleQueue}</h1><p className="text-muted-foreground">Manage your schedule, patients, and earnings.</p></div>
          <Link href="/profile" className="inline-flex items-center gap-2 rounded-xl border border-input bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent transition-colors"><Users className="size-4" /> Profile Settings</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><p className="text-sm font-medium text-muted-foreground">Today's Slots</p><p className="text-2xl font-bold text-foreground">{todaySlots.length}</p></div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><p className="text-sm font-medium text-muted-foreground">Booked Today</p><p className="text-2xl font-bold text-foreground">{bookedSlots}</p></div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><p className="text-sm font-medium text-muted-foreground">Patients in Queue</p><p className="text-2xl font-bold text-foreground">{queue.filter((q) => q.status === "Pending").length}</p></div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm"><p className="text-sm font-medium text-muted-foreground">Today's Earnings</p><p className="text-2xl font-bold text-foreground">{totalEarnings} ৳</p></div>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6"><div><h2 className="text-lg font-semibold text-foreground">Manage Schedule & Slots</h2><p className="text-sm text-muted-foreground">Create and manage consultation slots</p></div><button className="inline-flex items-center gap-2 rounded-xl border border-input bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent transition-colors"><Calendar className="size-4" /> Add Slot</button></div>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead><tr className="bg-muted/50 text-muted-foreground"><th className="px-4 py-3 text-left font-medium">Date</th><th className="px-4 py-3 text-left font-medium">Time</th><th className="px-4 py-3 text-left font-medium">Fee</th><th className="px-4 py-3 text-left font-medium">Mode</th><th className="px-4 py-3 text-left font-medium">Status</th><th className="px-4 py-3 text-left font-medium">Action</th></tr></thead>
                <tbody className="divide-y divide-border">
                  {todaySlots.map((slot) => (
                    <tr key={slot.id} className="hover:bg-accent/50 transition-colors">
                      <td className="px-4 py-3 text-foreground">{slot.date}</td><td className="px-4 py-3 text-foreground">{slot.startTime} – {slot.endTime}</td><td className="px-4 py-3 text-foreground">{slot.fee} ৳</td><td className="px-4 py-3 text-foreground">{slot.mode}</td>
                      <td className="px-4 py-3"><span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", slot.isBooked ? "bg-amber-50/100 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900" : "bg-sky-50/100 text-sky-700 border-sky-200 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-900")}>{slot.isBooked ? "Booked" : "Available"}</span></td>
                      <td className="px-4 py-3"><button className="text-sm text-teal-600 hover:text-teal-700 transition-colors inline-flex items-center">{slot.isBooked ? "View" : "Edit"} <ChevronRight className="size-3.5 ml-1" /></button></td>
                    </tr>
                  ))}
                  {todaySlots.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No slots scheduled for today.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-6"><h2 className="text-lg font-semibold text-foreground">My Patients Queue</h2><p className="text-sm text-muted-foreground">Upcoming patient consultations</p></div>
            <div className="space-y-3">
              {queue.length === 0 ? <div className="text-center py-8"><Activity className="mx-auto size-8 text-muted-foreground" /><p className="mt-2 text-sm text-muted-foreground">No patients in queue.</p></div> : queue.map((patient) => (
                <div key={patient.id} className="flex flex-col gap-2 rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors">
                  <p className="font-semibold text-foreground">{patient.patientName}</p>
                  <p className="text-sm text-muted-foreground">{patient.symptom} • {patient.slotTime}</p>
                  <div className="flex items-center justify-between"><span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold", statusColors[patient.status])}>{patient.status}</span><button className="text-sm text-teal-600 hover:text-teal-700 inline-flex items-center">Open <ChevronRight className="size-3.5 ml-1" /></button></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
