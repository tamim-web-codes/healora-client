import Link from "next/link"
import { BadgeCheck } from "lucide-react"

export default function PaymentSuccessPage() {
  return (
    <main className="grid min-h-[calc(100vh-4rem)] place-items-center bg-[#f3f8fa] px-4 py-12 dark:bg-slate-950">
      <section className="w-full max-w-md rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-teal-100 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
          <BadgeCheck className="size-8" />
        </div>
        <h1 className="mt-5 text-2xl font-black text-slate-900 dark:text-white">
          Payment Successful
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Your appointment will be confirmed after Stripe payment verification.
        </p>
        <Link
          href="/dashboard/patient/appointments"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-teal-700 px-5 py-3 text-sm font-extrabold text-white"
        >
          View Appointments
        </Link>
      </section>
    </main>
  )
}
