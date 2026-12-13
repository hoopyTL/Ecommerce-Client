import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useI18n } from '@/app/providers/i18n-context'
import type { Brand, ProductListItem } from '@/contracts/catalog.contract'
import { getProductDetail } from '@/features/catalog/catalog.api'
import { cn } from '@/lib/cn'
import { formatVND } from '@/lib/format'
import { localizeOptionLabel, resolveTranslation } from '@/lib/i18n'
import {
  resolveCardSecondaryImage,
  resolveColorwayPreviewSrc,
  resolveProductImage,
  resolveStudioFallback,
} from '@/lib/media'
import { ROUTES } from '@/lib/routes'
import { getColorSwatchHex, isColorVariant } from '@/lib/sku'

export interface ProductCardProps {
  product: ProductListItem
  brandsMap?: Map<number, Brand>
  index?: number
}

export function ProductCard({ product, brandsMap, index = 0 }: ProductCardProps) {
  const { lang, t } = useI18n()
  const queryClient = useQueryClient()
  const txt = resolveTranslation(product.productTranslations, product.name, '', lang)

  const handlePrefetchDetail = useCallback(() => {
    void queryClient.prefetchQuery({
      queryKey: ['product', lang, product.id],
      queryFn: () => getProductDetail(product.id),
      staleTime: 60_000,
    })
  }, [queryClient, lang, product.id])

  const brandEntity = brandsMap?.get(product.brandId)
  const brandLabel = brandEntity
    ? resolveTranslation(brandEntity.brandTranslations, brandEntity.name, '', lang).name
    : undefined

  const colorVariant = product.variants.find((variant) => isColorVariant(variant.value))
  const primaryImage = product.images[0]
  const primaryHint = `${product.name} ${primaryImage ?? ''}`
  const basePrimarySrc = resolveProductImage(primaryImage, primaryHint)
  const computedSecondarySrc = resolveCardSecondaryImage(product, basePrimarySrc)

  const [primarySrc, setPrimarySrc] = useState(basePrimarySrc)
  const [secondarySrc, setSecondarySrc] = useState(computedSecondarySrc ?? '')
  const [hoveredOption, setHoveredOption] = useState<string | null>(null)
  const [pinnedOption, setPinnedOption] = useState<string | null>(null)

  useEffect(() => {
    setPrimarySrc(basePrimarySrc)
    setSecondarySrc(computedSecondarySrc ?? '')
    setHoveredOption(null)
    setPinnedOption(null)
  }, [product.id, basePrimarySrc, computedSecondarySrc])

  const activeOption = hoveredOption ?? pinnedOption
  const activeSwatchSrc = activeOption ? resolveColorwayPreviewSrc(product, activeOption) : ''
  const hasSale = product.virtualPrice > product.basePrice
  const delayMs = Math.min(index, 6) * 35

  return (
    <article
      className="group flex flex-col text-left animate-card-enter"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <Link
        to={ROUTES.productDetail(product.id)}
        onMouseEnter={handlePrefetchDetail}
        onFocus={handlePrefetchDetail}
        className="block"
      >
        <div
          className="studio-media card-hover-media mb-3 aspect-[4/5] rounded-[var(--radius-xs)]"
          data-swatch-active={activeOption ? 'true' : undefined}
        >
          <img
            src={primarySrc}
            alt={txt.name}
            loading="lazy"
            className="img-primary"
            onError={() => {
              const fallback = resolveStudioFallback(primaryHint)
              if (primarySrc !== fallback) {
                setPrimarySrc(fallback)
              }
            }}
          />
          {secondarySrc && (
            <img
              src={secondarySrc}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="img-secondary"
              onError={() => {
                setSecondarySrc('')
              }}
            />
          )}
          <img
            src={activeSwatchSrc || primarySrc}
            alt=""
            aria-hidden="true"
            className={cn(
              'img-swatch-preview',
              activeOption && activeSwatchSrc ? 'opacity-100' : 'opacity-0',
            )}
          />
        </div>
      </Link>

      {colorVariant && colorVariant.options.length > 0 && (
        <div className="mb-2 flex min-h-4 items-center gap-2">
          {colorVariant.options.map((opt) => {
            const displayOpt = localizeOptionLabel(opt, lang)
            const isSelected = activeOption === opt
            return (
              <button
                key={opt}
                type="button"
                title={displayOpt}
                aria-label={`${txt.name} — ${displayOpt}`}
                aria-pressed={pinnedOption === opt}
                onMouseEnter={() => setHoveredOption(opt)}
                onMouseLeave={() => setHoveredOption(null)}
                onFocus={() => setHoveredOption(opt)}
                onBlur={() => setHoveredOption(null)}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setPinnedOption((prev) => (prev === opt ? null : opt))
                }}
                style={{ backgroundColor: getColorSwatchHex(opt) }}
                className={cn(
                  'inline-block size-3.5 rounded-full border border-black/25 dark:border-white/35 cursor-pointer',
                  'transition-[transform,box-shadow] duration-150 ease-[var(--ease-out)] hover:scale-115 active:scale-95',
                  isSelected && 'ring-1 ring-ink ring-offset-2 ring-offset-bg',
                )}
              />
            )
          })}
        </div>
      )}

      <Link
        to={ROUTES.productDetail(product.id)}
        onMouseEnter={handlePrefetchDetail}
        onFocus={handlePrefetchDetail}
        className="flex flex-col text-left"
      >
        <h3 className="m-0 mb-0.5 text-[15px] font-semibold leading-snug text-ink">{txt.name}</h3>

        {brandLabel && <div className="mb-1 text-[13.5px] text-ink-muted">{brandLabel}</div>}

        {txt.isFallbackNotice && (
          <div className="mb-1 text-[12px] text-ink-muted">{t.missingTranslationNotice}</div>
        )}

        <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
          <span className="tabular-price text-[15px] font-semibold text-ink">
            {formatVND(product.basePrice)}
          </span>
          {hasSale && (
            <span className="tabular-price text-[13.5px] text-ink-muted line-through">
              {formatVND(product.virtualPrice)}
            </span>
          )}
        </div>
      </Link>
    </article>
  )
}
