import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import { ProductCard } from '@/features/catalog/components/ProductCard'
import { useBrands, useCategories, useProducts } from '@/features/catalog/useCatalog'
import { BrandMarqueeStrip } from '@/features/landing/BrandMarqueeStrip'
import { CinematicShowcase } from '@/features/landing/CinematicShowcase'
import { ColorwayComparator } from '@/features/landing/ColorwayComparator'
import { CraftBentoSection } from '@/features/landing/CraftBentoSection'
import { SculpturalHero } from '@/features/landing/SculpturalHero'
import { StudioQuickOrder } from '@/features/landing/StudioQuickOrder'
import { canAccessSellerPortal } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'
import { getButtonClassName } from '@/ui/button-styles'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { ProductGridSkeleton } from '@/ui/Skeleton'

export function StorefrontHomeScreen() {
  const { t } = useI18n()
  const { user, isAuthenticated } = useAuth()

  const productsQuery = useProducts({ page: 1, limit: 12, orderBy: 'createdAt', sortBy: 'desc' })
  const brandsQuery = useBrands()
  const categoriesQuery = useCategories()

  const products = productsQuery.data?.data ?? []
  const totalItems = productsQuery.data?.totalItems ?? products.length
  const brands = brandsQuery.data?.data ?? []
  const rootCategories = categoriesQuery.data?.data ?? []
  const canSeller = canAccessSellerPortal(user)

  return (
    <div className="animate-page-enter">
      <title>Vendora — Curated Flagship Marketplace</title>

      {/* 1. Borderless Sculptural Split Hero (Contours + 3D Micro-Tilt + Floating Finish Dock) */}
      <SculpturalHero products={products} brandsMap={brandsQuery.brandsMap} />

      {/* 2. Full-Bleed Architectural Curtain Showcase (clip-path wipe + expanding capsule tabs) */}
      <CinematicShowcase rootCategories={rootCategories} />

      {/* 3. Interactive Split Colorway Comparator (Draggable Slider + Segmented Pill Control) */}
      <ColorwayComparator products={products} />

      {/* 4. Asymmetric 3-Tile Engineering Bento (2 Studio Heroes + Live Wireframe Canvas) */}
      <CraftBentoSection products={products} totalItems={totalItems} brands={brands} />

      {/* 5. Monochrome Brand Marquee Strip */}
      <BrandMarqueeStrip brands={brands} />

      {/* 6. Borderless New Arrivals Grid (Nike x Uniqlo Interactive Swatches) */}
      <section className="mx-auto max-w-[1320px] px-4 py-20 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 text-[clamp(24px,3vw,36px)] font-extrabold tracking-[-0.03em] text-ink">
              {t.newArrivalsTitle}
            </h2>
            <p className="m-0 mt-1.5 text-[15px] text-ink-muted">{t.landingNewArrivalsSub}</p>
          </div>
          <Link
            to={ROUTES.products}
            className="text-[14px] font-semibold text-ink hover:opacity-75 transition-opacity duration-150"
          >
            {t.viewAllCatalog}
          </Link>
        </div>

        <Gate
          isLoading={productsQuery.isLoading}
          isError={productsQuery.isError}
          error={productsQuery.error}
          isEmpty={products.length === 0}
          onRetry={() => void productsQuery.refetch()}
          skeleton={<ProductGridSkeleton count={4} columns={4} />}
          emptyState={
            <EmptyState
              title={t.emptyCatalogTitle}
              description={t.emptyCatalogDesc}
              action={
                <Link to={ROUTES.products} className={getButtonClassName({ variant: 'secondary', size: 'sm' })}>
                  {t.viewAllCatalog}
                </Link>
              }
            />
          }
        >
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {products.slice(0, 4).map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                brandsMap={brandsQuery.brandsMap}
                index={index}
              />
            ))}
          </div>
        </Gate>
      </section>

      {/* 7. Bottom Split Studio Quick-Configurator + Direct Add-to-Bag */}
      <StudioQuickOrder products={products} />

      {/* 8. Minimal Seller Partner Hairline Band */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center">
          <div className="max-w-[56ch]">
            <h2 className="m-0 text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] text-ink">
              {t.landingSellerBannerTitle}
            </h2>
            <p className="m-0 mt-2 text-[14.5px] leading-relaxed text-ink-muted">
              {t.landingSellerBannerDesc}
            </p>
          </div>
          <div className="shrink-0">
            <Link
              to={canSeller ? ROUTES.sellerProducts : isAuthenticated ? ROUTES.accountProfile : ROUTES.register}
              className={getButtonClassName({ variant: 'primary' })}
            >
              <span>{canSeller ? t.landingSellerBannerCta : t.landingSellerRegisterCta}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
