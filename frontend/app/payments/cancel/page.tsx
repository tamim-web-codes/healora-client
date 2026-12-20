"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, CircleX } from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export default function PaymentCancelPage() {
  React.useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get("session_id")
    if (!sessionId) return

    void fetch(`${API_URL}/api/payments/cancel-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ sessionId }),
    }).catch(() => undefined)
  }, [])

  return (
    <main className="grid min-h-[calc(100vh-4rem)] place-items-center bg-[#f3f8fa] px-4 py-12 dark:bg-slate-950">
      <section className="w-full max-w-md rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <CircleX className="size-8" />
        </div>
        <h1 className="mt-5 text-2xl font-black text-slate-900 dark:text-white">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          No payment was completed. You can select another available slot.
        </p>
        <Link
          href="/specialists"
          className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-extrabold text-slate-700 dark:border-slate-700 dark:text-slate-200"
        >
          <ArrowLeft size={17} />
          Back to Specialists
        </Link>
      </section>
    </main>
  )
}
