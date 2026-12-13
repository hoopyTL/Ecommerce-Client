import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import { useTheme } from '@/app/providers/theme-context'
import type { Brand, ProductListItem } from '@/contracts/catalog.contract'
import { formatVND } from '@/lib/format'
import { resolveTranslation } from '@/lib/i18n'
import { resolveProductImage } from '@/lib/media'
import { ROUTES } from '@/lib/routes'

export interface CraftBentoSectionProps {
  products: ProductListItem[]
  totalItems: number
  brands: Brand[]
}

function IsometricWireframeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hoveredRef = useRef(false)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let angle = 0.55
    let rafId = 0

    // Unit cube vertices for clean CAD architectural prism
    const vertices: Array<[number, number, number]> = [
      [-1, -1.2, -1],
      [1, -1.2, -1],
      [1, 1.2, -1],
      [-1, 1.2, -1],
      [-1, -1.2, 1],
      [1, -1.2, 1],
      [1, 1.2, 1],
      [-1, 1.2, 1],
    ]
    const edges: Array<[number, number]> = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ]

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth || 320
      const h = canvas.clientHeight || 220
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const strokeColor = theme === 'dark' ? 'rgba(255,255,255,0.28)' : 'rgba(17,17,17,0.22)'
      const accentStroke = theme === 'dark' ? 'rgba(255,255,255,0.52)' : 'rgba(17,17,17,0.45)'

      const cx = w * 0.68
      const cy = h * 0.44
      const scale = Math.min(w, h) * 0.24
      const cosY = Math.cos(angle)
      const sinY = Math.sin(angle)
      const tiltX = 0.36
      const cosX = Math.cos(tiltX)
      const sinX = Math.sin(tiltX)

      const project = ([x, y, z]: [number, number, number]): [number, number] => {
        const rx = x * cosY - z * sinY
        const rz = x * sinY + z * cosY
        const ry = y * cosX - rz * sinX
        return [cx + rx * scale, cy + ry * scale]
      }

      // Outer prism
      ctx.strokeStyle = accentStroke
      ctx.lineWidth = 1.15
      const pts = vertices.map(project)
      ctx.beginPath()
      edges.forEach(([a, b]) => {
        ctx.moveTo(pts[a][0], pts[a][1])
        ctx.lineTo(pts[b][0], pts[b][1])
      })
      ctx.stroke()

      // Inner nested wireframe
      ctx.strokeStyle = strokeColor
      ctx.lineWidth = 0.9
      const innerPts = vertices.map(([x, y, z]) => project([x * 0.56, y * 0.56, z * 0.56]))
      ctx.beginPath()
      edges.forEach(([a, b]) => {
        ctx.moveTo(innerPts[a][0], innerPts[a][1])
        ctx.lineTo(innerPts[b][0], innerPts[b][1])
      })
      ctx.stroke()

      if (!reducedMotion) {
        angle += hoveredRef.current ? 0.012 : 0.0045
        rafId = requestAnimationFrame(draw)
      }
    }

    draw()
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      onMouseEnter={() => {
        hoveredRef.current = true
      }}
      onMouseLeave={() => {
        hoveredRef.current = false
      }}
      className="size-full block"
    />
  )
}

