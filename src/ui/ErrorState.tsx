import { useI18n } from '@/app/providers/i18n-context'
import { Button } from './Button'

export interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  const { lang, t } = useI18n()
  const resolvedTitle = title ?? (lang === 'vi' ? 'Không thể tải dữ liệu' : 'Unable to load content')

  return (
    <div className="flex flex-col items-center justify-center border-t border-b border-border px-6 py-16 text-center">
      <h3 className="m-0 text-[18px] font-semibold text-ink">{resolvedTitle}</h3>
      <p className="mt-2 mb-0 max-w-[50ch] text-[14.5px] text-ink-muted">{message}</p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {t.retry}
          </Button>
        </div>
      )}
    </div>
  )
}
