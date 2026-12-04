import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useContent } from '../content/ContentContext'
import type { Lang } from '../data/types'
import type { TranslationKey } from './translations'

interface I18nValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: TranslationKey) => string
}

const I18nContext = createContext<I18nValue | null>(null)

function initialLanguage(): Lang {
  if (typeof window === 'undefined') return 'es'
  const stored = window.localStorage.getItem('portfolio-language')
  if (stored === 'es' || stored === 'en') return stored
  return window.navigator.language.toLowerCase().startsWith('en') ? 'en' : 'es'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const { content } = useContent()
  const [lang, setLang] = useState<Lang>(initialLanguage)
  const translations = content.translations

  useEffect(() => {
    const copy = translations[lang]
    document.documentElement.lang = lang
    document.title = copy.documentTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy.documentDescription)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', copy.ogTitle)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', copy.ogDescription)
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', copy.ogLocale)
    window.localStorage.setItem('portfolio-language', lang)
  }, [lang, translations])

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      setLang,
      t: (key) => translations[lang][key] ?? '',
    }),
    [lang, translations],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside I18nProvider')
  return value
}

export function useSiteCopy() {
  const { content } = useContent()
  const { lang, t } = useI18n()
  const site = content.site
  return {
    lang,
    t,
    role: site.role[lang],
    availability: site.availability ? site.availability[lang] : null,
  }
}
