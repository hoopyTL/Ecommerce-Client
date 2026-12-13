import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/app/providers/auth-context'
import { useCartDrawer } from '@/app/providers/cart-drawer-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { ProductListItem } from '@/contracts/catalog.contract'
import { useCartMutations } from '@/features/cart/useCart'
import { useProductDetail } from '@/features/catalog/useCatalog'
import { cn } from '@/lib/cn'
import { formatPriceDelta, formatVND } from '@/lib/format'
import { localizeOptionLabel, localizeVariantLabel, resolveTranslation } from '@/lib/i18n'
import { resolveColorwayPreviewSrc, resolveProductImage } from '@/lib/media'
import { ROUTES } from '@/lib/routes'
import {
  findMatchingSku,
  getColorSwatchHex,
  getInitialSelectedOptions,
  getLowestSkuPrice,
  isColorVariant,
  isOptionInStock,
} from '@/lib/sku'
import { Button } from '@/ui/Button'

export interface StudioQuickOrderProps {
  products: ProductListItem[]
}

export function StudioQuickOrder({ products }: StudioQuickOrderProps) {
  const { lang, t } = useI18n()
  const { isAuthenticated } = useAuth()
  const { openDrawer } = useCartDrawer()
  const { addMutation } = useCartMutations()
  const navigate = useNavigate()
  const location = useLocation()

  const candidates = useMemo(() => {
    const configurable = products.filter((p) => p.variants.length > 0)
    const pool = configurable.length > 0 ? configurable : products
    const prioritized = [...pool].sort((a, b) => {
      const score = (p: ProductListItem) =>
        /iphone/i.test(p.name) ? 3 : /watch/i.test(p.name) ? 2 : /air force|sony/i.test(p.name) ? 1 : 0
      return score(b) - score(a)
    })
    return prioritized.slice(0, 3)
  }, [products])

  const [selectedProductIdx, setSelectedProductIdx] = useState(0)
  const safeIdx = candidates.length > 0 ? selectedProductIdx % candidates.length : 0
  const activeSummary = candidates[safeIdx] ?? null

  const detailQuery = useProductDetail(activeSummary?.id ?? null)
  const detail = detailQuery.data

  const [selectedByVariant, setSelectedByVariant] = useState<Record<string, string>>({})

  useEffect(() => {
    if (detail) {
      setSelectedByVariant(getInitialSelectedOptions(detail.variants, detail.skus))
    }
  }, [detail])

  const selectedSku = useMemo(() => {
    if (!detail) return null
    return findMatchingSku(detail.variants, detail.skus, selectedByVariant)
  }, [detail, selectedByVariant])

  const lowestSkuPrice = useMemo(() => {
    if (!detail) return activeSummary?.basePrice ?? 0
    return getLowestSkuPrice(detail.skus, detail.basePrice)
  }, [detail, activeSummary])

  const variants = detail?.variants ?? activeSummary?.variants ?? []
  const colorVariant = variants.find((v) => isColorVariant(v.value))
  const secondaryVariant = variants.find((v) => !isColorVariant(v.value))

  const activeColorOption = colorVariant ? selectedByVariant[colorVariant.value] : undefined
  const activeSecondaryIdx = secondaryVariant
    ? Math.max(0, secondaryVariant.options.indexOf(selectedByVariant[secondaryVariant.value] ?? ''))
    : 1

  // Subtle scale-reactive preview (Material Flask #order signature detail)
  const previewScale = activeSecondaryIdx === 0 ? 0.96 : activeSecondaryIdx >= 2 ? 1.03 : 1

  const previewSrc = useMemo(() => {
    if (!activeSummary) return '/images/studio/iphone-titanium.jpg'
    if (activeColorOption) {
      return resolveColorwayPreviewSrc(activeSummary, activeColorOption)
    }
    if (selectedSku?.image) {
      return resolveProductImage(selectedSku.image, `${activeSummary.name} ${selectedSku.value}`)
    }
    return resolveProductImage(activeSummary.images[0], activeSummary.name)
  }, [activeSummary, activeColorOption, selectedSku])

  const productText = activeSummary
    ? resolveTranslation(
        detail?.productTranslations ?? activeSummary.productTranslations,
        activeSummary.name,
        '',
        lang,
      )
    : null
  const brandLabel = detail?.brand
    ? resolveTranslation(detail.brand.brandTranslations, detail.brand.name, '', lang).name
    : '—'

  const activePrice = selectedSku?.price ?? activeSummary?.basePrice ?? 0
  const virtualPrice = detail?.virtualPrice ?? activeSummary?.virtualPrice ?? 0
  const hasSale = virtualPrice > activePrice && activePrice > 0
  const isOutOfStock = Boolean(detail && (!selectedSku || selectedSku.stock <= 0))

  const handleAddToBag = async () => {
    if (!detail || !selectedSku || isOutOfStock) return
    if (!isAuthenticated) {
      const returnTo = encodeURIComponent(`${location.pathname}${location.search}`)
      navigate(`${ROUTES.login}?returnTo=${returnTo}`)
      return
    }
    try {
      await addMutation.mutateAsync({ skuId: selectedSku.id, quantity: 1 })
      openDrawer()
    } catch {
      // Error toast emitted by useCartMutations
    }
  }

  if (!activeSummary || !productText) {
    return null
  }

  return (
    <section
      id="studio-configurator"
      className="mx-auto max-w-[1320px] border-t border-border px-4 py-16 sm:px-6 lg:py-24"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="m-0 text-[clamp(28px,3.8vw,46px)] font-extrabold leading-[1.1] tracking-[-0.03em] text-ink">
          {t.quickOrderTitle}
        </h2>

        {candidates.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {candidates.map((item, idx) => {
              const name = resolveTranslation(item.productTranslations, item.name, '', lang).name
              const active = idx === safeIdx
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedProductIdx(idx)}
                  className={cn(
                    'min-h-[38px] rounded-full border px-4 text-[13px] font-medium transition-[border-color,background-color,color] duration-150 cursor-pointer',
                    active
                      ? 'border-ink bg-primary font-semibold text-on-primary'
                      : 'border-border-strong bg-bg text-ink hover:border-ink hover:bg-surface',
                  )}
                >
                  {name}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Borderless 1.05fr / 0.95fr Studio Configurator (balanced framing, zero vertical void) */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14">
        {/* Left: Scale-Reactive Optically Centered Studio Preview */}
        <div className="studio-media studio-stage-hero relative flex aspect-[4/3.6] max-h-[480px] w-full items-center justify-center overflow-hidden rounded-[var(--radius-lg)] border border-border p-6">
          <img
            key={previewSrc}
            src={previewSrc}
            alt={productText.name}
            style={{
              transform: `scale(${previewScale})`,
              transition: 'transform 360ms var(--ease-out)',
            }}
            className="animate-stage-fade !h-full !w-full !object-contain object-center"
          />
        </div>

        {/* Right: Borderless Configuration Panel */}
        <div className="flex flex-col gap-6">
          <div>
            <Link
              to={ROUTES.productDetail(activeSummary.id)}
              className="text-[clamp(24px,2.8vw,34px)] font-bold leading-[1.14] tracking-[-0.025em] text-ink hover:underline"
            >
              {productText.name}
            </Link>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <span className="tabular-price text-[24px] font-semibold text-ink">
                {formatVND(activePrice)}
              </span>
              {hasSale && (
                <span className="tabular-price text-[14px] text-ink-muted line-through">
                  {formatVND(virtualPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Colorway Pills */}
          {colorVariant && colorVariant.options.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <div className="text-[13px] font-medium text-ink-muted">
                {localizeVariantLabel(colorVariant.value, lang)}:{' '}
                <span className="font-semibold text-ink">
                  {activeColorOption ? localizeOptionLabel(activeColorOption, lang) : ''}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {colorVariant.options.map((opt) => {
                  const selected = activeColorOption === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setSelectedByVariant((prev) => ({ ...prev, [colorVariant.value]: opt }))
                      }
                      className={cn(
                        'inline-flex min-h-[44px] items-center gap-2.5 rounded-full border px-4 text-[13.5px] font-medium transition-[border-color,background-color,transform] duration-150 active:scale-[0.97] cursor-pointer',
                        selected
                          ? 'border-[1.5px] border-ink bg-surface font-semibold text-ink'
                          : 'border-border-strong bg-bg text-ink hover:border-ink hover:bg-surface/60',
                      )}
                    >
                      <span
                        className="size-3 rounded-full border border-black/20 dark:border-white/30"
                        style={{ backgroundColor: getColorSwatchHex(opt) }}
                        aria-hidden="true"
                      />
                      <span>{localizeOptionLabel(opt, lang)}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Secondary Storage / Size Pills with Apple Price Delta & OOS Slash */}
          {secondaryVariant && secondaryVariant.options.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <div className="text-[13px] font-medium text-ink-muted">
                {localizeVariantLabel(secondaryVariant.value, lang)}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {secondaryVariant.options.map((opt) => {
                  const variantIndex = variants.findIndex((v) => v.value === secondaryVariant.value)
                  const selected = selectedByVariant[secondaryVariant.value] === opt
                  const inStock = detail
                    ? isOptionInStock(detail.variants, detail.skus, selectedByVariant, variantIndex, opt)
                    : true
                  const probeSku = detail
                    ? findMatchingSku(detail.variants, detail.skus, {
                        ...selectedByVariant,
                        [secondaryVariant.value]: opt,
                      })
                    : null
                  const delta = probeSku ? probeSku.price - lowestSkuPrice : 0

                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setSelectedByVariant((prev) => ({ ...prev, [secondaryVariant.value]: opt }))
                      }
                      className={cn(
                        'inline-flex min-h-[46px] flex-col items-center justify-center rounded-[var(--radius-sm)] border px-4 py-1.5 text-[13.5px] font-medium transition-[border-color,background-color,transform] duration-150 active:scale-[0.97] cursor-pointer',
                        selected
                          ? 'border-[1.5px] border-ink bg-surface font-semibold text-ink'
                          : 'border-border-strong bg-bg text-ink hover:border-ink',
                        !inStock && 'oos-slash opacity-55',
                      )}
                    >
                      <span>{localizeOptionLabel(opt, lang)}</span>
                      {delta > 0 && (
                        <span className="tabular-price text-[11px] font-normal text-ink-muted">
                          {formatPriceDelta(delta)}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* 3-Row Hairline Spec List */}
          <dl className="m-0 divide-y divide-border border-y border-border text-[14px]">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-ink-muted">{t.quickOrderSpecShop}</dt>
              <dd className="m-0 font-medium text-ink">
                {detail?.createdBy ? (
                  <Link to={ROUTES.shop(detail.createdBy.id)} className="hover:underline">
                    {detail.createdBy.name}
                  </Link>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-ink-muted">{t.quickOrderSpecBrand}</dt>
              <dd className="m-0 font-medium text-ink">{brandLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-ink-muted">{t.quickOrderSpecPayment}</dt>
              <dd className="m-0 font-medium text-ink">{t.quickOrderSpecPaymentVal}</dd>
            </div>
          </dl>

          {/* Direct Add-to-Bag Primary Pill CTA */}
          <div className="pt-1">
            <Button
              fullWidth
              disabled={!detail || isOutOfStock}
              isLoading={addMutation.isPending}
              onClick={() => void handleAddToBag()}
            >
              {isOutOfStock
                ? t.outOfStockCta
                : `${t.quickOrderAddPrefix} — ${formatVND(activePrice)}`}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
