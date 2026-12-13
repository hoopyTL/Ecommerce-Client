import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/app/providers/auth-context'
import { hasAnyPermission, hasPermission, type PermissionCheck } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'

export interface RequirePermissionProps {
  path?: string
  method?: string
  anyOf?: PermissionCheck[]
}

export function RequirePermission({ path, method, anyOf }: RequirePermissionProps) {
  const { user, isAuthenticated, isAuthLoading } = useAuth()

  if (isAuthLoading) {
    return null
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.login} replace />
  }

  let allowed = false
  if (anyOf && anyOf.length > 0) {
    allowed = hasAnyPermission(user, anyOf)
  } else if (path && method) {
    allowed = hasPermission(user, { path, method })
  }

  if (!allowed) {
    return <Navigate to={ROUTES.forbidden} replace />
  }

  return <Outlet />
}
