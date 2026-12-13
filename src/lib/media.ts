import type { ProductListItem } from '@/contracts/catalog.contract'
import { isColorVariant } from './sku'

export const HERO_EDITORIAL_BANNER = '/images/studio/hero-iphone-editorial.jpg'

const PLACEHOLD_CO_HOST = 'placehold.co'

function normalizeHint(raw: string): string {
  let decoded = raw
  try {
    decoded = decodeURIComponent(raw)
  } catch {
    // Keep raw string if URI decoding fails
  }
  return decoded.replace(/\+/g, ' ').toLowerCase()
}

export function resolveStudioFallback(hint?: string): string {
  const text = normalizeHint(hint ?? '')

  // 1. Smartwatch (must precede "galaxy" check)
  if (text.includes('watch')) {
    if (text.includes('leather')) {
      return '/images/studio/watch-leather.jpg'
    }
    return '/images/studio/watch-sport.jpg'
  }

  // 2. Backpack
  if (text.includes('backpack')) {
    if (text.includes('olive')) {
      return '/images/studio/backpack-olive.jpg'
    }
    return '/images/studio/backpack-black.jpg'
  }

  // 3. Nike Air Force 1 (primary White, 2nd photo / Black colorway -> Black)
  if (text.includes('af1') || text.includes('air force')) {
    if (text.includes('black') || text.includes('af1 2')) {
      return '/images/studio/af1-black.jpg'
    }
    return '/images/studio/af1-white.jpg'
  }

  // 4. iPhone 16 Pro (primary Black, 2nd photo / Titanium colorway -> Titanium)
  if (text.includes('iphone')) {
    if (text.includes('titanium') || text.includes('ti ') || text.includes('pro 2') || text.endsWith(' ti')) {
      return '/images/studio/iphone-titanium.jpg'
    }
    return '/images/studio/iphone-black.jpg'
  }

  // 5. Uniqlo Supima / Dry Tee (primary White, Navy colorway -> Navy)
  if (text.includes('supima') || text.includes('uniqlo') || text.includes('tee')) {
    if (text.includes('navy')) {
      return '/images/studio/tee-navy.jpg'
    }
    return '/images/studio/tee-white.jpg'
  }

  // 6. Sony WH-1000XM5 (primary Black, Silver colorway -> Silver)
  if (text.includes('xm5') || text.includes('sony') || text.includes('headphone')) {
    if (text.includes('silver')) {
      return '/images/studio/sony-silver.jpg'
    }
    return '/images/studio/sony.jpg'
  }

  // 7. MacBook Air M3
  if (text.includes('macbook') || text.includes('laptop')) {
    return '/images/studio/macbook.jpg'
  }

  // 8. Samsung Galaxy S25 Ultra
  if (text.includes('s25') || text.includes('galaxy')) {
    return '/images/studio/galaxy.jpg'
  }

  // 9. Apple MagSafe Clear Case
  if (text.includes('magsafe') || text.includes('case')) {
    return '/images/studio/case.jpg'
  }

  return '/images/studio/iphone-titanium.jpg'
}

export function resolveProductImage(rawUrl: string | null | undefined, hint?: string): string {
  if (!rawUrl) {
    return resolveStudioFallback(hint)
  }
  if (rawUrl.includes(PLACEHOLD_CO_HOST)) {
    return resolveStudioFallback(`${rawUrl} ${hint ?? ''}`)
  }
  return rawUrl
}

export function resolveColorwayPreviewSrc(product: ProductListItem, option: string): string {
  return resolveStudioFallback(`${product.name} ${option}`)
}

export function resolveCardSecondaryImage(product: ProductListItem, primarySrc: string): string | null {
  const secondRaw = product.images[1]
  if (secondRaw) {
    const resolvedSecond = resolveProductImage(secondRaw, `${product.name} ${secondRaw}`)
    if (resolvedSecond !== primarySrc) {
      return resolvedSecond
    }
  }

  const firstRaw = product.images[0] ?? ''
  const isDevPlaceholder = !firstRaw || firstRaw.includes(PLACEHOLD_CO_HOST)
  if (isDevPlaceholder) {
    const visualVariant = product.variants.find((v) => isColorVariant(v.value) && v.options.length >= 2)
    if (visualVariant) {
      for (const option of visualVariant.options) {
        const candidate = resolveStudioFallback(`${product.name} ${option}`)
        if (candidate !== primarySrc) {
          return candidate
        }
      }
    }
  }

  return null
}
