import { Suspense } from 'react'
import { Link, Outlet } from 'react-router'
import { useI18n } from '@/app/providers/i18n-context'
import { useTheme } from '@/app/providers/theme-context'
import { ROUTES } from '@/lib/routes'
import { BrandLogo } from '@/ui/BrandLogo'
import { PageSkeleton } from '@/ui/Skeleton'

export function AuthShell() {
  const { lang, toggleLang } = useI18n()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <header className="border-b border-border bg-bg">
        <div className="mx-auto flex min-h-[64px] max-w-[1320px] items-center justify-between px-4 sm:px-6">
          <Link
            to={ROUTES.home}
            className="inline-flex items-center transition-opacity duration-150 hover:opacity-80"
          >
            <BrandLogo size="md" />
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="min-h-[36px] rounded-[var(--radius-sm)] px-2 text-[13.5px] font-medium text-ink hover:opacity-75 cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[36px] rounded-[var(--radius-sm)] px-2 text-[13.5px] font-medium text-ink hover:opacity-75 cursor-pointer"
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px]">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