export function CraftBentoSection({ products, totalItems, brands }: CraftBentoSectionProps) {
  const { lang, t } = useI18n()

  const { hardwareProduct, fashionProduct } = useMemo(() => {
    const hw =
      products.find((p) => /macbook|galaxy s25|iphone|sony/i.test(p.name)) ?? products[0] ?? null
    const fa =
      products.find((p) => p.id !== hw?.id && /nike|air force|uniqlo|balo|backpack/i.test(p.name)) ??
      products.find((p) => p.id !== hw?.id) ??
      products[1] ??
      null
    return { hardwareProduct: hw, fashionProduct: fa }
  }, [products])

  const hwTxt = hardwareProduct
    ? resolveTranslation(hardwareProduct.productTranslations, hardwareProduct.name, '', lang)
    : null
  const faTxt = fashionProduct
    ? resolveTranslation(fashionProduct.productTranslations, fashionProduct.name, '', lang)
    : null

  return (
    <section className="mx-auto max-w-[1320px] border-t border-border px-4 py-20 sm:px-6 lg:py-24">
      <h2 className="m-0 mb-10 text-[clamp(30px,4vw,52px)] font-extrabold leading-[1.04] tracking-[-0.035em] text-ink">
        {t.bentoCraftTitle}
      </h2>

      {/* Asymmetric 3-Tile Engineering Bento (Material Flask 12-col x 2-row geometry) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:grid-rows-[minmax(270px,320px)_minmax(270px,320px)]">
        {/* Tile 1: Tall Left (7 cols x 2 rows) */}
        <Link
          to={hardwareProduct ? ROUTES.productDetail(hardwareProduct.id) : ROUTES.products}
          className="bento-tile group relative flex min-h-[340px] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-bg lg:col-span-7 lg:row-span-2"
        >
          <div className="studio-media flex-1 w-full">
            <img
              src={
                hardwareProduct
                  ? resolveProductImage(hardwareProduct.images[0], hardwareProduct.name)
                  : '/images/studio/macbook.jpg'
              }
              alt={hwTxt?.name || t.bentoTile1Label}
              loading="lazy"
              className="bento-tile-img size-full object-cover object-center"
            />
          </div>
          <div className="flex items-end justify-between gap-4 border-t border-border bg-bg px-5 py-4">
            <div className="min-w-0">
              <div className="text-[12.5px] font-medium text-ink-muted">{t.bentoTile1Label}</div>
              <div className="mt-0.5 truncate text-[17px] font-semibold text-ink">
                {hwTxt?.name ?? t.bentoTile1Label}
              </div>
            </div>
            {hardwareProduct && (
              <span className="tabular-price shrink-0 text-[16px] font-semibold text-ink">
                {formatVND(hardwareProduct.basePrice)}
              </span>
            )}
          </div>
        </Link>

        {/* Tile 2: Top Right (5 cols x 1 row) */}
        <Link
          to={fashionProduct ? ROUTES.productDetail(fashionProduct.id) : ROUTES.products}
          className="bento-tile group relative flex min-h-[280px] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-bg lg:col-span-5"
        >
          <div className="studio-media flex-1 w-full">
            <img
              src={
                fashionProduct
                  ? resolveProductImage(fashionProduct.images[0], fashionProduct.name)
                  : '/images/studio/af1-white.jpg'
              }
              alt={faTxt?.name || t.bentoTile2Label}
              loading="lazy"
              className="bento-tile-img size-full object-cover object-center"
            />
          </div>
          <div className="flex items-end justify-between gap-4 border-t border-border bg-bg px-5 py-3.5">
            <div className="min-w-0">
              <div className="text-[12px] font-medium text-ink-muted">{t.bentoTile2Label}</div>
              <div className="mt-0.5 truncate text-[15.5px] font-semibold text-ink">
                {faTxt?.name ?? t.bentoTile2Label}
              </div>
            </div>
            {fashionProduct && (
              <span className="tabular-price shrink-0 text-[15px] font-semibold text-ink">
                {formatVND(fashionProduct.basePrice)}
              </span>
            )}
          </div>
        </Link>

        {/* Tile 3: Bottom Right (5 cols x 1 row) — Wireframe Architectural Canvas (No 3rd competing photo!) */}
        <Link
          to={ROUTES.products}
          className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface p-6 transition-[border-color] duration-200 hover:border-border-strong lg:col-span-5"
        >
          <div className="pointer-events-none absolute inset-0">
            <IsometricWireframeCanvas />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold text-ink-muted">{t.bentoTile3Title}</span>
            <ArrowUpRight
              className="size-4 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 flex items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[34px] font-bold leading-none tracking-[-0.03em] text-ink">
                {totalItems}+
              </div>
              <div className="mt-1.5 text-[13.5px] text-ink-muted">{t.bentoTile3MetricLabel}</div>
            </div>

            <span className="rounded-full border border-border-strong bg-bg/90 px-3 py-1 font-mono text-[12px] font-medium text-ink">
              {brands.length} {t.bentoTile3BrandsLabel}
            </span>
          </div>
        </Link>
      </div>
    </section>
  )
}
