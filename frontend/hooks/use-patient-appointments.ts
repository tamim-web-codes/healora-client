"use client"

import * as React from "react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled"

export type PatientAppointment = {
  id: string
  doctorId: string
  doctorName: string
  specialty: string
  clinicAffiliation: string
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
  createdAt: string | null
  status: AppointmentStatus
}

type ApiAppointment = Omit<PatientAppointment, "status">

function toAppointment(raw: ApiAppointment): PatientAppointment {
  let status: AppointmentStatus = "Pending"
  if (raw.bookingStatus === "completed") status = "Completed"
  else if (raw.bookingStatus === "cancelled") status = "Cancelled"
  else if (raw.bookingStatus === "confirmed") status = "Confirmed"

  return { ...raw, status }
}

export function usePatientAppointments() {
  const [appointments, setAppointments] = React.useState<PatientAppointment[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState("")

  const refresh = React.useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/appointments`, {
        credentials: "include",
        cache: "no-store",
      })
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean
        data?: ApiAppointment[]
        message?: string
      }
      if (!response.ok || !data.ok) {
        throw new Error(data.message ?? "Unable to load appointments.")
      }
      setAppointments((data.data ?? []).map(toAppointment))
      setError("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load appointments.")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void refresh()
  }, [refresh])

  const cancelAppointment = React.useCallback(
    async (id: string) => {
      const response = await fetch(
        `${API_URL}/api/appointments/${encodeURIComponent(id)}/cancel`,
        { method: "POST", credentials: "include" }
      )
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean
        message?: string
      }
      if (!response.ok || !data.ok) {
        throw new Error(data.message ?? "Unable to cancel appointment.")
      }
      await refresh()
      return data.message ?? "Appointment cancelled successfully."
    },
    [refresh]
  )

  return { appointments, loading, error, refresh, cancelAppointment }
}
