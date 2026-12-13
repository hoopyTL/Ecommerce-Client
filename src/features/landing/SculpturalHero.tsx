import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowDownRight } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { Brand, ProductListItem } from '@/contracts/catalog.contract'
import { cn } from '@/lib/cn'
import { formatVND } from '@/lib/format'
import { localizeOptionLabel, resolveTranslation } from '@/lib/i18n'
import {
  HERO_EDITORIAL_BANNER,
  resolveColorwayPreviewSrc,
  resolveProductImage,
  resolveStudioFallback,
} from '@/lib/media'
import { ROUTES } from '@/lib/routes'
import { getColorSwatchHex, isColorVariant } from '@/lib/sku'
import { getButtonClassName } from '@/ui/button-styles'

export interface SculpturalHeroProps {
  products: ProductListItem[]
  brandsMap: Map<number, Brand>
  selectedFinishKey?: string
  onSelectFinishKey?: (key: string) => void
}

function pickHeroFlagship(products: ProductListItem[]): ProductListItem | null {
  if (products.length === 0) return null
  // Prefer iconic multi-colorway hardware (iPhone / Sony / Air Force 1) as sculptural hero subject
  const preferred = products.find((p) => /iphone/i.test(p.name) && p.variants.some((v) => isColorVariant(v.value)))
  if (preferred) return preferred
  const withMultiColor = products.find((p) => {
    const cv = p.variants.find((v) => isColorVariant(v.value))
    return cv && cv.options.length >= 2
  })
  return withMultiColor ?? products[0]
}

