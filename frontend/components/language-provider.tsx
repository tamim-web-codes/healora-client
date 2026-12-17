"use client"

import * as React from "react"

import {
  defaultLang,
  languages,
  translations,
  type Lang,
  type Translations,
} from "@/lib/i18n/translations"

type LanguageContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  t: Translations
}
const LanguageContext = React.createContext<LanguageContextValue | null>(null)
function isSupportedLang(value: string | null): value is Lang {
  return languages.some((l) => l.code === value)
}
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<Lang>(defaultLang)
  React.useEffect(() => {
    const saved = window.localStorage.getItem("lang")
    if (isSupportedLang(saved)) {
      setLangState(saved)
      document.documentElement.lang = saved
    }
  }, [])

  const setLang = React.useCallback((next: Lang) => {
    setLangState(next)
    window.localStorage.setItem("lang", next)
    document.documentElement.lang = next
  }, [])

  const value = React.useMemo(
    () => ({ lang, setLang, t: translations[lang] }),
    [lang, setLang]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = React.useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider")
  }
  return context
}
