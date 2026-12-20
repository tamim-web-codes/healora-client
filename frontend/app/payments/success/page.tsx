
"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CircleX,
  Clock,
  Copy,
  LoaderCircle,
  RefreshCw,
  TriangleAlert,
  ShieldCheck,
  Sparkles,
  CalendarCheck,
  CreditCard,
} from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

type VerifyResult = {
  ok?: boolean
  sessionId?: string
  bookingId?: string | null
  paymentStatus?: string
  bookingStatus?: string
  transactionId?: string | null
  amount?: number
  currency?: string
  message?: string
}

type VerifyState =
  | { status: "loading" }
  | { status: "verifying" }
  | { status: "success"; data: VerifyResult }
  | { status: "pending"; data: VerifyResult }
  | { status: "error"; message: string }

const confetti = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  delay: `${(i % 14) * 0.13}s`,
  duration: `${2.8 + (i % 5) * 0.5}s`,
  rotation: `${i * 47}deg`,
}))

function formatAmount(amount?: number, currency?: string) {
  if (amount === undefined || !Number.isFinite(amount)) return "—"

  return `${(currency ?? "bdt").toUpperCase()} ${amount.toFixed(2)}`
}

export default function PaymentSuccessPage() {
  const [state, setState] = React.useState<VerifyState>({
    status: "loading",
  })

  const [copied, setCopied] = React.useState(false)
  const sessionIdRef = React.useRef<string | null>(null)

  const verify = React.useCallback(async (sessionId: string) => {
    setState({ status: "verifying" })
    setCopied(false)

    try {
      const response = await fetch(
        `${API_URL}/api/payments/verify-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ sessionId }),
        }
      )

      const data = (await response.json().catch(() => ({}))) as VerifyResult

      if (!response.ok || !data.ok) {
        setState({
          status: "error",
          message:
            data.message ?? "Payment verification failed. Please try again.",
        })
        return
      }

      if (
        data.paymentStatus !== "paid" ||
        data.bookingStatus !== "confirmed"
      ) {
        setState({ status: "pending", data })
        return
      }

      setState({ status: "success", data })
    } catch {
      setState({
        status: "error",
        message:
          "Could not reach the payment server. Check your connection and try again.",
      })
    }
  }, [])

  React.useEffect(() => {
    const sessionId = new URLSearchParams(
      window.location.search
    ).get("session_id")

    if (!sessionId) {
      setState({
        status: "error",
        message:
          "Missing payment session. Please use your payment confirmation link.",
      })
      return
    }

    sessionIdRef.current = sessionId
    void verify(sessionId)
  }, [verify])

  async function copyTransactionId(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const isLoading =
    state.status === "loading" || state.status === "verifying"

  const isSuccess = state.status === "success"
  const isPending = state.status === "pending"
  const isError = state.status === "error"

  const data = isSuccess || isPending ? state.data : null
  const transactionId = data?.transactionId ?? null

  return (
    <main className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-[#f4f8fb] px-4 py-12 dark:bg-[#080f1c]">

      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-32 -top-32 size-96 rounded-full bg-teal-300/20 blur-[100px]" />
        <div className="absolute -bottom-40 -right-32 size-[450px] rounded-full bg-cyan-300/20 blur-[110px]" />
        <div className="absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-300/10 blur-[100px]" />
      </div>

      {/* Celebration confetti */}
      {isSuccess && (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {confetti.map((piece) => (
            <span
              key={piece.id}
              className={`confetti-piece confetti-${piece.id % 5}`}
              style={{
                left: piece.left,
                animationDelay: piece.delay,
                animationDuration: piece.duration,
                transform: `rotate(${piece.rotation})`,
              }}
            />
          ))}
        </div>
      )}

      <section className="relative w-full max-w-[490px]">

        {/* Main Card */}
        <div className="relative overflow-hidden rounded-[32px] border border-white/80 bg-white/90 p-6 shadow-[0_25px_80px_-25px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90 sm:p-9">

          {/* Top accent */}
          <div
            className={`absolute inset-x-0 top-0 h-1.5 ${
              isSuccess
                ? "bg-gradient-to-r from-teal-400 via-emerald-500 to-cyan-400"
                : isError
                  ? "bg-gradient-to-r from-rose-400 to-red-500"
                  : "bg-gradient-to-r from-blue-400 to-cyan-500"
            }`}
          />

          {/* Brand */}
          <div className="mb-8 flex items-center justify-center gap-2">
            <div className="grid size-9 place-items-center rounded-xl bg-teal-700 text-white shadow-lg shadow-teal-700/20">
              <ShieldCheck className="size-5" />
            </div>
            <span className="text-sm font-black tracking-tight text-slate-800 dark:text-white">
              Healora Health
            </span>
          </div>

          {/* Status Icon */}
          <div className="relative mx-auto mb-6 grid size-24 place-items-center">

            {isSuccess && (
              <div className="absolute inset-0 animate-ping rounded-full bg-teal-400/10 [animation-duration:2s]" />
            )}

            <div
              className={`relative grid size-20 place-items-center rounded-full ring-8 ${
                isSuccess
                  ? "bg-gradient-to-br from-teal-400 to-emerald-600 text-white ring-teal-100 dark:ring-teal-500/10"
                  : isError
                    ? "bg-gradient-to-br from-rose-400 to-red-600 text-white ring-rose-100 dark:ring-rose-500/10"
                    : "bg-gradient-to-br from-slate-400 to-slate-600 text-white ring-slate-100 dark:ring-slate-800"
              }`}
            >
              {isLoading ? (
                <LoaderCircle className="size-9 animate-spin" />
              ) : isSuccess ? (
                <BadgeCheck className="size-10 animate-[pop_0.5s_ease-out]" />
              ) : isError ? (
                <CircleX className="size-9" />
              ) : (
                <Clock className="size-9" />
              )}
            </div>
          </div>

          {/* Heading */}
          <div className="text-center">
            {isSuccess && (
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:border-teal-500/20 dark:bg-teal-500/10 dark:text-teal-300">
                <Sparkles className="size-3.5" />
                Payment Verified
              </div>
            )}

            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {isSuccess
                ? "Payment Successful!"
                : isPending
                  ? "Payment Received"
                  : isError
                    ? "Verification Needed"
                    : "Verifying Payment..."}
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
              {isSuccess
                ? "Congratulations! Your payment is verified and your appointment is confirmed."
                : isPending
                  ? "Your payment is being processed. Please check again in a moment."
                  : isError
                    ? state.message
                    : "Please wait while we securely verify your payment with Stripe."}
            </p>
          </div>

          {/* Payment Details */}
          {data && (
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-950/60">

              {/* Amount */}
              <div className="border-b border-slate-200 p-5 text-center dark:border-slate-800">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-400">
                  Total Amount Paid
                </p>

                <p className="mt-2 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                  {formatAmount(data.amount, data.currency)}
                </p>

                <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-400">
                  <Check className="size-3.5" />
                  {isSuccess ? "Payment completed" : "Payment processing"}
                </div>
              </div>

              {/* Transaction */}
              <div className="space-y-4 p-5">

                <div>
                  <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Transaction ID
                  </p>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
                    <code className="min-w-0 truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                      {transactionId ?? "Pending"}
                    </code>

                    {transactionId && (
                      <button
                        type="button"
                        onClick={() => void copyTransactionId(transactionId)}
                        className="grid size-8 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-teal-50 hover:text-teal-700 dark:hover:bg-teal-500/10"
                        aria-label="Copy transaction ID"
                      >
                        {copied ? (
                          <Check className="size-4 text-teal-600" />
                        ) : (
                          <Copy className="size-4" />
                        )}
                      </button>
                    )}
                  </div>

                  {copied && (
                    <p className="mt-1.5 text-xs font-semibold text-teal-600">
                      Copied successfully!
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                    <CalendarCheck className="mb-2 size-4 text-teal-600" />
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Booking Reference
                    </p>
                    <p className="mt-1 truncate text-xs font-bold text-slate-800 dark:text-white">
                      {data.bookingId ?? "—"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                    <CreditCard className="mb-2 size-4 text-teal-600" />
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Payment Status
                    </p>
                    <p className="mt-1 text-xs font-bold capitalize text-slate-800 dark:text-white">
                      {data.paymentStatus ?? "Unpaid"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <span className="text-xs font-medium text-slate-500">
                    Appointment Status
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      data.bookingStatus === "confirmed"
                        ? "bg-teal-100 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                    }`}
                  >
                    {data.bookingStatus ?? "Pending"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Error Warning */}
          {isError && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-left dark:border-rose-500/20 dark:bg-rose-500/10">
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <p className="text-xs leading-5 text-rose-700 dark:text-rose-300">
                Do not pay twice. If you were charged, contact support with your payment reference.
              </p>
            </div>
          )}

          {/* Retry */}
          {(isError || isPending) && sessionIdRef.current && (
            <button
              type="button"
              onClick={() => void verify(sessionIdRef.current!)}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className="size-4" />
              Check Payment Again
            </button>
          )}

          {/* Main CTA */}
          <Link
            href="/dashboard/patient/appointments"
            className="group mt-7 flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-700 to-emerald-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-teal-700/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-teal-700/25"
          >
            View My Appointments
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-400">
            <ShieldCheck className="size-3.5" />
            Secure payment powered by Stripe
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Thank you for choosing Healora Health.
        </p>
      </section>

      {/* Animation styles */}
      <style jsx global>{`
        @keyframes confetti-fall {
          0% {
            transform: translate3d(0, -15vh, 0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translate3d(35px, 110vh, 0) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes pop {
          0% {
            transform: scale(0.4);
            opacity: 0;
          }
          70% {
            transform: scale(1.15);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        .confetti-piece {
          position: absolute;
          top: -20px;
          width: 8px;
          height: 13px;
          border-radius: 2px;
          animation-name: confetti-fall;
          animation-timing-function: linear;
          animation-fill-mode: both;
        }

        .confetti-0 {
          background: #14b8a6;
        }

        .confetti-1 {
          background: #f59e0b;
          border-radius: 50%;
        }

        .confetti-2 {
          background: #3b82f6;
        }

        .confetti-3 {
          background: #ec4899;
          width: 6px;
          height: 10px;
        }

        .confetti-4 {
          background: #a78bfa;
          border-radius: 50%;
        }

        @media (prefers-reduced-motion: reduce) {
          .confetti-piece {
            animation: none;
            display: none;
          }
        }
      `}</style>
    </main>
  )
}
