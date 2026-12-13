import type { SupportedLang, ThemeMode } from '@/contracts/common.contract'

const KEYS = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
  lang: 'vendora_lang',
  theme: 'vendora_theme',
} as const

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(KEYS.accessToken)
  } catch {
    return null
  }
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(KEYS.refreshToken)
  } catch {
    return null
  }
}

export function setAuthTokens(accessToken: string, refreshToken: string): void {
  try {
    localStorage.setItem(KEYS.accessToken, accessToken)
    localStorage.setItem(KEYS.refreshToken, refreshToken)
  } catch {
    // Ignore storage quota / private-browsing failures
  }
}

export function clearAuthTokens(): void {
  try {
    localStorage.removeItem(KEYS.accessToken)
    localStorage.removeItem(KEYS.refreshToken)
  } catch {
    // Ignore
  }
}

export function getStoredLang(): SupportedLang {
  try {
    const val = localStorage.getItem(KEYS.lang)
    return val === 'en' ? 'en' : 'vi'
  } catch {
    return 'vi'
  }
}

export function setStoredLang(lang: SupportedLang): void {
  try {
    localStorage.setItem(KEYS.lang, lang)
  } catch {
    // Ignore
  }
}

export function getStoredTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(KEYS.theme)
    return val === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function setStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(KEYS.theme, theme)
  } catch {
    // Ignore
  }
}
