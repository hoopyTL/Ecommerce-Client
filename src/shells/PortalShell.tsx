import { Suspense, useState, type ReactNode } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { ArrowLeft, ChevronDown, LogOut, Menu, Shield, Store } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import { useTheme } from '@/app/providers/theme-context'
import { cn } from '@/lib/cn'
import { canAccessAdminPortal, canAccessSellerPortal } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'
import { BrandLogo } from '@/ui/BrandLogo'
import { Drawer } from '@/ui/Drawer'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/ui/DropdownMenu'
import { PageSkeleton } from '@/ui/Skeleton'

export interface PortalNavItem {
  to: string
  label: string
  icon: ReactNode
  end?: boolean
}

export interface PortalShellProps {
  portalKind: 'seller' | 'admin'
  portalTitle: string
  navItems: PortalNavItem[]
}

export function PortalShell({ portalKind, portalTitle, navItems }: PortalShellProps) {
  const { lang, toggleLang, t } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const canSeller = canAccessSellerPortal(user)
  const canAdmin = canAccessAdminPortal(user)

  const handleSignOut = async () => {
    await logout()
    navigate(ROUTES.home, { replace: true })
  }

  const renderNavLinks = (onItemClick?: () => void) => (
    <nav aria-label={t.portalNavigation} className="flex flex-col gap-0.5">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onItemClick}
          className={({ isActive }) =>
            cn(
              'flex min-h-[40px] items-center gap-2.5 border-l-2 py-2 pl-3 pr-2 text-[14px] transition-[color,border-color,background-color] duration-150',
              isActive
                ? 'border-ink bg-surface font-semibold text-ink'
                : 'border-transparent font-medium text-ink-muted hover:text-ink',
            )
          }
        >
          <span className="shrink-0 opacity-80" aria-hidden="true">
            {item.icon}
          </span>
          <span className="truncate">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div
      className={cn(
        'min-h-screen flex flex-col bg-bg text-ink',
        portalKind === 'seller' ? 'role-seller' : 'role-admin',
      )}
    >
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="mx-auto flex min-h-[64px] w-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.portalNavigation}
              className="inline-flex size-9 items-center justify-center rounded-[var(--radius-sm)] border border-border text-ink transition-colors duration-150 hover:bg-surface lg:hidden cursor-pointer"
            >
              <Menu className="size-4" aria-hidden="true" />
            </button>

            <Link
              to={ROUTES.home}
              className="inline-flex items-center transition-opacity duration-150 hover:opacity-80"
            >
              <BrandLogo size="md" />
            </Link>

            <span className="hidden h-4 w-px bg-border sm:inline-block" aria-hidden="true" />

            <span className="hidden text-[13.5px] font-semibold tracking-[-0.01em] text-ink-muted sm:inline-block">
              {portalTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to={ROUTES.home}
              className="hidden md:inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 text-[13px] font-medium text-ink-muted transition-colors duration-150 hover:text-ink whitespace-nowrap"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>{t.portalStorefront}</span>
            </Link>

            <button
              type="button"
              onClick={toggleLang}
              className="min-h-[36px] rounded-[var(--radius-sm)] px-2 text-[13px] font-medium text-ink transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-75 active:scale-[0.97] cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[36px] rounded-[var(--radius-sm)] px-2 text-[13px] font-medium text-ink transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-75 active:scale-[0.97] cursor-pointer"
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-border px-3 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-ink cursor-pointer"
                >
                  <span className="max-w-[120px] truncate">{user?.name}</span>
                  <ChevronDown className="size-3.5 text-ink-muted" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user?.role.name}</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => navigate(ROUTES.accountProfile)}>
                  {t.navProfile}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate(ROUTES.home)}>
                  {t.portalStorefront}
                </DropdownMenuItem>
                {canSeller && portalKind !== 'seller' && (
                  <DropdownMenuItem onSelect={() => navigate(ROUTES.sellerProducts)}>
                    <Store className="size-3.5" aria-hidden="true" />
                    <span>{t.portalSeller}</span>
                  </DropdownMenuItem>
                )}
                {canAdmin && portalKind !== 'admin' && (
                  <DropdownMenuItem onSelect={() => navigate(ROUTES.adminBrands)}>
                    <Shield className="size-3.5" aria-hidden="true" />
                    <span>{t.portalAdmin}</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive onSelect={() => void handleSignOut()}>
                  <LogOut className="size-3.5" aria-hidden="true" />
                  <span>{t.signOut}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[232px_1fr] lg:gap-10">
        <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-[88px] lg:self-start">
          <p className="m-0 mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
            {portalTitle}
          </p>
          {renderNavLinks()}

          {(canSeller || canAdmin) && (
            <div className="mt-6 border-t border-border pt-5">
              <p className="m-0 mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                {t.portalWorkspaceLabel}
              </p>
              <div className="flex flex-col gap-0.5">
                {canSeller && (
                  <Link
                    to={ROUTES.sellerProducts}
                    className={cn(
                      'flex min-h-[36px] items-center gap-2 px-3 text-[13.5px] transition-colors duration-150',
                      portalKind === 'seller' ? 'font-semibold text-ink' : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    <Store className="size-3.5" aria-hidden="true" />
                    <span>{t.portalSeller}</span>
                  </Link>
                )}
                {canAdmin && (
                  <Link
                    to={ROUTES.adminBrands}
                    className={cn(
                      'flex min-h-[36px] items-center gap-2 px-3 text-[13.5px] transition-colors duration-150',
                      portalKind === 'admin' ? 'font-semibold text-ink' : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    <Shield className="size-3.5" aria-hidden="true" />
                    <span>{t.portalAdmin}</span>
                  </Link>
                )}
              </div>
            </div>
          )}
        </aside>

        <main className="min-w-0">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        title={portalTitle}
        subtitle={user?.email}
      >
        <div className="py-3">{renderNavLinks(() => setMobileMenuOpen(false))}</div>
      </Drawer>
    </div>
  )
}
