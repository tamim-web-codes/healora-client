"use client"
import { apiFetch, API_URL } from "@/lib/api-fetch";


import * as React from "react"
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  Stethoscope,
  Users,
  WalletCards,
  XCircle,
  CalendarCheck,
  CreditCard,
  UserRound,
  Mail,
  Phone,
  Video,
  Activity,
  Receipt,
  FileText,
  HeartPulse,
} from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

import { useLanguage } from "@/components/language-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { authClient } from "@/lib/auth-client"
import { ROLES } from "@/lib/roles"
import { cn } from "@/lib/utils"


type BookingStatus = "all" | "paid" | "unpaid" | "cancelled"

type AdminBooking = {
  id: string
  patientId: string
  patientName: string
  patientEmail: string
  patientPhone: string
  patientImage: string
  doctorId: string
  doctorName: string
  department: string
  date: string
  startTime: string
  endTime: string
  mode: string
  fee: number
  currency: string
  bookingStatus: string
  paymentStatus: string
  transactionId: string | null
  meetLink: string
  symptoms: string
  medicalHistory: string
  createdAt: string | null
}

type AdminBookingResponse = {
  ok?: boolean
  data?: AdminBooking[]
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  summary?: {
    total: number
    paid: number
    unpaid: number
    cancelled: number
  }
  message?: string
}

const initialSummary = {
  total: 0,
  paid: 0,
  unpaid: 0,
  cancelled: 0,
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

function getStatusStyle(value: string) {
  const status = value?.toLowerCase()

  if (status === "paid" || status === "confirmed" || status === "completed") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400"
  }

  if (status === "unpaid" || status === "pending") {
    return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400"
  }

  if (status === "cancelled" || status === "refund_requested") {
    return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400"
  }

  return "border-border bg-muted text-muted-foreground"
}

function getStatusIcon(value: string) {
  const status = value?.toLowerCase()

  if (status === "paid" || status === "confirmed" || status === "completed") {
    return CheckCircle2
  }

  if (status === "cancelled" || status === "refund_requested") {
    return XCircle
  }

  return Clock3
}

function SectionLabel({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <p className="mb-3 text-xs font-bold uppercase tracking-[0.13em] text-muted-foreground">
      {children}
    </p>
  )
}

function InfoItem({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon?: React.ElementType
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <p className="text-[11px] font-medium text-muted-foreground">
        {label}
      </p>
      <div className="flex items-start gap-2">
        {Icon && (
          <Icon className="mt-0.5 size-3.5 shrink-0 text-teal-600" />
        )}
        <p className="break-all text-sm font-semibold">
          {value}
        </p>
      </div>
    </div>
  )
}

function ProfileAvatar({
  name,
  image,
  size = "md",
}: {
  name: string
  image?: string
  size?: "md" | "lg"
}) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-teal-100 to-cyan-100 font-bold text-teal-800 dark:from-teal-950 dark:to-cyan-950 dark:text-teal-300",
        size === "lg" ? "size-14 text-base" : "size-11 text-sm"
      )}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt={name}
          className="size-full object-cover"
        />
      ) : (
        getInitials(name) || "P"
      )}
    </div>
  )
}

function BookingStatusBadge({
  value,
  formatStatus,
}: {
  value: string
  formatStatus: (value: string) => string
}) {
  const Icon = getStatusIcon(value)

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold capitalize",
        getStatusStyle(value)
      )}
    >
      <Icon className="size-3" />
      {formatStatus(value)}
    </Badge>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl bg-muted"
          />
        ))}
      </div>

      <div className="h-16 animate-pulse rounded-2xl bg-muted" />

      <div className="space-y-3 rounded-2xl border p-5">
        {[1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="h-12 animate-pulse rounded-lg bg-muted"
          />
        ))}
      </div>
    </div>
  )
}

