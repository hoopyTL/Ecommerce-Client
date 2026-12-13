import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { LogOut, Shield, Store } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import { cn } from '@/lib/cn'
import { canAccessAdminPortal, canAccessSellerPortal } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'U').trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function AccountShell() {
  const { user, logout } = useAuth()
  const { t } = useI18n()
  const navigate = useNavigate()

  const [isSigningOut, setIsSigningOut] = useState(false)
  const [avatarBroken, setAvatarBroken] = useState(false)

  useEffect(() => {
    setAvatarBroken(false)
  }, [user?.avatar])

  const initials = getInitials(user?.name, user?.email)
  const showAvatarImg = Boolean(user?.avatar && !avatarBroken)
  const canSeller = canAccessSellerPortal(user)
  const canAdmin = canAccessAdminPortal(user)

  const navItems = [
    { to: ROUTES.accountOrders, label: t.navOrders, end: false },
    { to: ROUTES.accountProfile, label: t.navProfile, end: true },
    { to: ROUTES.accountSecurity, label: t.navSecurity, end: true },
  ] as const

  const handleSignOut = async () => {
    if (isSigningOut) {
      return
    }
    setIsSigningOut(true)
    try {
      await logout()
      navigate(ROUTES.home, { replace: true })
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 lg:gap-12 items-start">
      {/* Mobile Header + Horizontal Scrollable Tabs */}
      <div className="flex flex-col gap-5 lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-[13px] font-semibold text-ink">
              {showAvatarImg && user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  onError={() => setAvatarBroken(true)}
                  className="size-full object-cover"
                />
              ) : (
                <span aria-hidden="true">{initials}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="m-0 truncate text-[14.5px] font-semibold text-ink">{user?.name}</p>
              <p className="m-0 truncate text-[12.5px] text-ink-muted">{user?.email}</p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            isLoading={isSigningOut}
            onClick={() => void handleSignOut()}
            className="shrink-0"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            <span>{t.signOut}</span>
          </Button>
        </div>

        <nav
          aria-label={t.accountNavTitle}
          className="flex items-center gap-6 overflow-x-auto border-b border-border"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'py-3 text-[13.5px] whitespace-nowrap border-b-[1.5px] -mb-px transition-[color,border-color] duration-150',
                  isActive
                    ? 'border-ink font-semibold text-ink'
                    : 'border-transparent font-medium text-ink-muted hover:text-ink',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-[88px]">
        <div className="flex items-center gap-3.5 pb-6 border-b border-border">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-[15px] font-semibold text-ink">
            {showAvatarImg && user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                onError={() => setAvatarBroken(true)}
                className="size-full object-cover"
              />
            ) : (
              <span aria-hidden="true">{initials}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="m-0 truncate text-[15px] font-semibold text-ink">{user?.name}</p>
            <p className="m-0 mt-0.5 truncate text-[12.5px] text-ink-muted">{user?.email}</p>
          </div>
        </div>

        <nav aria-label={t.accountNavTitle} className="flex flex-col py-4 border-b border-border">
          <p className="m-0 mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            {t.accountNavTitle}
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'border-l-2 py-2.5 pl-3 pr-2 text-[14px] transition-[color,border-color] duration-150',
                  isActive
                    ? 'border-ink font-semibold text-ink'
                    : 'border-transparent font-medium text-ink-muted hover:text-ink',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {(canSeller || canAdmin) && (
          <div className="flex flex-col py-4 border-b border-border">
            <p className="m-0 mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              {t.portalWorkspaceLabel}
            </p>
            {canSeller && (
              <Link
                to={ROUTES.sellerProducts}
                className="flex items-center gap-2 py-2 pl-3 pr-2 text-[14px] font-medium text-ink-muted transition-colors duration-150 hover:text-ink"
              >
                <Store className="size-4 shrink-0" aria-hidden="true" />
                <span>{t.portalSeller}</span>
              </Link>
            )}
            {canAdmin && (
              <Link
                to={ROUTES.adminBrands}
                className="flex items-center gap-2 py-2 pl-3 pr-2 text-[14px] font-medium text-ink-muted transition-colors duration-150 hover:text-ink"
              >
                <Shield className="size-4 shrink-0" aria-hidden="true" />
                <span>{t.portalAdmin}</span>
              </Link>
            )}
          </div>
        )}

        <div className="pt-4">
          <button
            type="button"
            disabled={isSigningOut}
            onClick={() => void handleSignOut()}
            className="inline-flex min-h-[40px] w-full items-center gap-2.5 px-3 text-[13.5px] font-medium text-ink-muted transition-colors duration-150 hover:text-ink disabled:opacity-40 cursor-pointer"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span>{t.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Active Account Screen */}
      <section className="min-w-0">
        <Outlet />
      </section>
    </div>
  )
}
