import content from '../content/content.json'

export const translations = content.translations satisfies {
  es: Record<keyof typeof content.translations.en, string>
  en: Record<string, string>
}

export type TranslationKey = keyof typeof translations.en
