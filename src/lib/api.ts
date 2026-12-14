import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import type { LoginRes } from '@/contracts/auth.contract'
import type { ApiResponse, NormalizedApiError, SupportedLang } from '@/contracts/common.contract'
import { translateErrorMessage } from './error-messages'
import { clearAuthTokens, getAccessToken, getRefreshToken, getStoredLang, setAuthTokens } from './storage'

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1')
  .trim()
  .replace(/\/+$/, '')

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

function serializeQueryParams(params: Record<string, unknown>): string {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return
    }
    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (item !== undefined && item !== null && item !== '') {
          search.append(key, String(item))
        }
      })
      return
    }
    search.append(key, String(value))
  })
  return search.toString()
}

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  paramsSerializer: serializeQueryParams,
})

const SKIP_REFRESH_PATHS = ['/auth/login', '/auth/refresh-token', '/auth/register', '/auth/forgot-password', '/auth/otp']

let refreshPromise: Promise<LoginRes> | null = null

function notifySessionExpired(): void {
  clearAuthTokens()
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('vendora:session-expired'))
  }
}

http.interceptors.request.use((config) => {
  const token = getAccessToken()
  const lang = getStoredLang()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  config.headers['Accept-Language'] = lang

  const existingParams = (config.params ?? {}) as Record<string, unknown>
  if (existingParams.lang === undefined) {
    config.params = { ...existingParams, lang }
  }

  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status
    const originalRequest = error.config as RetriableRequestConfig | undefined
    const reqUrl = originalRequest?.url ?? ''

    const shouldSkipRefresh =
      !originalRequest ||
      status !== 401 ||
      originalRequest._retry === true ||
      SKIP_REFRESH_PATHS.some((path) => reqUrl.includes(path))

    if (shouldSkipRefresh) {
      return Promise.reject(error)
    }

    const currentRefreshToken = getRefreshToken()
    if (!currentRefreshToken) {
      notifySessionExpired()
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post<ApiResponse<LoginRes>>(
            `${API_BASE_URL}/auth/refresh-token`,
            { refreshToken: currentRefreshToken },
            {
              headers: {
                'Content-Type': 'application/json',
                'Accept-Language': getStoredLang(),
              },
            },
          )
          .then((res) => {
            const tokens = res.data.data
            setAuthTokens(tokens.accessToken, tokens.refreshToken)
            return tokens
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const newTokens = await refreshPromise
      originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`
      return http(originalRequest)
    } catch (refreshError) {
      notifySessionExpired()
      return Promise.reject(refreshError)
    }
  },
)

export function unwrap<T>(response: AxiosResponse<ApiResponse<T>>): T {
  return response.data.data
}

interface RawValidationErrorItem {
  field?: string
  path?: string
  message?: string
}

interface RawErrorPayload {
  statusCode?: number
  message?: unknown
  errors?: RawValidationErrorItem[]
}

export function normalizeApiError(error: unknown, lang: SupportedLang = getStoredLang()): NormalizedApiError {
  if (!axios.isAxiosError(error)) {
    const msg = error instanceof Error ? error.message : ''
    return {
      statusCode: 0,
      code: null,
      message: translateErrorMessage(msg, lang),
      fieldErrors: {},
    }
  }

  if (!error.response) {
    return {
      statusCode: 0,
      code: 'Error.NetworkOffline',
      message: translateErrorMessage('Error.NetworkOffline', lang),
      fieldErrors: {},
    }
  }

  const statusCode = error.response.status
  const payload = (error.response.data ?? {}) as RawErrorPayload
  const fieldErrors: Record<string, string> = {}

  if (Array.isArray(payload.errors)) {
    payload.errors.forEach((item) => {
      const key = item.field || item.path
      if (key && item.message) {
        fieldErrors[key] = translateErrorMessage(item.message, lang)
      }
    })
  }

  if (Array.isArray(payload.message)) {
    const textParts: string[] = []
    payload.message.forEach((entry) => {
      if (typeof entry === 'string') {
        textParts.push(translateErrorMessage(entry, lang))
      } else if (entry && typeof entry === 'object') {
        const item = entry as RawValidationErrorItem
        const key = item.path || item.field
        const translated = translateErrorMessage(item.message, lang)
        if (key) {
          fieldErrors[key] = translated
        }
        textParts.push(translated)
      }
    })
    return {
      statusCode,
      code: null,
      message: textParts[0] || translateErrorMessage('Validation failed', lang),
      fieldErrors,
    }
  }

  if (typeof payload.message === 'string') {
    const code = payload.message.startsWith('Error.') ? payload.message : null
    const firstFieldMsg = Object.values(fieldErrors)[0]
    const message = firstFieldMsg || translateErrorMessage(payload.message, lang)
    return {
      statusCode,
      code,
      message,
      fieldErrors,
    }
  }

  const fallbackFieldMsg = Object.values(fieldErrors)[0]
  return {
    statusCode,
    code: null,
    message: fallbackFieldMsg || translateErrorMessage(error.message, lang),
    fieldErrors,
  }
}
