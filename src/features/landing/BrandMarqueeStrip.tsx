import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n-context'
import type { Brand } from '@/contracts/catalog.contract'
import { resolveTranslation } from '@/lib/i18n'
import { ROUTES } from '@/lib/routes'

export interface BrandMarqueeStripProps {
  brands: Brand[]
}

const CURATED_FALLBACK_BRANDS = ['Apple', 'Nike', 'Samsung', 'Sony', 'Uniqlo', 'Adidas', 'Dyson', 'Bose']

export function BrandMarqueeStrip({ brands }: BrandMarqueeStripProps) {
  const { lang } = useI18n()

  const items: Array<{ key: string; label: string; to: string }> =
    brands.length > 0
      ? brands.map((brand) => ({
          key: `brand-${brand.id}`,
          label: resolveTranslation(brand.brandTranslations, brand.name, '', lang).name,
          to: `${ROUTES.products}?brandIds=${brand.id}`,
        }))
      : CURATED_FALLBACK_BRANDS.map((name) => ({
          key: `fallback-${name}`,
          label: name,
          to: `${ROUTES.products}?name=${encodeURIComponent(name)}`,
        }))

  // Repeat items enough times so track exceeds wide viewports seamlessly
  const baseSequence = items.length < 8 ? [...items, ...items, ...items] : items
  const trackItems = [...baseSequence, ...baseSequence]

  return (
    <section
      aria-label="Partner brands"
      className="vendora-marquee-container overflow-hidden border-y border-border bg-surface py-6"
    >
      <div className="vendora-marquee-track items-center gap-12 sm:gap-16">
        {trackItems.map((item, idx) => (
          <Link
            key={`${item.key}-${idx}`}
            to={item.to}
            className="shrink-0 text-[18px] sm:text-[22px] font-bold tracking-[-0.025em] text-ink-muted transition-colors duration-150 hover:text-ink whitespace-nowrap"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </section>
  )
}