export default function AdminBookingsPage() {
  const { lang, t } = useLanguage()
  const { data: session, isPending } = authClient.useSession()

  const [bookings, setBookings] = React.useState<AdminBooking[]>([])
  const [summary, setSummary] = React.useState(initialSummary)
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState({
    page: 1,
    limit: 5,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<BookingStatus>("all")
  const [inspectBooking, setInspectBooking] =
    React.useState<AdminBooking | null>(null)

  const isAdmin = session?.user?.role === ROLES.ADMIN
  const copy = t.adminBookings

  const loadBookings = React.useCallback(
    async (signal?: AbortSignal) => {
      if (!isAdmin) return

      setLoading(true)
      setError("")

      try {
        const params = new URLSearchParams()

        if (status !== "all") {
          params.set("status", status)
        }

        if (search.trim()) {
          params.set("search", search.trim())
        }
        params.set("page", String(page))
        params.set("limit", "5")

        const response = await apiFetch(`/api/admin/bookings?${params.toString()}`, { auth: true,
            credentials: "include",
            cache: "no-store",
            signal,
          }
        )

        const json = (await response.json()) as AdminBookingResponse

        if (!response.ok || !json.ok) {
          throw new Error(json.message || copy.empty)
        }

        setBookings(json.data ?? [])
        setSummary(json.summary ?? initialSummary)
        if (json.pagination) setPagination(json.pagination)
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return
        }

        setError(
          err instanceof Error ? err.message : copy.empty
        )
      } finally {
        if (!signal?.aborted) {
          setLoading(false)
        }
      }
    },
    [copy.empty, isAdmin, page, search, status]
  )

  React.useEffect(() => {
    if (isPending || !isAdmin) return

    const controller = new AbortController()

    const timer = window.setTimeout(() => {
      void loadBookings(controller.signal)
    }, 300)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [isPending, isAdmin, loadBookings])

  function formatDate(value: string) {
    if (!value) return copy.notProvided

    const date = new Date(value)

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString(
        lang === "bn" ? "bn-BD" : "en-US",
        {
          year: "numeric",
          month: "short",
          day: "numeric",
        }
      )
  }

  function formatCreatedAt(value: string | null) {
    if (!value) return copy.notProvided

    const date = new Date(value)

    return Number.isNaN(date.getTime())
      ? copy.notProvided
      : date.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")
  }

  function formatStatus(value: string) {
    const normalized = value.trim().toLowerCase()

    if (normalized === "paid") return copy.statusPaid
    if (normalized === "unpaid") return copy.statusUnpaid
    if (normalized === "cancelled") return copy.statusCancelled
    if (normalized === "pending") return copy.statusPending
    if (normalized === "confirmed") return copy.statusConfirmed
    if (normalized === "completed") return copy.statusCompleted
    if (normalized === "refund_requested") return copy.statusRefundRequested

    return value || copy.notProvided
  }

  const statusTabs: {
    id: BookingStatus
    label: string
    count?: number
  }[] = [
      { id: "all", label: copy.all, count: summary.total },
      { id: "paid", label: copy.paid, count: summary.paid },
      { id: "unpaid", label: copy.unpaid, count: summary.unpaid },
      {
        id: "cancelled",
        label: copy.cancelled,
        count: summary.cancelled,
      },
    ]

  const stats = [
    {
      title: copy.total,
      value: summary.total,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950/40",
      accent: "from-blue-500/10",
      description: "All bookings",
    },
    {
      title: copy.paid,
      value: summary.paid,
      icon: WalletCards,
      color: "text-emerald-600",
      bg: "bg-emerald-50 dark:bg-emerald-950/40",
      accent: "from-emerald-500/10",
      description: "Successful payments",
    },
    {
      title: copy.unpaid,
      value: summary.unpaid,
      icon: Clock3,
      color: "text-amber-600",
      bg: "bg-amber-50 dark:bg-amber-950/40",
      accent: "from-amber-500/10",
      description: "Awaiting payment",
    },
    {
      title: copy.cancelled,
      value: summary.cancelled,
      icon: XCircle,
      color: "text-rose-600",
      bg: "bg-rose-50 dark:bg-rose-950/40",
      accent: "from-rose-500/10",
      description: "Cancelled bookings",
    },
  ]

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-7 animate-spin text-teal-600" />
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <Card className="overflow-hidden rounded-3xl border-rose-200 shadow-sm dark:border-rose-900">
          <CardContent className="flex flex-col items-center p-10 text-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950">
              <ShieldAlert className="size-8" />
            </div>
            <h2 className="text-xl font-bold">
              {copy.accessDeniedTitle}
            </h2>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-background">
      <div className="mx-auto max-w-[1500px] space-y-7 px-4 py-7 sm:px-6 lg:px-8">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-teal-600">
              <span className="flex size-7 items-center justify-center rounded-lg bg-teal-100 dark:bg-teal-950">
                <Activity className="size-4" />
              </span>
              Healora Health
              <span className="text-muted-foreground">/</span>
              Admin
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {copy.title}
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
                {copy.subtitle}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => void loadBookings()}
            disabled={loading}
            className="h-10 rounded-xl border-border bg-background px-4 shadow-sm"
          >
            <RefreshCw
              className={cn(
                "mr-2 size-4",
                loading && "animate-spin"
              )}
            />
            {copy.refresh}
          </Button>
        </motion.div>

        {/* Filters */}
        <Card className="overflow-hidden rounded-2xl border-border/70 bg-background shadow-sm">
          <CardContent className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">

              {/* Status tabs */}
              <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
                {statusTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setPage(1)
                      setStatus(tab.id)
                    }}
                    className={cn(
                      "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all",
                      status === tab.id
                        ? "border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-600/15"
                        : "border-border bg-background text-muted-foreground hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-700 dark:hover:bg-teal-950/30"
                    )}
                  >
                    {tab.label}
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-[10px]",
                        status === tab.id
                          ? "bg-white/20 text-white"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative w-full xl:max-w-sm">
                <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => {
                    setPage(1)
                    setSearch(event.target.value)
                  }}
                  placeholder={copy.search}
                  className="h-11 rounded-xl border-border bg-slate-50/70 pl-10 dark:bg-muted/40"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" />
              {copy.appointment}
              <span className="size-1 rounded-full bg-teal-500" />
              {bookings.length} {copy.total}
            </div>
          </CardContent>
        </Card>

        {/* Bookings content */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <LoadingSkeleton />
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="rounded-2xl border-rose-200 dark:border-rose-900">
                <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950">
                    <ShieldAlert className="size-6" />
                  </div>

                  <p className="max-w-md text-sm font-medium text-rose-700 dark:text-rose-400">
                    {error}
                  </p>

                  <Button
                    variant="outline"
                    onClick={() => void loadBookings()}
                    className="rounded-xl"
                  >
                    <RefreshCw className="mr-2 size-4" />
                    {copy.refresh}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : bookings.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="rounded-2xl border-dashed bg-background shadow-sm">
                <CardContent className="flex flex-col items-center p-12 text-center">
                  <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-950">
                    <CalendarCheck className="size-8" />
                  </div>
                  <h3 className="font-bold">{copy.empty}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No bookings found with the current filters.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="bookings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {/* Desktop Table */}
              <Card className="hidden overflow-hidden rounded-2xl border-border/70 bg-background shadow-sm md:block">
                <div className="flex items-center justify-between border-b px-5 py-4">
                  <div>
                    <h2 className="font-bold">{copy.appointment}</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {bookings.length} {copy.total}
                    </p>
                  </div>
                  <Badge variant="outline" className="rounded-full px-3">
                    <Activity className="mr-1.5 size-3 text-teal-600" />
                    Live records
                  </Badge>
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40 hover:bg-muted/40">
                        <TableHead className="h-12 pl-5 text-xs font-bold">
                          {copy.patient}
                        </TableHead>
                        <TableHead className="text-xs font-bold">
                          {copy.doctor}
                        </TableHead>
                        <TableHead className="text-xs font-bold">
                          {copy.appointment}
                        </TableHead>
                        <TableHead className="text-xs font-bold">
                          {copy.payment}
                        </TableHead>
                        <TableHead className="pr-5 text-right text-xs font-bold">
                          {copy.actions}
                        </TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {bookings.map((booking, index) => (
                        <TableRow
                          key={booking.id}
                          className="group transition-colors hover:bg-teal-50/40 dark:hover:bg-teal-950/10"
                        >
                          <TableCell className="py-4 pl-5">
                            <div className="flex min-w-[190px] items-center gap-3">
                              <ProfileAvatar
                                name={booking.patientName}
                                image={booking.patientImage}
                              />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold">
                                  {booking.patientName}
                                </p>
                                <p className="mt-1 max-w-[170px] truncate text-xs text-muted-foreground">
                                  {booking.patientEmail}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="min-w-[140px]">
                              <p className="text-sm font-semibold">
                                {booking.doctorName || copy.notProvided}
                              </p>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {booking.department || copy.notProvided}
                              </p>
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="min-w-[150px] space-y-1">
                              <p className="text-sm font-semibold">
                                {formatDate(booking.date)}
                              </p>
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Clock3 className="size-3.5" />
                                {booking.startTime}-{booking.endTime}
                              </div>
                              <Badge
                                variant="outline"
                                className="rounded-md text-[10px]"
                              >
                                {booking.mode}
                              </Badge>
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="min-w-[145px] space-y-2">
                              <div className="flex flex-wrap gap-1">
                                <BookingStatusBadge
                                  value={booking.paymentStatus}
                                  formatStatus={formatStatus}
                                />
                                <BookingStatusBadge
                                  value={booking.bookingStatus}
                                  formatStatus={formatStatus}
                                />
                              </div>
                              <p className="text-xs font-bold text-foreground">
                                {booking.fee}{" "}
                                {booking.currency.toUpperCase()}
                              </p>
                            </div>
                          </TableCell>

                          <TableCell className="pr-5 text-right">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setInspectBooking(booking)}
                              className="rounded-lg border-border bg-background transition-all hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 dark:hover:bg-teal-950"
                            >
                              <Eye className="mr-1.5 size-3.5" />
                              {copy.inspect}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </Card>

              {/* Mobile Cards */}
              <div className="grid gap-3 md:hidden">
                {bookings.map((booking, index) => (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                  >
                    <Card className="overflow-hidden rounded-2xl border-border/70 bg-background shadow-sm">
                      <CardContent className="space-y-4 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <ProfileAvatar
                              name={booking.patientName}
                              image={booking.patientImage}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold">
                                {booking.patientName}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {booking.patientEmail}
                              </p>
                            </div>
                          </div>

                          <span className="shrink-0 text-xs font-bold text-muted-foreground">
                            #{booking.id.slice(-6)}
                          </span>
                        </div>

                        <div className="rounded-xl bg-muted/40 p-3">
                          <div className="flex items-center gap-2">
                            <Stethoscope className="size-4 text-teal-600" />
                            <p className="text-sm font-bold">
                              {booking.doctorName || copy.notProvided}
                            </p>
                          </div>
                          <p className="ml-6 mt-1 text-xs text-muted-foreground">
                            {booking.department}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <InfoItem
                            label={copy.date}
                            value={formatDate(booking.date)}
                            icon={CalendarDays}
                          />
                          <InfoItem
                            label={copy.time}
                            value={`${booking.startTime}-${booking.endTime}`}
                            icon={Clock3}
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                          <div className="min-w-0 space-y-2">
                            <div className="flex flex-wrap gap-1.5">
                              <BookingStatusBadge
                                value={booking.paymentStatus}
                                formatStatus={formatStatus}
                              />
                              <BookingStatusBadge
                                value={booking.bookingStatus}
                                formatStatus={formatStatus}
                              />
                            </div>

                            <p className="text-sm font-extrabold">
                              {booking.fee} {booking.currency.toUpperCase()}
                            </p>
                          </div>

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setInspectBooking(booking)}
                            className="shrink-0 rounded-xl"
                          >
                            <Eye className="mr-1.5 size-4" />
                            {copy.inspect}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
              {pagination.total > 0 && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span>{copy.pagination.show}</span>
                    <span className="h-8 rounded-lg border border-border bg-background px-2 text-xs font-bold leading-8">
                      {pagination.limit}
                    </span>
                    <span>
                      {copy.pagination.of}{" "}
                      <strong className="text-foreground">
                        {pagination.total.toLocaleString(lang === "bn" ? "bn-BD" : "en-IN")}
                      </strong>{" "}
                      {copy.pagination.records}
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
                      {copy.pagination.previous}
                    </button>
                    <span className="grid size-9 place-items-center rounded-lg bg-teal-700 text-xs font-black text-white">
                      {pagination.page}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      / {pagination.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() =>
                        setPage((value) =>
                          Math.min(pagination.totalPages, value + 1)
                        )
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-bold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {copy.pagination.next}
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Booking Details Dialog */}
        <Dialog
          open={Boolean(inspectBooking)}
          onOpenChange={(open) => !open && setInspectBooking(null)}
        >
          <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl p-0 sm:max-w-2xl">
            {inspectBooking && (
              <>
                <div className="relative overflow-hidden border-b bg-gradient-to-br from-teal-50 via-background to-cyan-50 p-5 dark:from-teal-950/40 dark:via-background dark:to-cyan-950/30 sm:p-6">
                  <div className="absolute -right-10 -top-12 size-40 rounded-full bg-teal-500/10 blur-3xl" />

                  <DialogHeader className="relative">
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold text-teal-600">
                      <Activity className="size-4" />
                      HEALORA HEALTH
                    </div>

                    <DialogTitle className="text-xl font-extrabold">
                      {copy.dialogTitle}
                    </DialogTitle>

                    <DialogDescription>
                      {copy.dialogSubtitle}
                    </DialogDescription>
                  </DialogHeader>

                  <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ProfileAvatar
                        name={inspectBooking.patientName}
                        image={inspectBooking.patientImage}
                        size="lg"
                      />

                      <div className="min-w-0">
                        <p className="truncate font-bold">
                          {inspectBooking.patientName}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {inspectBooking.patientEmail}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant="outline"
                      className="rounded-full bg-background px-3 py-1"
                    >
                      #{inspectBooking.id.slice(-8)}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-5 p-5 sm:p-6">

                  {/* Patient */}
                  <section>
                    <SectionLabel>
                      {copy.patientInfo}
                    </SectionLabel>

                    <div className="grid grid-cols-1 gap-4 rounded-2xl border bg-muted/20 p-4 sm:grid-cols-2">
                      <InfoItem
                        label={copy.name}
                        value={inspectBooking.patientName}
                        icon={UserRound}
                      />

                      <InfoItem
                        label={copy.email}
                        value={inspectBooking.patientEmail}
                        icon={Mail}
                      />

                      <InfoItem
                        label={copy.phone}
                        value={inspectBooking.patientPhone || copy.notProvided}
                        icon={Phone}
                      />

                      <InfoItem
                        label={copy.patientId}
                        value={inspectBooking.patientId}
                        icon={FileText}
                      />
                    </div>
                  </section>

                  {/* Appointment */}
                  <section>
                    <SectionLabel>
                      {copy.bookingInfo}
                    </SectionLabel>

                    <div className="grid grid-cols-1 gap-4 rounded-2xl border bg-muted/20 p-4 sm:grid-cols-2">
                      <InfoItem
                        label={copy.doctor}
                        value={inspectBooking.doctorName}
                        icon={Stethoscope}
                      />

                      <InfoItem
                        label={copy.department}
                        value={inspectBooking.department || copy.notProvided}
                        icon={HeartPulse}
                      />

                      <InfoItem
                        label={copy.date}
                        value={formatDate(inspectBooking.date)}
                        icon={CalendarDays}
                      />

                      <InfoItem
                        label={copy.time}
                        value={`${inspectBooking.startTime}-${inspectBooking.endTime}`}
                        icon={Clock3}
                      />

                      <InfoItem
                        label={copy.mode}
                        value={inspectBooking.mode}
                        icon={Video}
                      />

                      <InfoItem
                        label={copy.bookingId}
                        value={inspectBooking.id}
                        icon={Receipt}
                      />
                    </div>
                  </section>

                  {/* Payment */}
                  <section>
                    <SectionLabel>
                      {copy.payment}
                    </SectionLabel>

                    <div className="rounded-2xl border p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950">
                            <CreditCard className="size-5" />
                          </div>

                          <div>
                            <p className="text-xs text-muted-foreground">
                              {copy.payment}
                            </p>
                            <p className="mt-1 text-xl font-extrabold">
                              {inspectBooking.fee}{" "}
                              {inspectBooking.currency.toUpperCase()}
                            </p>
                          </div>
                        </div>

                        <BookingStatusBadge
                          value={inspectBooking.paymentStatus}
                          formatStatus={formatStatus}
                        />
                      </div>

                      <div className="mt-4 border-t pt-4">
                        <InfoItem
                          label={copy.transaction}
                          value={inspectBooking.transactionId || copy.notProvided}
                        />
                      </div>
                    </div>
                  </section>

                  {/* Medical Information */}
                  <section>
                    <SectionLabel>
                      Medical Information
                    </SectionLabel>

                    <div className="space-y-4 rounded-2xl border p-4">
                      <InfoItem
                        label={copy.symptoms}
                        value={inspectBooking.symptoms || copy.notProvided}
                        icon={Activity}
                      />

                      <div className="border-t pt-3">
                        <InfoItem
                          label={copy.history}
                          value={inspectBooking.medicalHistory || copy.notProvided}
                          icon={FileText}
                        />
                      </div>
                    </div>
                  </section>

                  <div className="flex flex-col gap-2 border-t pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      Booking created:{" "}
                      {formatCreatedAt(inspectBooking.createdAt)}
                    </span>

                    <Badge
                      variant="outline"
                      className="w-fit rounded-full"
                    >
                      <CalendarCheck className="mr-1.5 size-3 text-teal-600" />
                      {formatStatus(inspectBooking.bookingStatus)}
                    </Badge>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setInspectBooking(null)}
                    className="w-full rounded-xl"
                  >
                    Close
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
