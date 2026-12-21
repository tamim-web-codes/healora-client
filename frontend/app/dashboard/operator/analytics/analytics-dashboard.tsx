
"use client"

import * as React from "react"
import { motion, type Variants } from "framer-motion"
import {
  Activity,
  BarChart3,
  CalendarDays,
  CalendarCheck2,
  CheckCircle2,
  CircleDollarSign,
  RefreshCw,
  Star,
  TrendingUp,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { toast } from "sonner"

import { useLanguage } from "@/components/language-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

type Monthly = {
  month: string
  appointments: number
  revenue: number
}

type StatusRow = {
  status: string
  count: number
}

type Analytics = {
  totalAppointments: number
  completedConsultations: number
  totalRevenue: number
  avgRating: number
  ratingCount: number
  monthly: Monthly[]
  statusBreakdown: StatusRow[]
}

const palette = [
  "#14b8a6",
  "#60a5fa",
  "#f59e0b",
  "#a78bfa",
  "#fb7185",
  "#94a3b8",
]

const reveal: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
}

const stagger: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.09,
    },
  },
}

const money = (value: number) =>
  new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(value || 0)

function monthName(value: string) {
  if (!value || value === "unknown") return "—"

  const [year, month] = value.split("-")

  const names = [
    "Jan", "Feb", "Mar", "Apr",
    "May", "Jun", "Jul", "Aug",
    "Sep", "Oct", "Nov", "Dec",
  ]

  return `${names[Number(month) - 1] ?? month} '${String(year).slice(-2)}`
}

/* ----------------------------------
   Reusable Panel
----------------------------------- */

function Panel({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "min-w-0 overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-[0_12px_40px_-30px_rgba(15,23,42,.28)] dark:border-slate-800 dark:bg-slate-900",
        className
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5 sm:py-5">
        <div className="min-w-0">
          <h2 className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-white sm:text-[15px]">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        {action}
      </div>

      <div className="p-4 sm:p-5">
        {children}
      </div>
    </section>
  )
}

/* ----------------------------------
   Metric Card
----------------------------------- */

function MetricCard({
  icon: Icon,
  label,
  value,
  note,
  tone,
  index,
}: {
  icon: React.ElementType
  label: string
  value: string
  note: string
  tone: "teal" | "blue" | "violet" | "amber"
  index: number
}) {
  const tones = {
    teal: {
      icon: "bg-teal-50 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300",
      glow: "bg-teal-400/10",
      line: "#14b8a6",
    },
    blue: {
      icon: "bg-blue-50 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300",
      glow: "bg-blue-400/10",
      line: "#60a5fa",
    },
    violet: {
      icon: "bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300",
      glow: "bg-violet-400/10",
      line: "#a78bfa",
    },
    amber: {
      icon: "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300",
      glow: "bg-amber-400/10",
      line: "#f59e0b",
    },
  }[tone]

  const progress = [78, 62, 88, 70][index]

  return (
    <motion.div
      variants={reveal}
      whileHover={{ y: -5 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 22,
      }}
      className="relative isolate min-w-0 overflow-hidden rounded-[22px] border border-slate-200/80 bg-white p-4 shadow-[0_10px_35px_-28px_rgba(15,23,42,.35)] dark:border-slate-800 dark:bg-slate-900 sm:p-5"
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-8 -top-10 -z-10 size-32 rounded-full blur-2xl",
          tones.glow
        )}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400 sm:text-xs">
            {label}
          </p>

          <p className="mt-2 break-words text-[25px] font-black tracking-tight text-slate-900 dark:text-white sm:text-[29px]">
            {value}
          </p>
        </div>

        <div
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-2xl",
            tones.icon
          )}
        >
          <Icon className="size-[19px]" />
        </div>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400 sm:text-[11px]">
        <span className="grid size-5 place-items-center rounded-full bg-slate-100 dark:bg-slate-800">
          <Activity className="size-3" />
        </span>
        {note}
      </div>

      <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{
            duration: 1,
            delay: 0.2 + index * 0.1,
          }}
          className="h-full rounded-full"
          style={{ backgroundColor: tones.line }}
        />
      </div>
    </motion.div>
  )
}

