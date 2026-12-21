"use client"

import * as React from "react"
import {
  CalendarDays,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  Stethoscope,
  Users,
  WalletCards,
} from "lucide-react"

import { useLanguage } from "@/components/language-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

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
  summary?: {
    total: number
    paid: number
    unpaid: number
    cancelled: number
  }
  message?: string
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

export default function AdminBookingsPage() {
  const { lang } = useLanguage()
  const { data: session, isPending } = authClient.useSession()
  const [bookings, setBookings] = React.useState<AdminBooking[]>([])
  const [summary, setSummary] = React.useState({
    total: 0,
    paid: 0,
    unpaid: 0,
    cancelled: 0,
  })
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState<BookingStatus>("all")
  const [inspectBooking, setInspectBooking] =
    React.useState<AdminBooking | null>(null)

  const isAdmin = session?.user?.role === ROLES.ADMIN
  const copy =
    lang === "bn"
      ? {
          title: "সকল বুকিং",
          subtitle: "সকল বুকিং ইতিহাস, পেশেন্ট ও পেমেন্ট তথ্য দেখুন।",
          refresh: "রিফ্রেশ",
          search: "পেশেন্ট, ডাক্তার, ট্রানজেকশন বা বুকিং আইডি...",
          total: "মোট বুকিং",
          paid: "পেইড",
          unpaid: "আনপেইড",
          cancelled: "বাতিল",
          patient: "পেশেন্ট",
          doctor: "ডাক্তার",
          appointment: "অ্যাপয়েন্টমেন্ট",
          payment: "পেমেন্ট",
          actions: "অ্যাকশন",
          inspect: "তথ্য দেখুন",
          loading: "বুকিং লোড হচ্ছে...",
          empty: "কোনো বুকিং পাওয়া যায়নি",
          dialogTitle: "বুকিং তথ্য",
          dialogSubtitle: "পেশেন্ট, ডাক্তার এবং বুকিং বিস্তারিত।",
          patientInfo: "পেশেন্টের তথ্য",
          bookingInfo: "বুকিং তথ্য",
          name: "নাম",
          email: "ইমেইল",
          phone: "ফোন",
          patientId: "পেশেন্ট আইডি",
          bookingId: "বুকিং আইডি",
          date: "তারিখ",
          time: "সময়",
          mode: "মোড",
          department: "ডিপার্টমেন্ট",
          transaction: "ট্রানজেকশন",
          symptoms: "লক্ষণ",
          history: "মেডিকেল ইতিহাস",
          notProvided: "দেওয়া হয়নি",
        }
      : {
          title: "All Booking",
          subtitle: "View booking history and patient, doctor, and payment details.",
          refresh: "Refresh",
          search: "Patient, doctor, transaction or booking ID...",
          total: "Total Bookings",
          paid: "Paid",
          unpaid: "Unpaid",
          cancelled: "Cancelled",
          patient: "Patient",
          doctor: "Doctor",
          appointment: "Appointment",
          payment: "Payment",
          actions: "Actions",
          inspect: "Inspect",
          loading: "Loading bookings...",
          empty: "No bookings found",
          dialogTitle: "Booking Information",
          dialogSubtitle: "Patient, doctor, and booking details.",
          patientInfo: "Patient Information",
          bookingInfo: "Booking Information",
          name: "Name",
          email: "Email",
          phone: "Phone",
          patientId: "Patient ID",
          bookingId: "Booking ID",
          date: "Date",
          time: "Time",
          mode: "Mode",
          department: "Department",
          transaction: "Transaction",
          symptoms: "Symptoms",
          history: "Medical History",
          notProvided: "Not provided",
        }

  const loadBookings = React.useCallback(
    async (signal?: AbortSignal) => {
      if (!isAdmin) return
      setLoading(true)
      setError("")
      try {
        const params = new URLSearchParams()
        if (status !== "all") params.set("status", status)
        if (search.trim()) params.set("search", search.trim())
        const response = await fetch(
          `${API_URL}/api/admin/bookings?${params.toString()}`,
          { credentials: "include", cache: "no-store", signal }
        )
        const json = (await response.json()) as AdminBookingResponse
        if (!response.ok || !json.ok) {
          throw new Error(json.message || copy.empty)
        }
        setBookings(json.data ?? [])
        setSummary(json.summary ?? { total: 0, paid: 0, unpaid: 0, cancelled: 0 })
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return
        setError(err instanceof Error ? err.message : copy.empty)
      } finally {
        setLoading(false)
      }
    },
    [copy.empty, isAdmin, search, status]
  )

  React.useEffect(() => {
    if (isPending || !isAdmin) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      void loadBookings(controller.signal)
    }, 250)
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
      : date.toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
  }

  function formatCreatedAt(value: string | null) {
    if (!value) return copy.notProvided
    const date = new Date(value)
    return Number.isNaN(date.getTime())
      ? copy.notProvided
      : date.toLocaleString(lang === "bn" ? "bn-BD" : "en-US")
  }

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-teal-600" />
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Card className="border-rose-200 dark:border-rose-900">
          <CardHeader className="text-center">
            <ShieldAlert className="mx-auto size-10 text-rose-600" />
            <CardTitle>Admin Access Required</CardTitle>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const statusTabs: { id: BookingStatus; label: string }[] = [
    { id: "all", label: lang === "bn" ? "সকল" : "All" },
    { id: "paid", label: copy.paid },
    { id: "unpaid", label: copy.unpaid },
    { id: "cancelled", label: copy.cancelled },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{copy.subtitle}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadBookings()}
          disabled={loading}
          className="shrink-0 rounded-xl"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
          {copy.refresh}
        </Button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          [copy.total, summary.total, Users],
          [copy.paid, summary.paid, WalletCards],
          [copy.unpaid, summary.unpaid, CalendarDays],
          [copy.cancelled, summary.cancelled, Stethoscope],
        ].map(([label, value, Icon]) => (
          <Card key={String(label)} className="rounded-xl">
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs text-muted-foreground">{String(label)}</p>
                <p className="mt-1 text-2xl font-bold">{Number(value)}</p>
              </div>
              {React.createElement(Icon as React.ElementType, {
                className: "size-5 text-teal-600",
              })}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mb-6 rounded-2xl">
        <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {statusTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatus(tab.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold",
                  status === tab.id
                    ? "border-teal-600 bg-teal-600 text-white"
                    : "border-border text-muted-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={copy.search}
              className="rounded-xl pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <Card className="rounded-2xl">
          <CardContent className="flex min-h-56 items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-teal-600" />
            {copy.loading}
          </CardContent>
        </Card>
      ) : error ? (
        <Card className="border-rose-200">
          <CardContent className="p-8 text-center text-sm text-rose-700">{error}</CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="p-12 text-center text-sm text-muted-foreground">
            {copy.empty}
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden rounded-2xl">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{copy.patient}</TableHead>
                <TableHead>{copy.doctor}</TableHead>
                <TableHead>{copy.appointment}</TableHead>
                <TableHead>{copy.payment}</TableHead>
                <TableHead className="text-right">{copy.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-teal-100 text-xs font-bold text-teal-700">
                        {booking.patientImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={booking.patientImage}
                            alt={booking.patientName}
                            className="size-full object-cover"
                          />
                        ) : (
                          getInitials(booking.patientName) || "P"
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{booking.patientName}</p>
                        <p className="truncate text-xs text-muted-foreground">{booking.patientEmail}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{booking.doctorName || copy.notProvided}</p>
                    <p className="text-xs text-muted-foreground">{booking.department}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">{formatDate(booking.date)}</p>
                    <p className="text-xs text-muted-foreground">
                      {booking.startTime}-{booking.endTime} · {booking.mode}
                    </p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="outline">{booking.paymentStatus}</Badge>
                      <Badge variant="outline">{booking.bookingStatus}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {booking.fee} {booking.currency.toUpperCase()}
                    </p>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setInspectBooking(booking)}
                      className="rounded-lg"
                    >
                      <Eye className="size-3.5" />
                      {copy.inspect}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog
        open={Boolean(inspectBooking)}
        onOpenChange={(open) => !open && setInspectBooking(null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {inspectBooking && (
            <>
              <DialogHeader>
                <DialogTitle>{copy.dialogTitle}</DialogTitle>
                <DialogDescription>{copy.dialogSubtitle}</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border p-4">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-teal-100 text-sm font-bold text-teal-700">
                      {inspectBooking.patientImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={inspectBooking.patientImage}
                          alt={inspectBooking.patientName}
                          className="size-full object-cover"
                        />
                      ) : (
                        getInitials(inspectBooking.patientName) || "P"
                      )}
                    </div>
                    <p className="font-semibold">{copy.patientInfo}</p>
                  </div>
                  {[
                    [copy.name, inspectBooking.patientName],
                    [copy.email, inspectBooking.patientEmail],
                    [copy.phone, inspectBooking.patientPhone || copy.notProvided],
                    [copy.patientId, inspectBooking.patientId],
                  ].map(([label, value]) => (
                    <div key={label} className="mt-2">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="break-all text-sm font-medium">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border p-4">
                  <p className="mb-3 font-semibold">{copy.bookingInfo}</p>
                  {[
                    [copy.bookingId, inspectBooking.id],
                    [copy.doctor, inspectBooking.doctorName],
                    [copy.department, inspectBooking.department || copy.notProvided],
                    [copy.date, formatDate(inspectBooking.date)],
                    [copy.time, `${inspectBooking.startTime}-${inspectBooking.endTime}`],
                    [copy.mode, inspectBooking.mode],
                    [copy.payment, `${inspectBooking.paymentStatus} · ${inspectBooking.fee} ${inspectBooking.currency.toUpperCase()}`],
                    [copy.transaction, inspectBooking.transactionId || copy.notProvided],
                    [copy.symptoms, inspectBooking.symptoms || copy.notProvided],
                    [copy.history, inspectBooking.medicalHistory || copy.notProvided],
                  ].map(([label, value]) => (
                    <div key={label} className="mt-2">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="break-all text-sm font-medium">{value}</p>
                    </div>
                  ))}
                  <p className="mt-3 text-xs text-muted-foreground">
                    {formatCreatedAt(inspectBooking.createdAt)}
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
