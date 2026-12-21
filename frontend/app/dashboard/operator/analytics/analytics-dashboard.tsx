"use client"

import * as React from "react"
import { motion, type Variants } from "framer-motion"
import {
  Activity,
  BarChart3,
  CalendarCheck2,
  CircleDollarSign,
  Loader2,
  RefreshCw,
  Star,
  TrendingUp,
} from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
}

type Monthly = { month: string; appointments: number; revenue: number }
type Analytics = {
  totalAppointments: number
  completedConsultations: number
  totalRevenue: number
  avgRating: number
  ratingCount: number
  monthly: Monthly[]
  statusBreakdown: Array<{ status: string; count: number }>
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(value)
}

function shortMonth(month: string) {
  if (!month || month === "unknown") return "—"
  const [year, mm] = month.split("-")
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const name = names[Number(mm) - 1] ?? mm
  return `${name} ${String(year).slice(2)}`
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: React.ElementType
  label: string
  value: string
  hint: string
  accent: string
}) {
  return (
    <motion.div variants={item}>
      <div className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/80 p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-border/60">
        <div className={cn("pointer-events-none absolute -top-10 -right-10 size-28 rounded-full bg-linear-to-br opacity-40 blur-2xl transition-opacity duration-300 group-hover:opacity-70", accent)} />
        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground tabular-nums">{value}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>
          </div>
          <div className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-br text-white shadow-sm", accent)}>
            <Icon className="size-5" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function RevenueBarChart({ data, revenueLabel, appointmentLabel, t }: {
  data: Monthly[]
  revenueLabel: string
  appointmentLabel: string
  t: ReturnType<typeof useLanguage>["t"]
}) {
  if (data.length === 0) {
    return <p className="py-12 text-center text-sm text-muted-foreground">{t.analytics.noChartData}</p>
  }
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1)
  const maxAppt = Math.max(...data.map((d) => d.appointments), 1)
  const W = 560
  const H = 220
  const pad = { l: 36, r: 16, t: 16, b: 34 }
  const innerW = W - pad.l - pad.r
  const innerH = H - pad.t - pad.b
  const step = innerW / data.length
  const barW = Math.min(28, step / 3)

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-56 w-full min-w-[420px]" role="img" aria-label={revenueLabel}>
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1={pad.l}
            x2={W - pad.r}
            y1={pad.t + innerH * (1 - ratio)}
            y2={pad.t + innerH * (1 - ratio)}
            stroke="currentColor"
            className="text-border/60"
            strokeDasharray="4 4"
          />
        ))}
        {data.map((d, i) => {
          const x = pad.l + step * i + step / 2
          const revH = (d.revenue / maxRevenue) * innerH
          const apptH = (d.appointments / maxAppt) * innerH
          return (
            <g key={d.month}>
              <rect
                x={x - barW - 2}
                y={pad.t + innerH - apptH}
                width={barW}
                height={Math.max(apptH, 1)}
                rx={4}
                className="fill-sky-400/80 dark:fill-sky-500/70"
              />
              <rect
                x={x + 2}
                y={pad.t + innerH - revH}
                width={barW}
                height={Math.max(revH, 1)}
                rx={4}
                className="fill-teal-500/90 dark:fill-teal-400/80"
              />
              <text x={x} y={H - 12} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                {shortMonth(d.month)}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-teal-500" />{revenueLabel}</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-sky-400" />{appointmentLabel}</span>
      </div>
    </div>
  )
}

function RatingDonut({ value, count, label, countLabel }: {
  value: number
  count: number
  label: string
  countLabel: string
}) {
  const radius = 54
  const circumference = 2 * Math.PI * radius
  const progress = Math.min(Math.max(value / 5, 0), 1)
  return (
    <div className="flex flex-col items-center">
      <div className="relative size-36">
        <svg viewBox="0 0 140 140" className="size-full -rotate-90" role="img" aria-label={label}>
          <circle cx="70" cy="70" r={radius} fill="none" strokeWidth="10" className="stroke-muted" />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            className="stroke-amber-400 transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums text-foreground">{value.toFixed(1)}</span>
          <span className="flex items-center gap-0.5 text-amber-500">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className={cn("size-3", s <= Math.round(value) && "fill-amber-400")} />
            ))}
          </span>
        </div>
      </div>
      <p className="mt-2 text-sm font-semibold text-foreground">{label}</p>
      <p className="text-xs text-muted-foreground">{count} {countLabel}</p>
    </div>
  )
}