/* ----------------------------------
   Empty Chart
----------------------------------- */

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center dark:border-slate-700 dark:bg-slate-800/30">
      <div className="grid size-10 place-items-center rounded-xl bg-white text-slate-400 shadow-sm dark:bg-slate-800">
        <BarChart3 className="size-5" />
      </div>

      <p className="mt-3 text-xs font-medium text-slate-500">
        {label}
      </p>
    </div>
  )
}

/* ----------------------------------
   Revenue Area Chart
----------------------------------- */

function RevenueAreaChart({
  data,
  noData,
}: {
  data: Monthly[]
  noData: string
}) {
  const [active, setActive] = React.useState<number | null>(null)

  if (!data.length) {
    return <EmptyChart label={noData} />
  }

  const width = Math.max(560, data.length * 76)
  const height = 250

  const left = 48
  const right = 20
  const top = 20
  const bottom = 42

  const plotW = width - left - right
  const plotH = height - top - bottom

  const max =
    Math.max(...data.map((d) => d.revenue), 1) * 1.18

  const points = data.map((d, i) => ({
    x:
      left +
      (data.length === 1
        ? plotW / 2
        : (i / (data.length - 1)) * plotW),
    y: top + plotH - (d.revenue / max) * plotH,
  }))

  const line = points
    .map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`)
    .join(" ")

  const area = `${line} L ${points[points.length - 1].x} ${top + plotH} L ${points[0].x} ${top + plotH} Z`

  const totalRevenue = data.reduce(
    (sum, row) => sum + row.revenue,
    0
  )

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-slate-500">
            Total revenue
          </p>

          <p className="mt-0.5 text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            ৳{money(totalRevenue)}
          </p>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1.5 text-[10px] font-bold text-teal-700 dark:bg-teal-400/10 dark:text-teal-300">
          <TrendingUp className="size-3.5" />
          Monthly trend
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[220px] w-full min-w-[520px] sm:h-[250px]"
          role="img"
          aria-label="Monthly revenue area chart"
        >
          <defs>
            <linearGradient
              id="revenueAreaGradient"
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#14b8a6"
                stopOpacity=".28"
              />
              <stop
                offset="100%"
                stopColor="#14b8a6"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = top + plotH * ratio

            return (
              <g key={ratio}>
                <line
                  x1={left}
                  x2={width - right}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  strokeDasharray="3 6"
                  className="text-slate-200 dark:text-slate-700"
                />

                <text
                  x={left - 9}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="#94a3b8"
                >
                  {Math.round((max * (1 - ratio)) / 1000)}k
                </text>
              </g>
            )
          })}

          <motion.path
            d={area}
            fill="url(#revenueAreaGradient)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          />

          <motion.path
            d={line}
            fill="none"
            stroke="#0d9488"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 1.35,
              ease: "easeInOut",
            }}
          />

          {points.map((point, i) => (
            <g
              key={data[i].month}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              <circle
                cx={point.x}
                cy={point.y}
                r="13"
                fill="transparent"
              />

              <motion.circle
                cx={point.x}
                cy={point.y}
                r={active === i ? 6.5 : 4.5}
                fill="#0d9488"
                stroke="white"
                strokeWidth="2.5"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  delay: 0.35 + i * 0.07,
                  type: "spring",
                }}
              />

              <text
                x={point.x}
                y={height - 13}
                textAnchor="middle"
                fontSize="10"
                fill="#94a3b8"
              >
                {monthName(data[i].month)}
              </text>

              {active === i && (
                <g>
                  <rect
                    x={Math.max(
                      left,
                      Math.min(point.x - 55, width - 130)
                    )}
                    y={Math.max(3, point.y - 42)}
                    width="110"
                    height="30"
                    rx="8"
                    fill="#0f766e"
                  />

                  <text
                    x={Math.max(
                      left,
                      Math.min(point.x - 55, width - 130)
                    ) + 55}
                    y={Math.max(3, point.y - 42) + 19}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="white"
                  >
                    ৳{money(data[i].revenue)}
                  </text>
                </g>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}

/* ----------------------------------
   Appointment Activity Chart
----------------------------------- */

function AppointmentBars({
  data,
  noData,
}: {
  data: Monthly[]
  noData: string
}) {
  if (!data.length) {
    return <EmptyChart label={noData} />
  }

  const max = Math.max(
    ...data.map((d) => d.appointments),
    1
  )

  return (
    <div className="space-y-4">
      {data.slice(-6).map((row, i) => {
        const pct = (row.appointments / max) * 100

        return (
          <motion.div
            key={row.month}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="space-y-1.5"
          >
            <div className="flex items-center justify-between gap-3 text-[11px]">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                {monthName(row.month)}
              </span>

              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {row.appointments}
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{
                  duration: 0.85,
                  delay: i * 0.07,
                  ease: "easeOut",
                }}
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-500"
              />
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}

/* ----------------------------------
   Appointment Status Donut
----------------------------------- */

function StatusChart({
  data,
  labels,
  noData,
}: {
  data: StatusRow[]
  labels: Record<string, string>
  noData: string
}) {
  const total = data.reduce(
    (sum, row) => sum + row.count,
    0
  )

  if (!data.length || !total) {
    return <EmptyChart label={noData} />
  }

  let current = 0

  const arcs = data.map((row, index) => {
    const start = current
    const pct = row.count / total

    current += pct

    return {
      ...row,
      start,
      end: current,
      pct,
      color: palette[index % palette.length],
    }
  })

  const gradient = arcs
    .map(
      (a) =>
        `${a.color} ${a.start * 100}% ${a.end * 100}%`
    )
    .join(", ")

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-around">
      <div className="relative size-44 shrink-0">
        <motion.div
          initial={{
            rotate: -75,
            scale: 0.8,
            opacity: 0,
          }}
          animate={{
            rotate: 0,
            scale: 1,
            opacity: 1,
          }}
          transition={{
            duration: 1,
            ease: "easeOut",
          }}
          className="absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(from -90deg, ${gradient})`,
            mask: "radial-gradient(circle, transparent 57%, black 58%)",
            WebkitMask:
              "radial-gradient(circle, transparent 57%, black 58%)",
          }}
        />

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-slate-900 dark:text-white">
            {total}
          </span>

          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Total visits
          </span>
        </div>

        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{
            duration: 2.6,
            repeat: Infinity,
          }}
          className="absolute -right-1 top-5 size-3 rounded-full bg-teal-400 shadow-[0_0_0_5px_rgba(20,184,166,.12)]"
        />
      </div>

      <div className="w-full min-w-0 space-y-3">
        {arcs.map((row, i) => (
          <motion.div
            key={row.status}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className="space-y-1.5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: row.color }}
                />

                <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                  {labels[row.status] ?? row.status}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {row.count}
                </span>

                <span className="w-10 text-right text-[10px] text-slate-400">
                  {(row.pct * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${row.pct * 100}%` }}
                transition={{
                  duration: 0.9,
                  delay: i * 0.08,
                }}
                className="h-full rounded-full"
                style={{ backgroundColor: row.color }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ----------------------------------
   Rating Chart
----------------------------------- */

function RatingChart({
  value,
  count,
}: {
  value: number
  count: number
}) {
  const radius = 54
  const circumference = 2 * Math.PI * radius

  const progress = Math.min(
    Math.max(value / 5, 0),
    1
  )

  return (
    <div className="flex flex-col items-center py-1">
      <div className="relative size-44">
        <svg
          viewBox="0 0 140 140"
          className="size-full -rotate-90"
        >
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            strokeWidth="10"
            className="stroke-slate-100 dark:stroke-slate-800"
          />

          <motion.circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{
              strokeDashoffset: circumference,
            }}
            animate={{
              strokeDashoffset:
                circumference * (1 - progress),
            }}
            transition={{
              duration: 1.4,
              ease: "easeOut",
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            {value.toFixed(1)}
          </span>

          <span className="mt-1 flex items-center gap-0.5 text-amber-400">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={cn(
                  "size-3.5",
                  s <= Math.round(value) && "fill-current"
                )}
              />
            ))}
          </span>
        </div>
      </div>

      <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100">
        Patient satisfaction
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {count} patient ratings
      </p>
    </div>
  )
}

/* ----------------------------------
   Main Analytics Dashboard
----------------------------------- */

export function AnalyticsDashboard() {
  const { t } = useLanguage()

  const [data, setData] = React.useState<Analytics | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [refreshing, setRefreshing] = React.useState(false)
  const [error, setError] = React.useState("")

  const load = React.useCallback(
    async (showSpinner = false) => {
      if (showSpinner) {
        setRefreshing(true)
      }

      setError("")

      try {
        const res = await fetch(
          `${API_URL}/api/analytics/operator`,
          {
            credentials: "include",
            cache: "no-store",
          }
        )

        const json = (await res.json()) as {
          ok?: boolean
          data?: Analytics
          message?: string
        }

        if (!res.ok || !json.ok || !json.data) {
          throw new Error(
            json.message ?? t.analytics.loadError
          )
        }

        setData(json.data)
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : t.analytics.loadError

        setError(message)
        toast.error(message)
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [t.analytics.loadError]
  )

  React.useEffect(() => {
    void load()
  }, [load])

  const labels = t.analytics.statuses as Record<
    string,
    string
  >

  const totalMonthlyAppointments =
    data?.monthly.reduce(
      (sum, row) => sum + row.appointments,
      0
    ) ?? 0

  const metrics = [
    {
      icon: CalendarCheck2,
      tone: "teal" as const,
      label: t.analytics.totalAppointments,
      value: String(data?.totalAppointments ?? 0),
      note: t.analytics.totalAppointmentsHint,
    },
    {
      icon: CheckCircle2,
      tone: "blue" as const,
      label: t.analytics.completedConsultations,
      value: String(data?.completedConsultations ?? 0),
      note: t.analytics.completedHint,
    },
    {
      icon: CircleDollarSign,
      tone: "violet" as const,
      label: t.analytics.totalRevenue,
      value: `৳${money(data?.totalRevenue ?? 0)}`,
      note: t.analytics.revenueHint,
    },
    {
      icon: Star,
      tone: "amber" as const,
      label: t.analytics.avgRating,
      value: (data?.avgRating ?? 0).toFixed(1),
      note: `${data?.ratingCount ?? 0} ${t.analytics.ratings}`,
    },
  ]

  return (
    <main className="min-h-full w-full overflow-hidden bg-[#f5f8fb] p-3 dark:bg-slate-950 sm:p-5 lg:p-7">
      <div className="mx-auto w-full max-w-[1500px] space-y-5">

        {/* Dashboard Header */}

        <motion.header
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-600">
              <span className="grid size-8 place-items-center rounded-xl bg-teal-50 dark:bg-teal-400/10">
                <Activity className="size-4" />
              </span>
              Healora Health / Analytics
            </div>

            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {t.analytics.title}
            </h1>

            <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
              {t.analytics.subtitle}
            </p>
          </div>

          <Button
            variant="outline"
            disabled={loading || refreshing}
            onClick={() => void load(true)}
            className="h-10 rounded-xl border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
          >
            <RefreshCw
              className={cn(
                "mr-2 size-4",
                refreshing && "animate-spin"
              )}
            />
            {t.analytics.refresh}
          </Button>
        </motion.header>

        {/* Loading State */}

        {loading && (
          <div className="grid min-h-[340px] place-items-center rounded-[26px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="size-8 animate-spin text-teal-600" />
              <p className="text-xs text-slate-500">
                Loading analytics...
              </p>
            </div>
          </div>
        )}

        {/* Error State */}

        {!loading && error && !data && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex flex-col items-center justify-center rounded-[26px] border border-rose-200 bg-white px-5 py-12 text-center dark:border-rose-900 dark:bg-slate-900">
              <div className="grid size-12 place-items-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-400/10">
                <AlertCircle className="size-6" />
              </div>

              <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                Unable to load analytics
              </h2>

              <p className="mt-2 max-w-md text-xs text-slate-500">
                {error}
              </p>

              <Button
                onClick={() => void load(true)}
                className="mt-5 rounded-xl bg-teal-600 hover:bg-teal-700"
              >
                <RefreshCw className="mr-2 size-4" />
                Try again
              </Button>
            </div>
          </motion.div>
        )}

        {/* Dashboard Content */}

        {!loading && data && (
          <>
            {/* Metrics */}

            <section className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Overview
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Your practice at a glance
                  </p>
                </div>

                <Badge
                  variant="outline"
                  className="rounded-full border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900 dark:bg-teal-400/10 dark:text-teal-300"
                >
                  Analytics
                </Badge>
              </div>

              <motion.section
                variants={stagger}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4"
              >
                {metrics.map((metric, index) => (
                  <MetricCard
                    key={metric.label}
                    {...metric}
                    index={index}
                  />
                ))}
              </motion.section>
            </section>

            {/* Revenue and Appointment Activity */}

            <motion.section
              variants={stagger}
              initial="hidden"
              animate="show"
              className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,.85fr)]"
            >
              <motion.div variants={reveal}>
                <Panel
                  title={t.analytics.monthlyTitle}
                  subtitle={t.analytics.monthlySubtitle}
                  action={
                    <Badge className="rounded-full border-0 bg-teal-50 text-teal-700 hover:bg-teal-50 dark:bg-teal-400/10 dark:text-teal-300">
                      {data.monthly.length} months
                    </Badge>
                  }
                >
                  <RevenueAreaChart
                    data={data.monthly}
                    noData={t.analytics.noChartData}
                  />
                </Panel>
              </motion.div>

              <motion.div variants={reveal}>
                <Panel
                  title="Appointment activity"
                  subtitle="Monthly appointment volume"
                >
                  <div className="mb-4 flex items-center gap-2 rounded-xl bg-sky-50 px-3 py-2.5 dark:bg-sky-400/10">
                    <div className="grid size-8 place-items-center rounded-lg bg-white text-sky-600 shadow-sm dark:bg-slate-800">
                      <CalendarDays className="size-4" />
                    </div>

                    <div>
                      <p className="text-[10px] text-slate-500">
                        Appointments in period
                      </p>

                      <p className="text-lg font-black text-slate-900 dark:text-white">
                        {totalMonthlyAppointments}
                      </p>
                    </div>
                  </div>

                  <AppointmentBars
                    data={data.monthly}
                    noData={t.analytics.noChartData}
                  />
                </Panel>
              </motion.div>
            </motion.section>

            {/* Status and Rating */}

            <motion.section
              variants={stagger}
              initial="hidden"
              animate="show"
              className="grid min-w-0 gap-5 lg:grid-cols-2"
            >
              <motion.div variants={reveal}>
                <Panel
                  title="Appointment status"
                  subtitle="A breakdown of your appointment outcomes"
                >
                  <StatusChart
                    data={data.statusBreakdown}
                    labels={labels}
                    noData={t.analytics.noChartData}
                  />
                </Panel>
              </motion.div>

              <motion.div variants={reveal}>
                <Panel
                  title={t.analytics.ratingTitle}
                  subtitle={t.analytics.ratingSubtitle}
                  action={
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1.5 text-[10px] font-bold text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
                      <Star className="size-3 fill-current" />
                      Patient feedback
                    </span>
                  }
                >
                  <RatingChart
                    value={data.avgRating}
                    count={data.ratingCount}
                  />
                </Panel>
              </motion.div>
            </motion.section>

            {/* Status Comparison */}

            {!!data.statusBreakdown.length && (
              <motion.div
                variants={reveal}
                initial="hidden"
                animate="show"
              >
                <Panel
                  title="Status comparison"
                  subtitle="Compare appointment counts across each status"
                  action={
                    <Badge
                      variant="secondary"
                      className="rounded-full"
                    >
                      Live data
                    </Badge>
                  }
                >
                  <div className="space-y-4">
                    {data.statusBreakdown.map((row, index) => {
                      const total = data.statusBreakdown.reduce(
                        (sum, item) => sum + item.count,
                        0
                      )

                      const percent = total
                        ? (row.count / total) * 100
                        : 0

                      return (
                        <motion.div
                          key={row.status}
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.08 }}
                          className="grid grid-cols-[minmax(75px,105px)_minmax(0,1fr)_35px] items-center gap-3"
                        >
                          <span className="truncate text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            {labels[row.status] ?? row.status}
                          </span>

                          <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${percent}%`,
                              }}
                              transition={{
                                duration: 0.9,
                                delay: index * 0.08,
                              }}
                              className="h-full rounded-full"
                              style={{
                                backgroundColor:
                                  palette[index % palette.length],
                              }}
                            />
                          </div>

                          <span className="text-right text-xs font-bold tabular-nums text-slate-800 dark:text-white">
                            {row.count}
                          </span>
                        </motion.div>
                      )
                    })}
                  </div>
                </Panel>
              </motion.div>
            )}
          </>
        )}
      </div>
    </main>
  )
}
