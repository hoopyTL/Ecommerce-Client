export type SupportedLang = 'vi' | 'en'

export type ThemeMode = 'light' | 'dark'

export interface ApiResponse<T> {
  statusCode: number
  message: string
  data: T
  timestamp?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  totalItems: number
  page: number
  limit: number
  totalPages: number
}

export interface NormalizedApiError {
  statusCode: number
  code: string | null
  message: string
  fieldErrors: Record<string, string>
}

export interface MessageRes {
  message: string
}
