import { Suspense, useEffect, useState, type FormEvent } from 'react'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { ChevronDown, LogOut, Menu, Search, Shield, Store } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useCartDrawer } from '@/app/providers/cart-drawer-context'
import { useI18n } from '@/app/providers/i18n-context'
import { useTheme } from '@/app/providers/theme-context'
import { CartDrawer } from '@/features/cart/CartDrawer'
import { useCart } from '@/features/cart/useCart'
import { useCategories } from '@/features/catalog/useCatalog'
import { cn } from '@/lib/cn'
import { resolveTranslation } from '@/lib/i18n'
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

export function StorefrontShell() {
  const { lang, toggleLang, t } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()
  const { openDrawer } = useCartDrawer()
  const { totalCount } = useCart()
  const canSeller = canAccessSellerPortal(user)
  const canAdmin = canAccessAdminPortal(user)

  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const categoriesQuery = useCategories()
  const rootCategories = (categoriesQuery.data?.data ?? []).slice(0, 4)

  const urlQueryName = searchParams.get('name') ?? ''
  const [searchTerm, setSearchTerm] = useState(urlQueryName)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [isOffline, setIsOffline] = useState(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false))

  useEffect(() => {
    setSearchTerm(urlQueryName)
  }, [urlQueryName])

  useEffect(() => {
    const goOnline = () => setIsOffline(false)
    const goOffline = () => setIsOffline(true)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  const activeCategoryParam = searchParams.get('categories')
  const isProductsPage = location.pathname === ROUTES.products

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = searchTerm.trim()
    const nextParams = new URLSearchParams()
    if (trimmed) {
      nextParams.set('name', trimmed)
    }
    const qs = nextParams.toString()
    setMobileNavOpen(false)
    navigate(qs ? `${ROUTES.products}?${qs}` : ROUTES.products)
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      {isOffline && (
        <div className="border-b border-border bg-surface px-4 py-2 text-center text-[13px] font-medium text-ink">
          {t.offlineBanner}
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="mx-auto flex min-h-[64px] w-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t.mobileMenuTitle}
              className="inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] border border-border text-ink transition-colors duration-150 hover:bg-surface lg:hidden cursor-pointer"
            >
              <Menu className="size-4" aria-hidden="true" />
            </button>

            <Link
              to={ROUTES.home}
              className="inline-flex items-center transition-opacity duration-150 hover:opacity-80"
            >
              <BrandLogo size="md" />
            </Link>
          </div>

          <nav aria-label="Primary categories" className="hidden lg:flex items-center justify-center gap-6">
            <Link
              to={ROUTES.products}
              className={cn(
                'py-2 text-[14px] font-medium whitespace-nowrap border-b-[1.5px] transition-[color,border-color] duration-150',
                isProductsPage && !activeCategoryParam
                  ? 'border-ink font-semibold text-ink'
                  : 'border-transparent text-ink-muted hover:text-ink',
              )}
            >
              {t.allProducts}
            </Link>
            {rootCategories.map((cat) => {
              const catText = resolveTranslation(cat.categoryTranslations, cat.name, '', lang)
              const active = isProductsPage && activeCategoryParam === String(cat.id)
              return (
                <Link
                  key={cat.id}
                  to={`${ROUTES.products}?categories=${cat.id}`}
                  className={cn(
                    'py-2 text-[14px] font-medium whitespace-nowrap border-b-[1.5px] transition-[color,border-color] duration-150',
                    active
                      ? 'border-ink font-semibold text-ink'
                      : 'border-transparent text-ink-muted hover:text-ink',
                  )}
                >
                  {catText.name}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3.5">
            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden sm:block w-[190px] md:w-[210px] md:focus-within:w-[250px] transition-[width] duration-[180ms] ease-[var(--ease-out)]"
            >
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label={t.searchPlaceholder}
                className="h-[38px] w-full rounded-full border border-transparent bg-surface pl-9 pr-3 text-[13.5px] text-ink placeholder:text-ink-muted transition-[border-color,background-color] duration-150 focus:border-border-strong focus:bg-bg focus:outline-none"
              />
            </form>

            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={t.searchPlaceholder}
              className="inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] text-ink transition-colors duration-150 hover:bg-surface sm:hidden cursor-pointer"
            >
              <Search className="size-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="hidden sm:inline-flex min-h-[36px] items-center rounded-[var(--radius-sm)] px-2 text-[13.5px] font-medium text-ink transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-75 active:scale-[0.97] cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="hidden sm:inline-flex min-h-[36px] items-center rounded-[var(--radius-sm)] px-2 text-[13.5px] font-medium text-ink transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-75 active:scale-[0.97] cursor-pointer"
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="hidden sm:inline-flex min-h-[36px] items-center gap-1 rounded-[var(--radius-sm)] px-2 text-[13.5px] font-medium text-ink transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-75 active:scale-[0.97] whitespace-nowrap cursor-pointer"
                  >
                    <span className="max-w-[130px] truncate">{user.name}</span>
                    <ChevronDown className="size-3.5 text-ink-muted" aria-hidden="true" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user.role.name}</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => navigate(ROUTES.accountOrders)}>
                    {t.navOrders}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => navigate(ROUTES.accountProfile)}>
                    {t.navProfile}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => navigate(ROUTES.accountSecurity)}>
                    {t.navSecurity}
                  </DropdownMenuItem>
                  {(canSeller || canAdmin) && <DropdownMenuSeparator />}
                  {canSeller && (
                    <DropdownMenuItem onSelect={() => navigate(ROUTES.sellerProducts)}>
                      <Store className="size-3.5" aria-hidden="true" />
                      <span>{t.portalSeller}</span>
                    </DropdownMenuItem>
                  )}
                  {canAdmin && (
                    <DropdownMenuItem onSelect={() => navigate(ROUTES.adminBrands)}>
                      <Shield className="size-3.5" aria-hidden="true" />
                      <span>{t.portalAdmin}</span>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    destructive
                    onSelect={() => {
                      void logout().then(() => navigate(ROUTES.home, { replace: true }))
                    }}
                  >
                    <LogOut className="size-3.5" aria-hidden="true" />
                    <span>{t.signOut}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                to={ROUTES.login}
                className="hidden sm:inline-flex min-h-[36px] items-center rounded-[var(--radius-sm)] px-2 text-[13.5px] font-medium text-ink transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-75 active:scale-[0.97] whitespace-nowrap"
              >
                {t.signIn}
              </Link>
            )}

            <button
              type="button"
              onClick={openDrawer}
              className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2 text-[13.5px] font-semibold text-ink transition-[opacity,transform] duration-[160ms] ease-[var(--ease-out)] hover:opacity-75 active:scale-[0.97] whitespace-nowrap cursor-pointer"
            >
              <span>
                {t.bag} ({totalCount})
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>

      {/* 4-Column Flagship Retail Footer */}
      <footer className="border-t border-border bg-bg text-[13.5px] text-ink-muted">
        <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-8 pb-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-2.5">
              <Link
                to={ROUTES.home}
                className="inline-flex w-fit items-center transition-opacity duration-150 hover:opacity-80"
              >
                <BrandLogo size="sm" />
              </Link>
              <p className="m-0 max-w-[30ch] text-[13.5px] leading-relaxed text-ink-muted">
                {t.heroSub}
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="m-0 text-[13px] font-semibold text-ink">{t.footerColCatalog}</h3>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                <li>
                  <Link to={ROUTES.products} className="hover:text-ink transition-colors duration-150">
                    {t.viewAllCatalog}
                  </Link>
                </li>
                {rootCategories.map((cat) => {
                  const catText = resolveTranslation(cat.categoryTranslations, cat.name, '', lang)
                  return (
                    <li key={cat.id}>
                      <Link
                        to={`${ROUTES.products}?categories=${cat.id}`}
                        className="hover:text-ink transition-colors duration-150"
                      >
                        {catText.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="m-0 text-[13px] font-semibold text-ink">{t.footerColAccount}</h3>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                <li>
                  <Link to={ROUTES.cart} className="hover:text-ink transition-colors duration-150">
                    {t.bag}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.accountOrders} className="hover:text-ink transition-colors duration-150">
                    {t.navOrders}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.accountProfile} className="hover:text-ink transition-colors duration-150">
                    {t.navProfile}
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.accountSecurity} className="hover:text-ink transition-colors duration-150">
                    {t.navSecurity}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              <h3 className="m-0 text-[13px] font-semibold text-ink">{t.footerColPartner}</h3>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {canSeller && (
                  <li>
                    <Link
                      to={ROUTES.sellerProducts}
                      className="font-medium text-ink hover:underline"
                    >
                      {t.portalSeller}
                    </Link>
                  </li>
                )}
                {canAdmin && (
                  <li>
                    <Link
                      to={ROUTES.adminBrands}
                      className="font-medium text-ink hover:underline"
                    >
                      {t.portalAdmin}
                    </Link>
                  </li>
                )}
                <li>{t.footerContactHotline}</li>
                <li>{t.footerContactEmail}</li>
                <li>{t.footerContactAddress}</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-[12.5px] text-ink-muted">
            <span>{t.footerCopyright}</span>
            <span>VI / EN</span>
          </div>
        </div>
      </footer>

      {/* Mobile Navigation Drawer (< lg) */}
      <Drawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        side="left"
        title="VENDORA"
        subtitle={isAuthenticated && user ? `${user.name} (${user.role.name})` : t.mobileMenuTitle}
      >
        <div className="flex flex-col gap-6 py-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="h-[42px] w-full rounded-full border border-border-strong bg-bg pl-9 pr-3.5 text-[14px] text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
            />
          </form>

          <nav aria-label={t.footerColCatalog} className="flex flex-col border-b border-border pb-4">
            <p className="m-0 mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              {t.footerColCatalog}
            </p>
            <Link
              to={ROUTES.products}
              onClick={() => setMobileNavOpen(false)}
              className="py-2.5 text-[15px] font-medium text-ink hover:opacity-75"
            >
              {t.allProducts}
            </Link>
            {rootCategories.map((cat) => {
              const catText = resolveTranslation(cat.categoryTranslations, cat.name, '', lang)
              return (
                <Link
                  key={cat.id}
                  to={`${ROUTES.products}?categories=${cat.id}`}
                  onClick={() => setMobileNavOpen(false)}
                  className="py-2.5 text-[15px] font-medium text-ink-muted hover:text-ink"
                >
                  {catText.name}
                </Link>
              )
            })}
          </nav>

          {isAuthenticated && user ? (
            <div className="flex flex-col gap-1">
              <p className="m-0 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                {t.accountNavTitle}
              </p>
              <Link
                to={ROUTES.accountOrders}
                onClick={() => setMobileNavOpen(false)}
                className="py-2 text-[14.5px] font-medium text-ink"
              >
                {t.navOrders}
              </Link>
              <Link
                to={ROUTES.accountProfile}
                onClick={() => setMobileNavOpen(false)}
                className="py-2 text-[14.5px] font-medium text-ink"
              >
                {t.navProfile}
              </Link>
              <Link
                to={ROUTES.accountSecurity}
                onClick={() => setMobileNavOpen(false)}
                className="py-2 text-[14.5px] font-medium text-ink"
              >
                {t.navSecurity}
              </Link>
              {canSeller && (
                <Link
                  to={ROUTES.sellerProducts}
                  onClick={() => setMobileNavOpen(false)}
                  className="mt-2 inline-flex items-center gap-2 py-2 text-[14.5px] font-semibold text-ink"
                >
                  <Store className="size-4" aria-hidden="true" />
                  <span>{t.portalSeller}</span>
                </Link>
              )}
              {canAdmin && (
                <Link
                  to={ROUTES.adminBrands}
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex items-center gap-2 py-2 text-[14.5px] font-semibold text-ink"
                >
                  <Shield className="size-4" aria-hidden="true" />
                  <span>{t.portalAdmin}</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false)
                  void logout().then(() => navigate(ROUTES.home, { replace: true }))
                }}
                className="mt-3 inline-flex min-h-[40px] items-center gap-2 border-t border-border pt-3 text-[14px] font-medium text-danger cursor-pointer"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span>{t.signOut}</span>
              </button>
            </div>
          ) : (
            <Link
              to={ROUTES.login}
              onClick={() => setMobileNavOpen(false)}
              className="py-2 text-[15px] font-semibold text-ink"
            >
              {t.signIn}
            </Link>
          )}

          {/* Theme & Language Preferences (44px tap targets on mobile) */}
          <div className="grid grid-cols-2 gap-2.5 border-t border-border pt-4">
            <button
              type="button"
              onClick={toggleLang}
              className="min-h-[44px] rounded-full border border-border-strong bg-bg px-3 text-[13.5px] font-semibold text-ink transition-colors duration-150 hover:border-ink cursor-pointer"
            >
              {lang === 'vi' ? 'Tiếng Việt (VI)' : 'English (EN)'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[44px] rounded-full border border-border-strong bg-bg px-3 text-[13.5px] font-semibold text-ink transition-colors duration-150 hover:border-ink cursor-pointer"
            >
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>
        </div>
      </Drawer>

      <CartDrawer />
    </div>
  )
}
