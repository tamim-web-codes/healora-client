"use client"

import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { Search } from "lucide-react"
import { useRouter } from "next/navigation"
import * as React from "react"

import { useLanguage } from "@/components/language-provider"
import { Button } from "@/components/ui/button"

const hospitalImages = [
  {
    src: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80",
    alt: "Hospital building",
  },
  {
    src: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80",
    alt: "Hospital corridor",
  },
  {
    src: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1200&q=80",
    alt: "Hospital care",
  },
  {
    src: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=80",
    alt: "Doctor consultation",
  },
]

export default function Page() {
  const { t } = useLanguage()
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % hospitalImages.length)
    }, 3500)
    return () => window.clearInterval(id)
  }, [])

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = query.trim()
    if (!value) return
    router.push(`/specialists?query=${encodeURIComponent(value)}`)
  }

  return (
    <main>
      <section className="relative overflow-hidden border-b border-border/60 bg-background">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute top-32 -left-16 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="absolute right-0 bottom-0 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:py-24">
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="mb-5 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary"
            >
              {t.hero.badge}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.05 }}
              className="max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              {t.hero.title}{" "}
              <span className="text-primary">{t.hero.titleHighlight}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.12 }}
              className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg lg:mx-0"
            >
              {t.hero.subtitle}
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
              onSubmit={onSearch}
              className="mx-auto mt-8 flex w-full max-w-2xl flex-col gap-3 rounded-2xl border border-border/70 bg-card/80 p-2 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center lg:mx-0"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="h-11 w-full rounded-xl bg-transparent pr-3 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                  aria-label={t.hero.searchPlaceholder}
                />
              </div>
              <Button type="submit" className="h-11 rounded-xl px-6 sm:min-w-32">
                {t.hero.searchButton}
              </Button>
            </motion.form>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
            className="relative"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/60 bg-muted shadow-lg">
              <AnimatePresence mode="wait">
                <motion.div
                  key={hospitalImages[active].src}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={hospitalImages[active].src}
                    alt={hospitalImages[active].alt}
                    fill
                    priority={active === 0}
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
            </div>

            <div className="mt-4 flex items-center justify-center gap-2">
              {hospitalImages.map((img, index) => (
                <button
                  key={img.src}
                  type="button"
                  aria-label={`Show slide ${index + 1}`}
                  onClick={() => setActive(index)}
                  className={`h-2.5 rounded-full transition-all ${
                    active === index ? "w-7 bg-primary" : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  )
}
