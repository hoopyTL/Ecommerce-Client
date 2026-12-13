import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeftRight, ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { ProductListItem } from '@/contracts/catalog.contract'
import { cn } from '@/lib/cn'
import { formatVND } from '@/lib/format'
import { localizeOptionLabel, resolveTranslation } from '@/lib/i18n'
import { resolveColorwayPreviewSrc } from '@/lib/media'
import { ROUTES } from '@/lib/routes'
import { isColorVariant } from '@/lib/sku'

export interface ColorwayComparatorProps {
  products: ProductListItem[]
}

export function ColorwayComparator({ products }: ColorwayComparatorProps) {
  const { lang, t } = useI18n()
  const wrapRef = useRef<HTMLDivElement>(null)
  const animRef = useRef<number | null>(null)
  const draggingRef = useRef(false)

  const dualColorProducts = useMemo(() => {
    return products
      .filter((p) => {
        const cv = p.variants.find((v) => isColorVariant(v.value))
        return Boolean(cv && cv.options.length >= 2)
      })
      .slice(0, 3)
  }, [products])

  const [productIdx, setProductIdx] = useState(0)
  const [percent, setPercent] = useState(50)

  const safeIdx = dualColorProducts.length > 0 ? productIdx % dualColorProducts.length : 0
  const activeProduct = dualColorProducts[safeIdx] ?? null

  const colorVariant = useMemo(
    () => activeProduct?.variants.find((v) => isColorVariant(v.value)) ?? null,
    [activeProduct],
  )

  const optionA = colorVariant?.options[0] ?? 'Black'
  const optionB = colorVariant?.options[1] ?? 'Titanium'

  const labelA = localizeOptionLabel(optionA, lang)
  const labelB = localizeOptionLabel(optionB, lang)

  const imgA = activeProduct
    ? resolveColorwayPreviewSrc(activeProduct, optionA)
    : '/images/studio/iphone-black.jpg'
  const imgB = activeProduct
    ? resolveColorwayPreviewSrc(activeProduct, optionB)
    : '/images/studio/iphone-titanium.jpg'

  const txt = activeProduct
    ? resolveTranslation(activeProduct.productTranslations, activeProduct.name, t.comparatorSub, lang)
    : { name: 'iPhone 16 Pro', description: t.comparatorSub, isFallbackNotice: false }

  const totalVariantsCount = useMemo(() => {
    if (!activeProduct) return 4
    return activeProduct.variants.reduce((acc, v) => acc * Math.max(1, v.options.length), 1)
  }, [activeProduct])

  const animateTo = useCallback((target: number) => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current)
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPercent(target)
      return
    }
    const startTime = performance.now()
    const duration = 380
    let initial = 50
    setPercent((curr) => {
      initial = curr
      return curr
    })
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - progress, 4)
      setPercent(initial + (target - initial) * eased)
      if (progress < 1) {
        animRef.current = requestAnimationFrame(step)
      } else {
        animRef.current = null
      }
    }
    animRef.current = requestAnimationFrame(step)
  }, [])

  useEffect(() => {
    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current)
      }
    }
  }, [])

  const updateFromClientX = (clientX: number) => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    const next = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
    setPercent(next)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current)
      animRef.current = null
    }
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromClientX(e.clientX)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    updateFromClientX(e.clientX)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setPercent((prev) => Math.max(0, prev - 8))
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      setPercent((prev) => Math.min(100, prev + 8))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setPercent(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setPercent(100)
    }
  }

  const edgeSoftened = percent <= 2 || percent >= 98

  return (
    <section className="mx-auto max-w-[1320px] px-4 py-20 sm:px-6 lg:py-28">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.32fr_1fr] lg:gap-16">
        {/* Left: Interactive Before/After Studio Finish Comparator */}
        <div className="flex flex-col gap-3">
          <div
            ref={wrapRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative aspect-[16/10] w-full select-none overflow-hidden rounded-[var(--radius-lg)] border border-border cursor-ew-resize touch-pan-y"
          >
            {/* Bottom Layer: Finish B */}
            <div className="studio-media absolute inset-0">
              <img src={imgB} alt={`${txt.name} — ${labelB}`} draggable={false} />
            </div>

            {/* Top Layer: Finish A clipped by slider percentage */}
            <div
              className="studio-media absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }}
            >
              <img src={imgA} alt={`${txt.name} — ${labelA}`} draggable={false} />
            </div>

            {/* Subtle Corner Finish Labels */}
            <span
              className={cn(
                'pointer-events-none absolute left-4 bottom-4 rounded-full bg-bg/85 px-3 py-1 text-[12px] font-semibold text-ink backdrop-blur-md transition-opacity duration-200',
                percent < 14 ? 'opacity-0' : 'opacity-100',
              )}
            >
              {labelA}
            </span>
            <span
              className={cn(
                'pointer-events-none absolute right-4 bottom-4 rounded-full bg-bg/85 px-3 py-1 text-[12px] font-semibold text-ink backdrop-blur-md transition-opacity duration-200',
                percent > 86 ? 'opacity-0' : 'opacity-100',
              )}
            >
              {labelB}
            </span>

            {/* Vertical Hairline + Accessible Slider Knob */}
            <div
              role="slider"
              tabIndex={0}
              aria-label={t.comparatorDragLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(percent)}
              onKeyDown={handleKeyDown}
              style={{ left: `${percent}%` }}
              className="absolute inset-y-0 z-10 -translate-x-1/2 focus-visible:outline-none"
            >
              <div className="mx-auto h-full w-[2px] bg-white/90 shadow-xs" />
              <div
                className={cn(
                  'absolute top-1/2 left-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-on-primary shadow-[var(--shadow-overlay)] transition-opacity duration-200',
                  edgeSoftened ? 'opacity-50' : 'opacity-100',
                )}
              >
                <ArrowLeftRight className="size-4" aria-hidden="true" />
              </div>
            </div>
          </div>

          {dualColorProducts.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {dualColorProducts.map((item, idx) => {
                const itemName = resolveTranslation(item.productTranslations, item.name, '', lang).name
                const active = idx === safeIdx
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setProductIdx(idx)
                      animateTo(50)
                    }}
                    className={cn(
                      'min-h-[34px] rounded-full border px-3.5 text-[12.5px] font-medium transition-[border-color,background-color,color] duration-150 cursor-pointer',
                      active
                        ? 'border-ink bg-surface font-semibold text-ink'
                        : 'border-border bg-bg text-ink-muted hover:border-border-strong hover:text-ink',
                    )}
                  >
                    {itemName}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Borderless Editorial Narrative + Segmented Control + Hairline Metrics */}
        <div className="flex flex-col items-start">
          <h2 className="m-0 text-[clamp(30px,4vw,50px)] font-extrabold leading-[1.04] tracking-[-0.035em] text-balance text-ink">
            {t.comparatorTitle}
          </h2>

          <p className="mt-5 mb-0 max-w-[44ch] text-[16px] leading-[1.6] text-ink-muted">
            {t.comparatorSub}
          </p>

          {/* Segmented Pill Control synchronized to slider */}
          <div
            role="tablist"
            aria-label={t.comparatorDragLabel}
            className="mt-7 inline-flex items-center gap-1 rounded-full border border-border bg-surface p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={percent >= 75}
              onClick={() => animateTo(100)}
              className={cn(
                'min-h-[38px] rounded-full px-5 text-[13.5px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer',
                percent >= 75 ? 'bg-primary text-on-primary' : 'text-ink-muted hover:text-ink',
              )}
            >
              {labelA}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={percent <= 25}
              onClick={() => animateTo(0)}
              className={cn(
                'min-h-[38px] rounded-full px-5 text-[13.5px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.97] cursor-pointer',
                percent <= 25 ? 'bg-primary text-on-primary' : 'text-ink-muted hover:text-ink',
              )}
            >
              {labelB}
            </button>
          </div>

          {/* Hairline Metric Footer */}
          <div className="mt-8 grid w-full grid-cols-2 gap-6 border-t border-border pt-6">
            <div>
              <div className="tabular-price text-[26px] sm:text-[30px] font-bold leading-none tracking-[-0.02em] text-ink">
                {activeProduct ? formatVND(activeProduct.basePrice) : '—'}
              </div>
              <div className="mt-2 text-[13px] text-ink-muted">{t.comparatorMetricPrice}</div>
            </div>
            <div>
              <div className="font-mono text-[26px] sm:text-[30px] font-bold leading-none tracking-[-0.02em] text-ink">
                {String(totalVariantsCount).padStart(2, '0')}
              </div>
              <div className="mt-2 text-[13px] text-ink-muted">{t.comparatorMetricOptions}</div>
            </div>
          </div>

          {activeProduct && (
            <Link
              to={ROUTES.productDetail(activeProduct.id)}
              className="mt-7 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink hover:opacity-75 transition-opacity duration-150"
            >
              <span>{t.comparatorViewProduct}</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
