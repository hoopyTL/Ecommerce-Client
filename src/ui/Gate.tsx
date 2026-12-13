import type { ReactNode } from 'react'
import { useI18n } from '@/app/providers/i18n-context'
import { normalizeApiError } from '@/lib/api'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { ForbiddenState } from './ForbiddenState'

export interface GateProps {
  isLoading?: boolean
  isError?: boolean
  error?: unknown
  isForbidden?: boolean
  forbiddenReason?: string
  isEmpty?: boolean
  skeleton?: ReactNode
  emptyState?: ReactNode
  onRetry?: () => void
  children: ReactNode
}

export function Gate({
  isLoading = false,
  isError = false,
  error,
  isForbidden = false,
  forbiddenReason,
  isEmpty = false,
  skeleton,
  emptyState,
  onRetry,
  children,
}: GateProps) {
  const { lang, t } = useI18n()

  if (isLoading) {
    return <>{skeleton ?? <div className="py-12 text-center text-[14px] text-ink-muted">{t.loading}</div>}</>
  }

  const normalized = isError ? normalizeApiError(error, lang) : null
  if (isForbidden || normalized?.statusCode === 403) {
    return <ForbiddenState reason={forbiddenReason ?? normalized?.message} />
  }

  if (isError && normalized) {
    return <ErrorState message={normalized.message} onRetry={onRetry} />
  }

  if (isEmpty) {
    return <>{emptyState ?? <EmptyState title={t.emptyCatalogTitle} description={t.emptyCatalogDesc} />}</>
  }

  return <>{children}</>
}
