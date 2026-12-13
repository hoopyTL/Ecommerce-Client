import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { SupportedLang } from '@/contracts/common.contract'
import { UI_COPY } from '@/lib/i18n'
import { getStoredLang, setStoredLang } from '@/lib/storage'
import { I18nContext } from './i18n-context'

export function I18nProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [lang, setLangState] = useState<SupportedLang>(() => getStoredLang())

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback(
    (next: SupportedLang) => {
      if (next === lang) {
        return
      }
      setLangState(next)
      setStoredLang(next)
      document.documentElement.lang = next
      void queryClient.invalidateQueries()
    },
    [lang, queryClient],
  )

  const toggleLang = useCallback(() => {
    setLang(lang === 'vi' ? 'en' : 'vi')
  }, [lang, setLang])

  const t = UI_COPY[lang]

  return <I18nContext.Provider value={{ lang, setLang, toggleLang, t }}>{children}</I18nContext.Provider>
}
