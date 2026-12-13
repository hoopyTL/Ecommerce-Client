import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import { ROUTES } from '@/lib/routes'

export function RequireAuth() {
  const { isAuthenticated, isAuthLoading } = useAuth()
  const { t } = useI18n()
  const location = useLocation()

  if (isAuthLoading) {
    return <div className="py-16 text-center text-[14px] text-ink-muted">{t.loading}</div>
  }

  if (!isAuthenticated) {
    const returnTo = encodeURIComponent(`${location.pathname}${location.search}`)
    return <Navigate to={`${ROUTES.login}?returnTo=${returnTo}`} replace />
  }

  return <Outlet />
}
