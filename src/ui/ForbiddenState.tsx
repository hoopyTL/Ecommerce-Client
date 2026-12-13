import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n-context'
import { ROUTES } from '@/lib/routes'
import { getButtonClassName } from './button-styles'

export interface ForbiddenStateProps {
  reason?: string
}

export function ForbiddenState({ reason }: ForbiddenStateProps) {
  const { t } = useI18n()

  return (
    <div className="flex flex-col items-center justify-center border-t border-b border-border px-6 py-16 text-center">
      <h2 className="m-0 text-[22px] font-semibold text-ink">{t.forbiddenTitle}</h2>
      <p className="mt-2 mb-0 max-w-[52ch] text-[15px] text-ink-muted">{reason || t.forbiddenBody}</p>
      <div className="mt-6">
        <Link to={ROUTES.home} className={getButtonClassName({ variant: 'primary', size: 'sm' })}>
          {t.backHome}
        </Link>
      </div>
    </div>
  )
}
