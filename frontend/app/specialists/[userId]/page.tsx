"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  FileBadge,
  HeartPulse,
  Hospital,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  UserRound,
  Video,
  Wallet,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";
import { authClient } from "@/lib/auth-client";
import { ROLES } from "@/lib/roles";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Doctor {
  userId: string;
  name: string;
  image: string;
  bio?: string;
  department: string;
  specialtyTitle: string;
  licenseNumber: string;
  consultationFee: number;
  clinicAffiliation: string;
  city: string;
  isVerified?: boolean;
  rating?: number;
  ratingCount?: number;
}

interface Slot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  fee: number;
  mode: "Online" | "In-Person";
  status: string;
}

export default function DoctorDetailsPage() {
  const params = useParams();
  const userId = String(params.userId ?? "");
  const { t, lang } = useLanguage();
  const details = t.specialists.details;

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [myRating, setMyRating] = useState<number | null>(null);
  const [ratingBusy, setRatingBusy] = useState(false);
  const [ratingHover, setRatingHover] = useState(0);
  const { data: session } = authClient.useSession();
  const isPatient = session?.user?.role === ROLES.PATIENT;

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    async function fetchData() {
      try {
        const response = await fetch(
          `${API_URL}/api/doctors/${encodeURIComponent(userId)}/details`,
          { signal: controller.signal, cache: "no-store" },
        );
        const data = await response.json();

        if (!response.ok || !data.ok) {
          throw new Error(data.message || details.notFoundTitle);
        }

        setDoctor(data.data.doctor);
        setSlots(Array.isArray(data.data.slots) ? data.data.slots : []);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : details.notFoundDescription,
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchData();
    return () => controller.abort();
  }, [userId, details.notFoundDescription, details.notFoundTitle]);

  useEffect(() => {
    if (!isPatient || !userId) return;
    let active = true;

    void (async () => {
      try {
        const savedResponse = await fetch(
          `${API_URL}/api/patients/saved-specialists`,
          { credentials: "include", cache: "no-store" }
        );
        const savedData = await savedResponse.json();
        if (
          active &&
          savedResponse.ok &&
          savedData.ok &&
          Array.isArray(savedData.data)
        ) {
          setSaved(savedData.data.map(String).includes(userId));
        }

        const ratingResponse = await fetch(
          `${API_URL}/api/patients/ratings?doctorId=${encodeURIComponent(userId)}`,
          { credentials: "include", cache: "no-store" }
        );
        const ratingData = await ratingResponse.json();
        if (active && ratingResponse.ok && ratingData.ok) {
          setMyRating(ratingData.rating ?? null);
        }
      } catch {
        // Keep the page usable if the interaction API is unavailable.
      }
    })();

    return () => {
      active = false;
    };
  }, [isPatient, userId]);

  function requirePatientAction() {
    if (!session?.user) {
      window.location.href = `/login?callbackUrl=${encodeURIComponent(
        `/specialists/${userId}`
      )}`;
      return false;
    }
    if (!isPatient) {
      toast.error("Only patients can save or rate specialists.");
      return false;
    }
    return true;
  }

  async function toggleSave() {
    if (!requirePatientAction()) return;
    const nextSaved = !saved;
    setSaved(nextSaved);
    try {
      const response = await fetch(
        `${API_URL}/api/patients/saved-specialists${
          nextSaved ? "" : `/${encodeURIComponent(userId)}`
        }`,
        {
          method: nextSaved ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: nextSaved ? JSON.stringify({ doctorId: userId }) : undefined,
        }
      );
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.message ?? "Unable to update saved specialists.");
      }
      setSaved(Boolean(data.saved));
      toast.success(
        nextSaved ? "Specialist saved." : "Removed from saved specialists."
      );
    } catch (err) {
      setSaved(saved);
      toast.error(
        err instanceof Error ? err.message : "Unable to save this specialist."
      );
    }
  }

  async function submitRating(value: number) {
    if (!requirePatientAction()) return;
    if (myRating !== null) {
      toast.error("You have already rated this specialist.");
      return;
    }
    if (!Number.isInteger(value) || value < 1 || value > 5) return;

    setRatingBusy(true);
    try {
      const response = await fetch(`${API_URL}/api/patients/ratings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ doctorId: userId, rating: value }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        throw new Error(data.message ?? "Unable to submit your rating.");
      }
      setMyRating(value);
      toast.success("Thank you for your rating!");

      const refresh = await fetch(
        `${API_URL}/api/doctors/${encodeURIComponent(userId)}/details`,
        { cache: "no-store" }
      );
      const refreshData = await refresh.json();
      if (refresh.ok && refreshData.ok) {
        setDoctor((prev) =>
          prev
            ? {
                ...prev,
                rating: refreshData.data.doctor.rating,
                ratingCount: refreshData.data.doctor.ratingCount,
              }
            : prev
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to submit your rating."
      );
    } finally {
      setRatingBusy(false);
    }
  }

  const allSlots = useMemo(
    () =>
      [...slots].sort((a, b) =>
        `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`),
      ),
    [slots],
  );

  const availableSlots = useMemo(
    () => allSlots.filter((slot) => slot.status === "available"),
    [allSlots],
  );

  const selected = availableSlots.find((slot) => slot.id === selectedSlot);
  const fee = selected?.fee ?? doctor?.consultationFee ?? 0;

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f4f8fa]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-9 animate-spin text-teal-600" />
          <p className="text-sm font-medium text-slate-500">
            {details.loading}
          </p>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#f4f8fa] p-5">
        <div className="max-w-sm rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Stethoscope className="mx-auto size-12 text-teal-600" />
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            {details.notFoundTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {error || details.notFoundDescription}
          </p>
          <Link
            href="/specialists"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
          >
            <ArrowLeft size={16} />
            {details.backToSpecialists}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f3f8fa] px-3 py-5 text-slate-900 dark:bg-slate-950 dark:text-white sm:px-5 sm:py-7 lg:px-8 lg:py-9">
      <div className="mx-auto max-w-[1240px]">
        <Link
          href="/specialists"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-teal-300 hover:text-teal-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        >
          <ArrowLeft size={16} />
          {details.allSpecialists}
        </Link>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-6">
          {/* Main profile */}
          <div className="min-w-0 space-y-5">
            {/* Hero */}
            <section className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_16px_50px_-35px_rgba(15,45,60,0.35)] dark:border-slate-800 dark:bg-slate-900">
              <div className="relative isolate min-h-[250px] overflow-hidden bg-[#0d2938] sm:min-h-[285px]">
                <div className="absolute -right-20 -top-32 size-[330px] rounded-full border border-teal-100/10" />
                <div className="absolute right-16 top-10 size-44 rounded-full bg-teal-400/10 blur-3xl" />
                <div className="absolute -bottom-28 left-1/3 size-64 rounded-full bg-cyan-500/10 blur-3xl" />
                <div className="relative grid min-h-[250px] grid-cols-[minmax(0,1fr)_minmax(118px,34%)] items-center gap-2 px-5 py-7 sm:min-h-[285px] sm:grid-cols-[minmax(0,1fr)_minmax(190px,32%)] sm:px-9">
                  <div className="relative z-10 max-w-[470px] py-2">
                    <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-teal-300 sm:text-xs">
                      <Sparkles size={15} />
                      {details.specialist}
                    </p>
                    <h1 className="mt-4 text-[clamp(1.65rem,4vw,3rem)] font-black leading-[1.08] tracking-tight text-white">
                      {details.betterCare},
                      <br />
                      {details.betterLiving}.
                    </h1>
                    <p className="mt-3 max-w-[330px] text-xs leading-5 text-slate-300 sm:text-sm sm:leading-6">
                      {details.heroDescription}
                    </p>
                    {doctor.isVerified && (
                      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-teal-300/20 bg-teal-300/10 px-3 py-1.5 text-[11px] font-bold text-teal-200">
                        <BadgeCheck size={14} />
                        {details.verifiedSpecialist}
                      </span>
                    )}
                  </div>

                  {/* Doctor image: positioned in the upper-right hero area */}
                  <div className="relative z-10 ml-auto h-[190px] w-full max-w-[205px] self-end sm:h-[235px] sm:max-w-[225px]">
                    <div className="absolute inset-x-2 bottom-0 h-3/4 rounded-t-[100px] bg-gradient-to-b from-teal-300/20 to-cyan-500/5 blur-xl" />
                    <div className="absolute inset-x-1 bottom-0 h-[94%] overflow-hidden rounded-t-[100px] rounded-b-[22px] border border-white/20 bg-white/10 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.7)]">
                      {doctor.image ? (
                        <Image
                          src={doctor.image}
                          alt={doctor.name}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 150px, 225px"
                          className="object-cover object-top"
                        />
                      ) : (
                        <div className="grid h-full place-items-center text-5xl font-black text-white">
                          {doctor.name.slice(0, 1)}
                        </div>
                      )}
                    </div>
                    <div className="absolute -bottom-2 right-0 grid size-10 place-items-center rounded-2xl border border-white/20 bg-teal-400 text-[#0d2938] shadow-lg sm:size-12">
                      <Stethoscope size={21} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-7 lg:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-teal-50 px-3 py-1.5 text-[11px] font-bold text-teal-800 dark:bg-teal-500/10 dark:text-teal-300">
                    {doctor.department}
                  </span>
                  {doctor.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                      <BadgeCheck size={13} />
                      {details.verified}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => void toggleSave()}
                    disabled={
                      session?.user !== undefined && !isPatient
                    }
                    title={
                      session?.user && !isPatient
                        ? "Only patients can save specialists"
                        : undefined
                    }
                    className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Bookmark
                      size={14}
                      className={saved ? "fill-teal-600 text-teal-600" : ""}
                    />
                    {saved ? "Saved" : "Save"}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                      {t.specialists.doctorPrefix}{" "}
                      {doctor.name.replace(/^Dr\.?\s*/i, "")}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                      {doctor.specialtyTitle}
                    </p>
                  </div>
                  <div
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-700 shadow-sm dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                    title={`${doctor.ratingCount ?? 0} rating(s)`}
                  >
                    <Star
                      size={18}
                      className="fill-amber-400 text-amber-400"
                    />
                    <span className="text-sm font-black">
                      {(doctor.rating ?? 0).toFixed(1)}
                    </span>
                    <span className="text-[11px] font-bold text-amber-700/70 dark:text-amber-300/70">
                      ({doctor.ratingCount ?? 0})
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <Info
                    icon={<Building2 />}
                    label={details.medicalInstitution}
                    value={doctor.clinicAffiliation}
                  />
                  <Info
                    icon={<MapPin />}
                    label={details.practiceLocation}
                    value={doctor.city}
                  />
                  <Info
                    icon={<FileBadge />}
                    label={details.medicalLicense}
                    value={doctor.licenseNumber}
                  />
                  <Info
                    icon={<Stethoscope />}
                    label={details.specialization}
                    value={doctor.specialtyTitle}
                  />
                </div>
              </div>
            </section>

            {/* About */}
            <section className="rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <Heading
                icon={<UserRound />}
                subtitle={details.aboutSubtitle}
                title={details.aboutTitle}
              />
              <p className="mt-5 rounded-r-2xl border-l-[3px] border-teal-500 bg-[#f6fafb] px-4 py-4 text-sm leading-7 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300 sm:px-5">
                {doctor.bio || details.noBiography}
              </p>
            </section>

            {/* Credentials */}
            <section className="rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <Heading
                icon={<ShieldCheck />}
                subtitle={details.credentialsSubtitle}
                title={details.credentialsTitle}
              />
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <Info
                  icon={<FileBadge />}
                  label={details.registrationNumber}
                  value={doctor.licenseNumber}
                />
                <Info
                  icon={<BadgeCheck />}
                  label={details.verificationStatus}
                  value={doctor.isVerified ? details.verified : details.pending}
                />
              </div>
            </section>

            {/* Reviews */}
            <section className="rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
              <Heading
                icon={<HeartPulse />}
                subtitle={details.reviewsSubtitle}
                title={details.reviewsTitle}
              />
              <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-800/40">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-sm font-black text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                    <Star size={16} className="fill-amber-400 text-amber-400" />
                    {(doctor.rating ?? 0).toFixed(1)}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      Patient ratings
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {doctor.ratingCount ?? 0} rating(s)
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-700">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {myRating !== null
                      ? `You rated ${myRating}/5`
                      : "Rate this specialist"}
                  </p>
                  <div className="mt-2 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((value) => {
                      const highlighted =
                        (ratingHover || (myRating ?? 0)) >= value;
                      const disabled =
                        !isPatient || myRating !== null || ratingBusy;
                      return (
                        <button
                          key={value}
                          type="button"
                          disabled={disabled}
                          onMouseEnter={() => setRatingHover(value)}
                          onMouseLeave={() => setRatingHover(0)}
                          onClick={() => void submitRating(value)}
                          aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
                          className={cn(
                            "grid size-9 place-items-center rounded-lg transition disabled:cursor-not-allowed",
                            disabled
                              ? "opacity-60"
                              : "hover:bg-amber-50 dark:hover:bg-amber-500/10"
                          )}
                        >
                          <Star
                            size={22}
                            className={
                              highlighted
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300 dark:text-slate-600"
                            }
                          />
                        </button>
                      );
                    })}
                  </div>
                  {!isPatient && (
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      Only patients can rate specialists.
                    </p>
                  )}
                  {myRating !== null && (
                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      One rating per patient — thank you for your feedback.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Booking panel */}
          <aside className="min-w-0 xl:sticky xl:top-6">
            <section className="overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-[0_18px_55px_-35px_rgba(15,45,60,0.45)] dark:border-slate-800 dark:bg-slate-900">
              <div className="relative overflow-hidden bg-[#0d2938] px-5 py-5 sm:px-6">
                <div className="absolute -right-16 -top-20 size-52 rounded-full border border-white/10" />
                <div className="absolute -bottom-16 right-16 size-36 rounded-full bg-teal-400/10 blur-3xl" />
                <div className="relative">
                  <p className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.2em] text-teal-300 sm:text-xs">
                    <CalendarDays size={15} />
                    {details.appointment}
                  </p>
                  <h2 className="mt-2 text-xl font-black text-white sm:text-2xl">
                    {details.bookVisit}
                  </h2>
                  <p className="mt-1.5 text-xs leading-5 text-slate-300">
                    {details.appointmentDescription}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <div>
                      <p className="text-[11px] font-medium text-slate-400">
                        {details.consultationFee}
                      </p>
                      <h3 className="mt-0.5 text-2xl font-black text-white sm:text-3xl">
                        ৳{fee.toLocaleString(lang === "bn" ? "bn-BD" : "en-IN")}
                      </h3>
                    </div>
                    <div className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/10 text-teal-300">
                      <Wallet size={21} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {details.availableAppointments}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {details.selectSlot}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-teal-50 px-3 py-1.5 text-[11px] font-extrabold text-teal-800 dark:bg-teal-500/10 dark:text-teal-300">
                    {availableSlots.length} {details.slots}
                  </span>
                </div>

                {/* Fixed-height scroll area: adding slots won't enlarge the card */}
                <div className="mt-4 max-h-[290px] space-y-2.5 overflow-y-auto overscroll-contain pr-1 [scrollbar-color:#99c9c3_transparent] [scrollbar-width:thin]">
                  {allSlots.length ? (
                    allSlots.map((slot) => {
                      const bookable = slot.status === "available";
                      const active = bookable && selectedSlot === slot.id;

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={!bookable}
                          onClick={() => {
                            if (bookable) setSelectedSlot(slot.id);
                          }}
                          aria-pressed={active}
                          className={cn(
                            "w-full rounded-2xl border p-3.5 text-left outline-none transition duration-200 focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900",
                            !bookable
                              ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60 dark:border-slate-800 dark:bg-slate-900/70"
                              : active
                                ? "border-teal-500 bg-teal-50/90 shadow-sm ring-1 ring-teal-500/20 dark:bg-teal-500/10"
                                : "border-slate-200 bg-white hover:border-teal-300 hover:bg-teal-50/40 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800",
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                                <CalendarDays
                                  size={14}
                                  className="shrink-0 text-teal-600"
                                />
                                <span>
                                  {new Date(
                                    `${slot.date}T00:00:00`,
                                  ).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", {
                                    weekday: "short",
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })}
                                </span>
                              </p>
                              <p className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                <Clock3 size={14} className="shrink-0" />
                                {slot.startTime} – {slot.endTime}
                              </p>
                            </div>

                            <span
                              className={cn(
                                "grid size-5 shrink-0 place-items-center rounded-full border transition",
                                !bookable
                                  ? "border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                                  : active
                                    ? "border-teal-600 bg-teal-600 text-white"
                                    : "border-slate-300 dark:border-slate-600",
                              )}
                            >
                              {active && <Check size={12} />}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold",
                                !bookable || slot.mode !== "Online"
                                  ? "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300"
                                  : "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
                              )}
                            >
                              {!bookable || slot.mode !== "Online" ? (
                                <Hospital size={12} />
                              ) : (
                                <Video size={12} />
                              )}
                              {!bookable || slot.mode !== "Online"
                                ? details.inPerson
                                : details.online}
                            </span>
                            {!bookable && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-2 py-1 text-[10px] font-extrabold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                {slot.status === "booked" ? details.booked : details.reserved}
                              </span>
                            )}
                            <span className="text-xs font-black text-teal-700 dark:text-teal-400">
                              ৳{slot.fee.toLocaleString(lang === "bn" ? "bn-BD" : "en-IN")}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center dark:border-slate-700">
                      <CalendarDays className="mx-auto text-slate-400" />
                      <p className="mt-3 text-sm font-semibold text-slate-500">
                        {details.noAppointments}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-4 rounded-2xl bg-[#f5f9fa] p-4 dark:bg-slate-800/80">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {details.selectedAppointment}
                    </span>
                    <span className="font-bold text-teal-700 dark:text-teal-400">
                      {selected ? details.selected : details.notSelected}
                    </span>
                  </div>
                  {selected && (
                    <p className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {new Date(`${selected.date}T00:00:00`).toLocaleDateString(
                        lang === "bn" ? "bn-BD" : "en-US",
                        {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        },
                      )}{" "}
                      · {selected.startTime}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {details.totalFee}
                    </span>
                    <span className="text-lg font-black text-teal-700 dark:text-teal-400">
                      ৳{fee.toLocaleString(lang === "bn" ? "bn-BD" : "en-IN")}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    if (!selected || bookingLoading) return

                    if (!session?.user) {
                      window.location.href = `/login?callbackUrl=${encodeURIComponent(
                        `/specialists/${doctor.userId}`,
                      )}`
                      return
                    }

                    if (session.user.role !== ROLES.PATIENT) {
                      toast.error("Only patients can book appointments.")
                      return
                    }

                    setBookingLoading(true)
                    try {
                      const response = await fetch(
                        `${API_URL}/api/payments/checkout-session`,
                        {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          credentials: "include",
                          body: JSON.stringify({
                            doctorId: doctor.userId,
                            slotId: selected.id,
                          }),
                        },
                      )
                      const data = await response.json()
                      if (!response.ok || !data.url) {
                        toast.error(data.message || "Unable to start payment.")
                        return
                      }
                      window.location.assign(data.url)
                    } catch {
                      toast.error("Unable to start payment.")
                    } finally {
                      setBookingLoading(false)
                    }
                  }}
                  aria-disabled={!selected}
                  className={cn(
                    "mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition",
                    selected
                      ? "bg-teal-700 text-white shadow-lg shadow-teal-700/15 hover:-translate-y-0.5 hover:bg-teal-800"
                      : "pointer-events-none bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500",
                  )}
                >
                  <HeartPulse size={17} />
                  {bookingLoading ? "Opening Stripe..." : details.continueBooking}
                  {selected && <ArrowUpRight size={17} />}
                </button>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-[10px] font-medium text-slate-400">
                  <ShieldCheck size={13} />
                  {details.secureBooking}
                </p>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Info({
  icon,
  label,
  value,
  fallback = "—",
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
  fallback?: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-slate-100 bg-[#f8fafb] p-3.5 dark:border-slate-800 dark:bg-slate-800/60 sm:p-4">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-100 bg-white text-teal-700 shadow-sm dark:border-slate-700 dark:bg-slate-700 dark:text-teal-300">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-bold text-slate-800 dark:text-white">
          {value || fallback}
        </p>
      </div>
    </div>
  );
}

function Heading({
  icon,
  subtitle,
  title,
}: {
  icon: React.ReactNode;
  subtitle: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3.5">
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[9px] font-black tracking-[0.18em] text-teal-700 dark:text-teal-400">
          {subtitle}
        </p>
        <h2 className="mt-1 text-lg font-black text-slate-900 dark:text-white sm:text-xl">
          {title}
        </h2>
      </div>
    </div>
  );
}
