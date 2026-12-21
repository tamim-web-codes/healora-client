"use client"

import * as React from "react"
import { motion, type Variants } from "framer-motion"
import {
  Clock3,
  ExternalLink,
  Loader2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageSquareText,
  RefreshCw,
  Star,
  Users,
  Video,
} from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

import { useLanguage } from "@/components/language-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
}

type QueueItem = {
  id: string
  bookingId: string
  patientId: string
  patientName: string
  patientEmail: string
  patientImage?: string
  patientPhone?: string
  date: string
  startTime: string
  endTime: string
  mode: string
  fee: number
  bookingStatus: string
  paymentStatus: string
  meetLink: string
  symptoms?: string
  medicalHistory?: string
  createdAt: string | null
  feedback?: {
    rating: number
    note: string
    doctorName: string
    createdAt: string
  } | null
}

function statusTone(status: string) {
  const value = status.toLowerCase()
  if (value === "confirmed") return "bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20"
  if (value === "completed") return "bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20"
  if (value === "cancelled") return "bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20"
  return "bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/20"
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function PatientQueue() {
  const { t } = useLanguage()
  const { data: session } = authClient.useSession()
  const [items, setItems] = React.useState<QueueItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [refreshing, setRefreshing] = React.useState(false)
  const [selected, setSelected] = React.useState<QueueItem | null>(null)
  const [rating, setRating] = React.useState(5)
  const [note, setNote] = React.useState("")
  const [saving, setSaving] = React.useState(false)
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 1,
  })

  const loadQueue = React.useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "5",
      })
      const res = await fetch(`${API_URL}/api/operator/patients?${params.toString()}`, {
        credentials: "include",
        cache: "no-store",
      })
      const json = (await res.json()) as {
        ok?: boolean
        data?: QueueItem[]
        pagination?: typeof pagination
        message?: string
      }
      if (!res.ok || !json.ok) {
        throw new Error(json.message ?? t.patientQueue.loadError)
      }
      setItems(Array.isArray(json.data) ? json.data : [])
      if (json.pagination) setPagination(json.pagination)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.patientQueue.loadError)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [page, t.patientQueue.loadError])

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadQueue()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [loadQueue])

  function openFeedback(item: QueueItem) {
    setSelected(item)
    setRating(item.feedback?.rating ?? 5)
    setNote(item.feedback?.note ?? "")
  }

  async function submitFeedback(e: React.FormEvent) {
    e.preventDefault()
    if (!selected) return
    if (note.trim().length < 3) {
      toast.error(t.patientQueue.feedbackNoteRequired)
      return
    }

    setSaving(true)
    try {
      const res = await fetch(
        `${API_URL}/api/operator/patients/${encodeURIComponent(selected.bookingId)}/feedback`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ rating, note: note.trim() }),
        }
      )
      const json = (await res.json()) as { ok?: boolean; message?: string }
      if (!res.ok || !json.ok) {
        throw new Error(json.message ?? t.patientQueue.feedbackError)
      }
      toast.success(t.patientQueue.feedbackSuccess)
      setSelected(null)
      await loadQueue()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.patientQueue.feedbackError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <motion.div initial="hidden" animate="show" variants={container} className="relative overflow-hidden rounded-3xl border border-border/70 bg-linear-to-br from-teal-50/80 via-background to-sky-50/60 p-5 shadow-sm dark:border-border/60 dark:from-teal-500/[0.07] dark:via-background dark:to-sky-500/[0.05] sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-teal-400/10 blur-3xl dark:bg-teal-400/5" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-400/5" />

        <motion.div variants={item} className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/20">
              <Users className="size-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{t.patientQueue.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{t.patientQueue.subtitle}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => void loadQueue(true)} disabled={refreshing} className="h-10 rounded-xl">
            {refreshing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            {refreshing ? t.patientQueue.refreshing : t.patientQueue.refresh}
          </Button>
        </motion.div>

        <motion.div variants={item} className="mt-6">
          <Card className="border-border/70 bg-card/80 shadow-sm dark:border-border/60">
            <CardHeader className="border-b border-border/60">
              <div>
                <CardTitle className="text-base font-semibold">{t.patientQueue.listTitle}</CardTitle>
                <CardDescription>{t.patientQueue.listSubtitle}</CardDescription>
              </div>
              <CardAction>
                <Badge variant="secondary" className="rounded-full px-3">{pagination.total} {t.patientQueue.records}</Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/40">
                  <TableRow className="hover:bg-muted/40">
                    <TableHead className="pl-5">{t.patientQueue.patient}</TableHead>
                    <TableHead>{t.patientQueue.schedule}</TableHead>
                    <TableHead>{t.patientQueue.mode}</TableHead>
                    <TableHead>{t.patientQueue.status}</TableHead>
                    <TableHead>{t.patientQueue.payment}</TableHead>
                    <TableHead className="pr-5 text-right">{t.patientQueue.actions}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={6} className="h-40 text-center">
                        <Loader2 className="mx-auto size-6 animate-spin text-teal-600" />
                      </TableCell>
                    </TableRow>
                  ) : items.length === 0 ? (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={6} className="p-0">
                        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                          <div className="grid size-14 place-items-center rounded-2xl border border-dashed border-teal-300 bg-teal-50 text-teal-600 dark:border-teal-800 dark:bg-teal-500/10 dark:text-teal-300">
                            <Users className="size-6" />
                          </div>
                          <p className="mt-4 text-sm font-semibold text-foreground">{t.patientQueue.noPatientsTitle}</p>
                          <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t.patientQueue.noPatientsDescription}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    items.map((entry) => (
                      <TableRow key={entry.id} className="border-b transition-colors last:border-0 hover:bg-muted/40">
                        <TableCell className="pl-5">
                          <div className="flex items-center gap-3">
                            <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-teal-100 text-xs font-bold text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">
                              {entry.patientImage ? (
                                <Image src={entry.patientImage} alt={entry.patientName} fill unoptimized sizes="36px" className="object-cover" />
                              ) : (
                                initials(entry.patientName)
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-foreground">{entry.patientName}</span>
                              <span className="block truncate text-xs text-muted-foreground">{entry.patientEmail}</span>
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="block text-sm font-medium text-foreground">{entry.date}</span>
                          <span className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock3 className="size-3" /> {entry.startTime} - {entry.endTime}
                          </span>
                        </TableCell>
                        <TableCell>
                          {entry.mode === "Online" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/20">
                              <Video className="size-3" /> {t.patientQueue.online}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/20">
                              <MapPin className="size-3" /> {t.patientQueue.inPerson}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1", statusTone(entry.bookingStatus))}>
                            {t.patientQueue.statuses[entry.bookingStatus.toLowerCase() as keyof typeof t.patientQueue.statuses] ?? entry.bookingStatus}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1", statusTone(entry.paymentStatus === "paid" ? "confirmed" : entry.paymentStatus))}>
                            {entry.paymentStatus}
                          </span>
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={entry.meetLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={t.patientQueue.joinMeet}
                              title={t.patientQueue.joinMeet}
                              className={cn(
                                "inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20",
                                !entry.meetLink && "pointer-events-none opacity-40"
                              )}
                            >
                              <Video className="size-3.5" />
                              {t.patientQueue.joinMeet}
                              <ExternalLink className="size-3" />
                            </a>
                            <Button type="button" variant="outline" size="sm" onClick={() => openFeedback(entry)} className="h-8 rounded-lg border-teal-200 bg-teal-50/50 px-2.5 text-teal-700 hover:bg-teal-100 hover:text-teal-800 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-300 dark:hover:bg-teal-500/20">
                              <MessageSquareText className="size-3.5" />
                              {entry.feedback ? t.patientQueue.viewFeedback : t.patientQueue.giveFeedback}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              {pagination.total > 0 && (
                <div className="flex flex-col gap-3 border-t border-border/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>{t.patientQueue.show}</span>
                    <span className="h-8 rounded-lg border border-border bg-background px-2 text-xs font-bold leading-8">
                      5
                    </span>
                    <span>
                      {t.patientQueue.of}{" "}
                      <strong className="text-foreground">{pagination.total}</strong>{" "}
                      {t.patientQueue.records}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={pagination.page <= 1}
                      onClick={() => setPage((value) => Math.max(1, value - 1))}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-bold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="size-3.5" />
                      {t.patientQueue.previous}
                    </button>
                    <span className="grid size-9 place-items-center rounded-lg bg-teal-700 text-xs font-black text-white">
                      {pagination.page}
                    </span>
                    <span className="text-xs text-muted-foreground">/ {pagination.totalPages}</span>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => setPage((value) => Math.min(pagination.totalPages, value + 1))}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-bold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {t.patientQueue.next}
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle>{selected?.feedback ? t.patientQueue.viewFeedback : t.patientQueue.giveFeedback}</DialogTitle>
            <DialogDescription>
              {selected ? `${selected.patientName} · ${selected.date} ${selected.startTime}-${selected.endTime}` : ""}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <form onSubmit={submitFeedback} className="space-y-4">
              {(selected.symptoms || selected.medicalHistory) && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-700 dark:bg-slate-800/50">
                  {selected.symptoms && (
                    <p className="text-slate-700 dark:text-slate-300"><span className="font-bold">{t.patientQueue.symptoms}:</span> {selected.symptoms}</p>
                  )}
                  {selected.medicalHistory && (
                    <p className="mt-1 text-slate-700 dark:text-slate-300"><span className="font-bold">{t.patientQueue.medicalHistory}:</span> {selected.medicalHistory}</p>
                  )}
                </div>
              )}
              <div className="space-y-1.5">
                <Label>{t.patientQueue.rating}</Label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} star`}
                      className="rounded-md p-1 transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/30"
                    >
                      <Star className={cn("size-6", value <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600")} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="queue-feedback-note">{t.patientQueue.feedbackNote}</Label>
                <textarea
                  id="queue-feedback-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                  maxLength={1000}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                  placeholder={t.patientQueue.feedbackPlaceholder}
                />
              </div>
              {selected.feedback && (
                <p className="text-xs text-muted-foreground">
                  {t.patientQueue.lastFeedback}: {selected.feedback.doctorName} · {selected.feedback.createdAt}
                </p>
              )}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>{t.patientQueue.cancel}</Button>
                <Button type="submit" disabled={saving || !session?.user}>
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <MessageSquareText className="size-4" />}
                  {saving ? t.patientQueue.saving : t.patientQueue.saveFeedback}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