export function SculpturalHero({ products, brandsMap }: SculpturalHeroProps) {
  const { lang, t } = useI18n()
  const stageRef = useRef<HTMLDivElement>(null)

  const heroProduct = useMemo(() => pickHeroFlagship(products), [products])
  const colorVariant = useMemo(
    () => heroProduct?.variants.find((v) => isColorVariant(v.value)) ?? null,
    [heroProduct],
  )

  const finishOptions = useMemo(() => {
    if (colorVariant && colorVariant.options.length >= 2) {
      return colorVariant.options.slice(0, 3)
    }
    return []
  }, [colorVariant])

  const [activeOption, setActiveOption] = useState<string>('')
  const [fallbackSrc, setFallbackSrc] = useState<string | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 0 })

  useEffect(() => {
    setFallbackSrc(null)
    setActiveOption(finishOptions[0] ?? '')
  }, [heroProduct?.id, finishOptions])

  const heroImageSrc = useMemo(() => {
    if (fallbackSrc) return fallbackSrc
    if (!heroProduct) return HERO_EDITORIAL_BANNER
    if (activeOption) {
      return resolveColorwayPreviewSrc(heroProduct, activeOption)
    }
    return resolveProductImage(heroProduct.images[0], heroProduct.name)
  }, [heroProduct, activeOption, fallbackSrc])

  const productText = heroProduct
    ? resolveTranslation(heroProduct.productTranslations, heroProduct.name, '', lang)
    : null
  const brand = heroProduct ? brandsMap.get(heroProduct.brandId) : undefined
  const brandName = brand
    ? resolveTranslation(brand.brandTranslations, brand.name, '', lang).name
    : undefined

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({
      rx: -ny * 7,
      ry: nx * 9,
      sx: -nx * 18,
    })
  }

  const resetTilt = () => setTilt({ rx: 0, ry: 0, sx: 0 })

  return (
    <section className="relative overflow-hidden border-b border-border bg-bg">
      {/* Subtle architectural topographic contours + micro-grain */}
      <div className="architectural-grain pointer-events-none absolute inset-0 opacity-[0.03]" aria-hidden="true" />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 760"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 size-full text-ink opacity-[0.045] dark:opacity-[0.07]"
      >
        <path
          d="M-80 620C180 510 380 540 620 430C860 320 1090 190 1520 260"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M-80 540C200 430 420 460 660 350C900 240 1130 110 1520 180"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M-80 460C220 350 460 380 700 270C940 160 1170 40 1520 100"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M-80 700C160 590 360 620 600 510C840 400 1070 270 1520 340"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      <div className="relative mx-auto grid min-h-[min(78vh,680px)] max-w-[1320px] grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14 lg:py-12">
        {/* Left: Monumental Borderless Typography (Zero Box, Zero Eyebrow Pill) */}
        <div className="flex max-w-[560px] flex-col items-start">
          <h1 className="m-0 text-[clamp(36px,4.9vw,64px)] font-extrabold leading-[1.12] tracking-[-0.035em] text-balance text-ink">
            {t.sculpturalHeroTitle}
          </h1>

          <p className="mt-5 mb-0 max-w-[44ch] text-[16px] sm:text-[17.5px] leading-[1.6] text-ink-muted">
            {t.sculpturalHeroSub}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link to={ROUTES.products} className={getButtonClassName({ variant: 'primary' })}>
              {t.sculpturalHeroPrimaryCta}
            </Link>
            <a
              href="#studio-configurator"
              className={getButtonClassName({ variant: 'secondary' })}
            >
              <span>{t.sculpturalHeroSecondaryCta}</span>
              <ArrowDownRight className="size-4 stroke-[1.75]" aria-hidden="true" />
            </a>
          </div>

          {heroProduct && productText && (
            <div className="mt-8 flex w-full flex-col gap-1 border-t border-border pt-4 text-[13.5px] sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-5">
              <Link
                to={ROUTES.productDetail(heroProduct.id)}
                className="font-semibold text-ink hover:underline"
              >
                {productText.name}
              </Link>
              <div className="flex items-baseline gap-4">
                {brandName && <span className="text-ink-muted">{brandName}</span>}
                <span className="tabular-price font-semibold text-ink">
                  {formatVND(heroProduct.basePrice)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Sculptural Studio Stage with 3D Micro-Tilt + Floating Frosted Finish Dock */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          className="flex flex-col items-center"
          style={{ perspective: '1200px' }}
        >
          <div className="relative w-full max-w-[440px]">
            <Link
              to={heroProduct ? ROUTES.productDetail(heroProduct.id) : ROUTES.products}
              className="block"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 260ms var(--ease-out)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="studio-media studio-stage-hero aspect-[4/3.8] w-full rounded-[var(--radius-lg)] border border-border">
                <img
                  key={heroImageSrc}
                  src={heroImageSrc}
                  alt={productText?.name || 'Vendora flagship'}
                  onError={() => {
                    const fb = resolveStudioFallback(heroProduct?.name)
                    if (heroImageSrc !== fb) {
                      setFallbackSrc(fb)
                    }
                  }}
                  className="animate-stage-fade !size-full !object-contain object-center p-4"
                />
              </div>
            </Link>

            {/* Physical Grounding Floor Shadow */}
            <div
              aria-hidden="true"
              className="mx-auto mt-2 h-3.5 w-[58%] rounded-full bg-black/15 blur-xl dark:bg-black/45"
              style={{
                transform: `translateX(${tilt.sx}px)`,
                transition: 'transform 260ms var(--ease-out)',
              }}
            />
          </div>

          {/* Floating Frosted Finish Radio Dock (Material Flask signature control) */}
          {finishOptions.length >= 2 && (
            <div
              role="radiogroup"
              aria-label={colorVariant ? colorVariant.value : 'Finish'}
              className="mt-3 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-border-strong bg-bg/90 p-1.5 backdrop-blur-md shadow-[var(--shadow-overlay)]"
            >
              {finishOptions.map((opt) => {
                const checked = activeOption === opt
                const label = localizeOptionLabel(opt, lang)
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => {
                      setFallbackSrc(null)
                      setActiveOption(opt)
                    }}
                    className={cn(
                      'inline-flex min-h-[36px] items-center gap-2 rounded-full px-4 text-[13px] font-medium transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] cursor-pointer border',
                      checked
                        ? 'border-border-strong bg-surface font-semibold text-ink'
                        : 'border-transparent text-ink-muted hover:text-ink',
                    )}
                  >
                    <span
                      className="size-3 rounded-full border border-black/20 dark:border-white/30"
                      style={{ backgroundColor: getColorSwatchHex(opt) }}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
