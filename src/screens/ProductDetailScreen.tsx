import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ChevronDown, ChevronLeft } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useCartDrawer } from '@/app/providers/cart-drawer-context'
import { useI18n } from '@/app/providers/i18n-context'
import { useCartMutations } from '@/features/cart/useCart'
import { VariantMatrixPicker } from '@/features/catalog/components/VariantMatrixPicker'
import { useProductDetail } from '@/features/catalog/useCatalog'
import { cn } from '@/lib/cn'
import { formatVND } from '@/lib/format'
import { resolveTranslation } from '@/lib/i18n'
import { ROUTES } from '@/lib/routes'
import { findMatchingSku, getInitialSelectedOptions } from '@/lib/sku'
import { Button } from '@/ui/Button'
import { Gate } from '@/ui/Gate'
import { QuantityStepper } from '@/ui/QuantityStepper'
import { PdpSkeleton } from '@/ui/Skeleton'
import { StudioImage } from '@/ui/StudioImage'

export function ProductDetailScreen() {
  const { productId } = useParams()
  const numericId = Number(productId)
  const validId = Number.isInteger(numericId) && numericId > 0 ? numericId : null

  const { lang, t } = useI18n()
  const { isAuthenticated } = useAuth()
  const { openDrawer } = useCartDrawer()
  const { addMutation } = useCartMutations()
  const navigate = useNavigate()
  const location = useLocation()

  const detailQuery = useProductDetail(validId)
  const product = detailQuery.data

  const [selectedByVariant, setSelectedByVariant] = useState<Record<string, string>>({})
  const [quantity, setQuantity] = useState(1)
  const [activeStageSrc, setActiveStageSrc] = useState<string | null>(null)

  useEffect(() => {
    if (!product) {
      return
    }
    const initial = getInitialSelectedOptions(product.variants, product.skus)
    setSelectedByVariant(initial)
    setQuantity(1)
    setActiveStageSrc(null)
  }, [product])

  const selectedSku = useMemo(() => {
    if (!product) {
      return null
    }
    return findMatchingSku(product.variants, product.skus, selectedByVariant)
  }, [product, selectedByVariant])

  useEffect(() => {
    setActiveStageSrc(null)
    if (selectedSku) {
      setQuantity((prev) => Math.max(1, Math.min(prev, Math.max(1, selectedSku.stock))))
    }
  }, [selectedSku])

  const gallerySources = useMemo(() => {
    if (!product) {
      return []
    }
    const seen = new Set<string>()
    const list: string[] = []
    ;[selectedSku?.image, ...product.images, ...product.skus.map((sku) => sku.image)].forEach((src) => {
      if (src && !seen.has(src)) {
        seen.add(src)
        list.push(src)
      }
    })
    return list
  }, [product, selectedSku])

  const mainImageSrc = activeStageSrc ?? gallerySources[0] ?? ''
  const stock = selectedSku?.stock ?? 0
  const isOutOfStock = !selectedSku || stock <= 0

  const handleSelectOption = (variantName: string, option: string) => {
    setSelectedByVariant((prev) => ({ ...prev, [variantName]: option }))
  }

  const handleAddToCart = async () => {
    if (!selectedSku || isOutOfStock) {
      return
    }
    if (!isAuthenticated) {
      const returnTo = encodeURIComponent(`${location.pathname}${location.search}`)
      navigate(`${ROUTES.login}?returnTo=${returnTo}`)
      return
    }
    try {
      await addMutation.mutateAsync({ skuId: selectedSku.id, quantity })
      openDrawer()
    } catch {
      // Error toast is emitted by useCartMutations
    }
  }

  const resolvedProduct = product
    ? resolveTranslation(product.productTranslations, product.name, '', lang)
    : null
  const resolvedBrand = product
    ? resolveTranslation(product.brand.brandTranslations, product.brand.name, '', lang)
    : null

  return (
    <div className="animate-page-enter mx-auto max-w-[1320px] px-4 py-8 pb-28 sm:px-6 lg:pb-20">
      <title>{resolvedProduct?.name ? `${resolvedProduct.name} — Vendora` : 'Vendora'}</title>
      <div className="mb-6">
        <Link
          to={ROUTES.products}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink-muted hover:text-ink transition-colors duration-150"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>{t.catalogTitle}</span>
        </Link>
      </div>

      <Gate
        isLoading={detailQuery.isLoading}
        isError={detailQuery.isError || !validId}
        error={detailQuery.error}
        isEmpty={!detailQuery.isLoading && !detailQuery.isError && !product}
        onRetry={() => void detailQuery.refetch()}
        skeleton={<PdpSkeleton />}
      >
        {product && resolvedProduct && resolvedBrand && (
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.16fr_0.84fr] lg:gap-12">
            {/* Left 58%: Vertical Gallery Rail + Studio Stage */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[68px_1fr]">
              <div className="order-2 flex flex-row gap-2.5 overflow-x-auto sm:order-1 sm:flex-col">
                {gallerySources.map((src, index) => {
                  const active = mainImageSrc === src
                  return (
                    <button
                      key={`${src}-${index}`}
                      type="button"
                      onClick={() => setActiveStageSrc(src)}
                      className={cn(
                        'studio-media size-[68px] shrink-0 rounded-[var(--radius-sm)] border-[1.5px] p-0 cursor-pointer',
                        'transition-[border-color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97]',
                        active ? 'border-ink' : 'border-transparent hover:border-border-strong',
                      )}
                    >
                      <StudioImage
                        src={src}
                        hint={`${product.name} ${src}`}
                        alt={`${resolvedProduct.name} ${index + 1}`}
                        wrapperClassName="size-full"
                      />
                    </button>
                  )
                })}
              </div>

              <div className="order-1 sm:order-2">
                <StudioImage
                  key={mainImageSrc}
                  src={mainImageSrc}
                  hint={`${product.name} ${selectedSku?.value ?? ''} ${mainImageSrc}`}
                  alt={resolvedProduct.name}
                  wrapperClassName="aspect-[4/4.3] w-full rounded-[var(--radius-md)] animate-stage-fade"
                />
              </div>
            </div>

            {/* Right 42%: Sticky Borderless Buy-Box */}
            <div className="flex flex-col gap-5 lg:sticky lg:top-[88px]">
              <div>
                <Link
                  to={ROUTES.shop(product.createdBy.id)}
                  className="mb-1 inline-block text-[13.5px] font-medium text-ink-muted hover:text-ink hover:underline"
                >
                  {product.createdBy.name}
                </Link>
                <h1 className="m-0 text-[28px] font-semibold leading-[1.18] tracking-[-0.02em] text-balance text-ink">
                  {resolvedProduct.name}
                </h1>
                {resolvedProduct.isFallbackNotice && (
                  <div className="mt-1.5 text-[12.5px] text-ink-muted">{t.missingTranslationNotice}</div>
                )}
              </div>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="tabular-price text-[22px] font-semibold tracking-[-0.015em] text-ink">
                  {formatVND(selectedSku?.price ?? product.basePrice)}
                </span>
                {product.virtualPrice > (selectedSku?.price ?? product.basePrice) && (
                  <span className="tabular-price text-[14.5px] text-ink-muted line-through">
                    {formatVND(product.virtualPrice)}
                  </span>
                )}
              </div>

              <VariantMatrixPicker
                product={product}
                selectedByVariant={selectedByVariant}
                onSelectOption={handleSelectOption}
              />

              {/* Restrained stock messaging (hidden if > 6, subtle warning if 1..6, muted if 0) */}
              {selectedSku && stock > 0 && stock <= 6 && (
                <div className="text-[13.5px] font-medium text-warning">
                  {t.lowStockNotice.replace('{stock}', String(stock))}
                </div>
              )}
              {isOutOfStock && <div className="text-[13.5px] text-ink-muted">{t.outOfStockNotice}</div>}

              <div className="flex items-center gap-3 pt-1">
                <QuantityStepper
                  value={quantity}
                  min={1}
                  max={Math.max(1, stock)}
                  disabled={isOutOfStock}
                  onChange={setQuantity}
                />
                <Button
                  fullWidth
                  isLoading={addMutation.isPending}
                  disabled={isOutOfStock}
                  onClick={handleAddToCart}
                >
                  {isOutOfStock ? t.outOfStockCta : t.addToCart}
                </Button>
              </div>

              <details className="border-t border-b border-border py-4" open>
                <summary className="flex cursor-pointer list-none items-center justify-between text-[14.5px] font-semibold text-ink select-none [&::-webkit-details-marker]:hidden">
                  <span>{t.specsAccordionTitle}</span>
                  <ChevronDown className="details-chevron size-4 text-ink-muted" aria-hidden="true" />
                </summary>
                <div className="details-content mt-3 flex flex-col gap-2.5 text-[14px] leading-relaxed text-ink-muted">
                  {resolvedProduct.description && <p className="m-0 max-w-[65ch]">{resolvedProduct.description}</p>}
                  <div>
                    {t.brandTextLabel}: <strong className="font-semibold text-ink">{resolvedBrand.name}</strong>
                  </div>
                  {product.categories.length > 0 && (
                    <div>
                      {t.categoriesLabel}:{' '}
                      <strong className="font-semibold text-ink">
                        {product.categories
                          .map((cat) => resolveTranslation(cat.categoryTranslations, cat.name, '', lang).name)
                          .join(', ')}
                      </strong>
                    </div>
                  )}
                  {selectedSku && (
                    <div>
                      {t.skuCodeLabel}:{' '}
                      <span className="font-mono text-[13px] font-medium text-ink">
                        SKU-{selectedSku.id}
                        {selectedSku.value ? ` (${selectedSku.value})` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </details>
            </div>
          </div>
        )}
      </Gate>

      {product && !isOutOfStock && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-border bg-surface-elevated px-4 py-3 lg:hidden">
          <span className="tabular-price text-[16px] font-semibold text-ink">
            {formatVND(selectedSku?.price ?? product.basePrice)}
          </span>
          <Button size="sm" isLoading={addMutation.isPending} onClick={handleAddToCart}>
            {t.addToCart}
          </Button>
        </div>
      )}
    </div>
  )
}
