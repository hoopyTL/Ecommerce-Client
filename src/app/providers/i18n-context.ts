import { createContext, useContext } from 'react'
import type { SupportedLang } from '@/contracts/common.contract'
import type { UI_COPY } from '@/lib/i18n'

export type CopyDictionary = (typeof UI_COPY)[SupportedLang]

export interface I18nContextValue {
  lang: SupportedLang
  setLang: (lang: SupportedLang) => void
  toggleLang: () => void
  t: CopyDictionary
}

export const I18nContext = createContext<I18nContextValue | null>(null)

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider')
  }
  return ctx
}
