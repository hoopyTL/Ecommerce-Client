import { Navigate, Outlet, useSearchParams } from 'react-router'
import { useAuth } from '@/app/providers/auth-context'
import { ROUTES } from '@/lib/routes'

export function GuestOnly() {
  const { isAuthenticated } = useAuth()
  const [searchParams] = useSearchParams()

  if (isAuthenticated) {
    const rawReturnTo = searchParams.get('returnTo')
    const safeReturnTo = rawReturnTo && rawReturnTo.startsWith('/') ? rawReturnTo : ROUTES.home
    return <Navigate to={safeReturnTo} replace />
  }

  return <Outlet />
}
