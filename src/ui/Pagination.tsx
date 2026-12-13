import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import { Button } from './Button'

export interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (nextPage: number) => void
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const { t } = useI18n()

  if (totalPages <= 1) {
    return null
  }

  return (
    <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label={t.previousPage}
      >
        <ChevronLeft className="size-4" />
        {t.previousPage}
      </Button>

      <span className="tabular-price text-[13.5px] font-medium text-ink-muted">
        {t.pageOf} {page} / {totalPages}
      </span>

      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label={t.nextPage}
      >
        {t.nextPage}
        <ChevronRight className="size-4" />
      </Button>
    </div>
  )
}