export function AnalyticsDashboard() {
  const { t } = useLanguage()
  const [data, setData] = React.useState<Analytics | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [refreshing, setRefreshing] = React.useState(false)

  const load = React.useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true)
    try {
      const res = await fetch(`${API_URL}/api/analytics/operator`, { credentials: "include", cache: "no-store" })
      const json = (await res.json()) as { ok?: boolean; data?: Analytics; message?: string }
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.message ?? t.analytics.loadError)
      }
      setData(json.data)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t.analytics.loadError)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [t.analytics.loadError])

  React.useEffect(() => {
    void load()
  }, [load])

  return (
    <div className="w-full p-4 sm:p-6 lg:p-8">
      <motion.div initial="hidden" animate="show" variants={container} className="relative overflow-hidden rounded-3xl border border-border/70 bg-linear-to-br from-teal-50/80 via-background to-sky-50/60 p-5 shadow-sm dark:border-border/60 dark:from-teal-500/[0.07] dark:via-background dark:to-sky-500/[0.05] sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-teal-400/10 blur-3xl dark:bg-teal-400/5" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-sky-400/10 blur-3xl dark:bg-sky-400/5" />

        <motion.div variants={item} className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-teal-500 to-emerald-500 text-white shadow-lg shadow-teal-500/20">
              <BarChart3 className="size-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{t.analytics.title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{t.analytics.subtitle}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => void load(true)} disabled={refreshing} className="h-10 rounded-xl">
            {refreshing ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            {refreshing ? t.analytics.refreshing : t.analytics.refresh}
          </Button>
        </motion.div>

        {loading ? (
          <div className="mt-16 grid min-h-72 place-items-center">
            <Loader2 className="size-8 animate-spin text-teal-600" />
          </div>
        ) : (
          <>
            <motion.div variants={container} className="relative mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={CalendarCheck2} label={t.analytics.totalAppointments} value={String(data?.totalAppointments ?? 0)} hint={t.analytics.totalAppointmentsHint} accent="from-teal-500 to-emerald-500" />
              <StatCard icon={Activity} label={t.analytics.completedConsultations} value={String(data?.completedConsultations ?? 0)} hint={t.analytics.completedHint} accent="from-sky-500 to-teal-500" />
              <StatCard icon={CircleDollarSign} label={t.analytics.totalRevenue} value={`৳ ${formatMoney(data?.totalRevenue ?? 0)}`} hint={t.analytics.revenueHint} accent="from-emerald-500 to-green-500" />
              <StatCard icon={TrendingUp} label={t.analytics.avgRating} value={(data?.avgRating ?? 0).toFixed(1)} hint={`${data?.ratingCount ?? 0} ${t.analytics.ratings}`} accent="from-amber-400 to-orange-500" />
            </motion.div>

            <motion.div variants={item} className="relative mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
              <Card className="border-border/70 bg-card/80 shadow-sm dark:border-border/60">
                <CardHeader className="border-b border-border/60">
                  <div>
                    <CardTitle className="text-base font-semibold">{t.analytics.monthlyTitle}</CardTitle>
                    <CardDescription>{t.analytics.monthlySubtitle}</CardDescription>
                  </div>
                  <CardTitle className="ml-auto">
                    <Badge variant="secondary" className="rounded-full px-3">{data?.monthly.length ?? 0} {t.analytics.months}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-5">
                  <RevenueBarChart
                    data={data?.monthly ?? []}
                    revenueLabel={t.analytics.revenue}
                    appointmentLabel={t.analytics.appointments}
                    t={t}
                  />
                </CardContent>
              </Card>

              <Card className="border-border/70 bg-card/80 shadow-sm dark:border-border/60">
                <CardHeader className="border-b border-border/60">
                  <div>
                    <CardTitle className="text-base font-semibold">{t.analytics.ratingTitle}</CardTitle>
                    <CardDescription>{t.analytics.ratingSubtitle}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col items-center pt-6">
                  <RatingDonut
                    value={data?.avgRating ?? 0}
                    count={data?.ratingCount ?? 0}
                    label={t.analytics.patientSatisfaction}
                    countLabel={t.analytics.ratings}
                  />
                  {data && data.statusBreakdown.length > 0 && (
                    <div className="mt-6 w-full space-y-2">
                      {data.statusBreakdown.map((row) => (
                        <div key={row.status} className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 px-3 py-2 text-xs">
                          <span className="font-medium text-muted-foreground">
                            {t.analytics.statuses[row.status as keyof typeof t.analytics.statuses] ?? row.status}
                          </span>
                          <span className="font-semibold tabular-nums text-foreground">{row.count}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </motion.div>
    </div>
  )
}
