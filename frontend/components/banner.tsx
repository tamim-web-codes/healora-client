
"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Search, ArrowRight, HeartPulse, ChevronDown, MapPin } from "lucide-react"
import { useRouter } from "next/navigation"
import * as React from "react"

import { useLanguage } from "@/components/language-provider"
import { LiveEcosystemCard } from "@/components/live-ecosystem-card"

const popularDepartments = [
  "Cardiology",
  "Neurology",
  "Pediatrics",
  "Dermatology",
] as const

const popularCities = ["Dhaka", "Chattogram", "Sylhet"] as const

const hospitalImages = [
  {
    src: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=2000&q=90",
    alt: "Modern hospital exterior",
  },
  {
    src: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=2000&q=90",
    alt: "Modern hospital interior",
  },
  {
    src: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=2000&q=90",
    alt: "Modern healthcare facility",
  },
  {
    src: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=2000&q=90",
    alt: "Doctor providing healthcare",
  },
]

export function Banner() {
  const { t } = useLanguage()
  const router = useRouter()

  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % hospitalImages.length)
    }, 4000)

    return () => window.clearInterval(id)
  }, [])

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const value = query.trim()

    if (!value) return

    router.push(`/specialists?query=${encodeURIComponent(value)}`)
  }

  return (
    <section className="relative isolate flex min-h-[650px] items-center overflow-hidden sm:min-h-[700px] lg:min-h-[760px]">

      {/* Background Slideshow */}
      <div className="absolute inset-0 -z-10">
        <AnimatePresence mode="sync">
          <motion.div
            key={hospitalImages[active].src}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.2 },
              scale: { duration: 5, ease: "linear" },
            }}
            className="absolute inset-0"
          >
            <Image
              src={hospitalImages[active].src}
              alt={hospitalImages[active].alt}
              fill
              priority={active === 0}
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20" />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/20" />

        <div className="absolute -top-40 -left-40 size-96 rounded-full bg-teal-500/15 blur-[120px]" />
      </div>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-10">

        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_400px]">

        <div className="max-w-3xl">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-border/30 bg-teal-400/10 px-4 py-2 text-sm font-medium text-teal-300 backdrop-blur-md"
          >
            <HeartPulse className="size-4" />
            {t.hero.badge}
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="max-w-3xl text-4xl font-bold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-7xl"
          >
            {t.hero.title}{" "}
            <span className="bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
              {t.hero.titleHighlight}
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg"
          >
            {t.hero.subtitle}
          </motion.p>

          {/* Animated Search Bar */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            onSubmit={onSearch}
            className="mt-10 w-full max-w-2xl"
          >
            <div className="healora-search">

              <div className="search-glow" />
              <div className="search-dark-border" />
              <div className="search-dark-border" />
              <div className="search-white-border" />
              <div className="search-border" />

              <div className="search-main">

                <Search className="size-[22px] ml-5 !text-white" />


                <input
                  type="text"
                  name="query"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  aria-label={t.hero.searchPlaceholder}
                  className="search-input"
                />

                <div className="search-input-mask" />

                <div className="search-filter-border" />

                <button
                  type="submit"
                  aria-label={t.hero.searchButton}
                  className="search-submit"
                >
                  <ArrowRight className="size-5" />
                </button>

              </div>
            </div>

          </motion.form>

          {/* Popular Departments & Locations */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38 }}
            className="mt-5 flex flex-wrap items-center gap-2 text-xs"
          >
            <span className="mr-1 font-semibold text-slate-300/90">
              {t.hero.popular}
            </span>
            {popularDepartments.map((name) => (
              <Link
                key={name}
                href={`/specialists?department=${encodeURIComponent(name)}`}
                className="cursor-pointer rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-semibold text-slate-100 backdrop-blur-sm transition hover:border-teal-300/60 hover:bg-teal-400/20 hover:text-white"
              >
                {t.specialists.departmentLabels[name]}
              </Link>
            ))}
            {popularCities.map((city) => (
              <Link
                key={city}
                href={`/specialists?city=${encodeURIComponent(city)}`}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-semibold text-slate-100 backdrop-blur-sm transition hover:border-teal-300/60 hover:bg-teal-400/20 hover:text-white"
              >
                <MapPin className="size-3 text-teal-300" />
                {city}
              </Link>
            ))}
          </motion.div>

          {/* Supporting Text */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-5 flex items-center gap-2 text-sm text-slate-300"
          >
            <HeartPulse className="size-4 text-teal-300" />
            Healthcare made simpler with Healora.
          </motion.div>

        </div>

          {/* Right-side Live Telehealth Ecosystem Card */}
          <div className="hidden justify-center lg:flex">
            <LiveEcosystemCard />
          </div>

        </div>

        {/* Slide Indicators */}
        <div className="mt-14 flex items-center gap-3">
          {hospitalImages.map((img, index) => (
            <button
              key={img.src}
              type="button"
              aria-label={`Show slide ${index + 1}`}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${active === index
                ? "w-12 bg-teal-400"
                : "w-5 bg-white/40 hover:bg-white/80"
                }`}
            />
          ))}

          <span className="ml-2 text-xs font-medium tracking-widest text-white/70">
            0{active + 1} / 0{hospitalImages.length}
          </span>
        </div>

      </div>

      {/* Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 1.8, repeat: Infinity }}
        className="absolute right-8 bottom-8 hidden items-center gap-2 text-xs font-medium tracking-widest text-white/70 lg:flex"
      >
        SCROLL TO EXPLORE
        <ChevronDown className="size-4" />
      </motion.div>

      {/* Animated Search CSS */}
      <style jsx>{`
        .healora-search {
          position: relative;
          width: 100%;
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: center;
          isolation: isolate;
        }

        .search-main {
          position: relative;
          width: 100%;
          height: 64px;
          display: flex;
          align-items: center;
          border-radius: 13px;
          background: #071c20;
          z-index: 1;
        }

        .search-input {
          width: 100%;
          height: 64px;
          padding: 0 68px 0 55px;
          border: none;
          outline: none;
          border-radius: 13px;
          background: #071c20;
          color: white;
          font-size: 15px;
        }

        .search-input::placeholder {
          color: #a7bdc0;
        }

        .search-icon {
          position: absolute;
          left: 19px;
          top: 50%;
          transform: translateY(-50%);
          width: 21px;
          height: 21px;
          color: #5eead4;
          pointer-events: none;
          z-index: 2;
        }

        .search-submit {
          position: absolute;
          right: 9px;
          top: 9px;
          width: 46px;
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(226, 232, 240, 0.25);
          border-radius: 10px;
          color: white;
          background: linear-gradient(135deg, #0d9488, #0891b2);
          cursor: pointer;
          z-index: 3;
          transition: all 0.3s ease;
        }

        .search-submit:hover {
          background: linear-gradient(135deg, #0f766e, #0e7490);
          transform: scale(1.04);
          box-shadow: 0 0 20px rgba(45, 212, 191, 0.35);
        }

        .search-input-mask {
          position: absolute;
          left: 55px;
          top: 0;
          height: 100%;
          width: 80px;
          background: linear-gradient(90deg, transparent, #071c20);
          pointer-events: none;
          opacity: 0;
        }

        .search-glow,
        .search-dark-border,
        .search-white-border,
        .search-border {
          position: absolute;
          pointer-events: none;
          border-radius: 15px;
          overflow: hidden;
          z-index: -1;
        }

        .search-glow {
          inset: -8px;
          filter: blur(22px);
          opacity: 0.45;
        }

        .search-dark-border {
          inset: -2px;
          opacity: 0.8;
        }

        .search-white-border {
          inset: -2px;
          filter: blur(1px);
        }

        .search-border {
          inset: -1px;
        }

        .search-glow::before,
        .search-dark-border::before,
        .search-white-border::before,
        .search-border::before {
          content: "";
          position: absolute;
          width: 600px;
          height: 600px;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(0deg);
          background: conic-gradient(
            transparent 0deg,
            #14b8a6 45deg,
            #22d3ee 90deg,
            transparent 140deg,
            transparent 210deg,
            #0d9488 260deg,
            transparent 310deg
          );
          transition: transform 1.5s ease;
        }

        .search-dark-border::before {
          background: conic-gradient(
            transparent,
            #064e3b,
            transparent 30%,
            transparent 60%,
            #155e75,
            transparent
          );
        }

        .search-white-border::before {
          background: conic-gradient(
            transparent,
            #99f6e4,
            transparent 18%,
            transparent 65%,
            #67e8f9,
            transparent 85%
          );
        }

        .search-border::before {
          background: conic-gradient(
            transparent 30%,
            #0f766e,
            transparent 45%,
            transparent 70%,
            #0891b2,
            transparent
          );
        }

        .healora-search:hover .search-dark-border::before,
        .healora-search:hover .search-glow::before,
        .healora-search:hover .search-white-border::before,
        .healora-search:hover .search-border::before {
          transform: translate(-50%, -50%) rotate(180deg);
        }

        .healora-search:focus-within .search-dark-border::before,
        .healora-search:focus-within .search-glow::before,
        .healora-search:focus-within .search-white-border::before,
        .healora-search:focus-within .search-border::before {
          animation: healora-rotate 4s linear infinite;
        }

        .healora-search:focus-within .search-glow {
          opacity: 0.8;
        }

        @keyframes healora-rotate {
          from {
            transform: translate(-50%, -50%) rotate(0deg);
          }
          to {
            transform: translate(-50%, -50%) rotate(360deg);
          }
        }

        @media (max-width: 480px) {
          .healora-search {
            height: 64px;
          }

          .search-main,
          .search-input {
            height: 58px;
          }

          .search-input {
            font-size: 13px;
            padding-left: 48px;
            padding-right: 62px;
          }

          .search-icon {
            left: 15px;
            width: 19px;
            height: 19px;
          }

          .search-submit {
            width: 40px;
            height: 40px;
            top: 9px;
            right: 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .healora-search:focus-within .search-dark-border::before,
          .healora-search:focus-within .search-glow::before,
          .healora-search:focus-within .search-white-border::before,
          .healora-search:focus-within .search-border::before {
            animation: none;
          }
        }
      `}</style>

    </section>
  )
}
