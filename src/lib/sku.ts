import type { ProductSKU, ProductVariant } from '@/contracts/catalog.contract'

export function buildSkuValue(variants: ProductVariant[], selectedByVariant: Record<string, string>): string {
  if (variants.length === 0) {
    return ''
  }
  return variants.map((variant) => selectedByVariant[variant.value] ?? variant.options[0] ?? '').join('-')
}

export function findMatchingSku(
  variants: ProductVariant[],
  skus: ProductSKU[],
  selectedByVariant: Record<string, string>,
): ProductSKU | null {
  if (skus.length === 0) {
    return null
  }
  if (variants.length === 0) {
    return skus[0] ?? null
  }
  const targetValue = buildSkuValue(variants, selectedByVariant)
  return skus.find((sku) => sku.value === targetValue) ?? null
}

export function getInitialSelectedOptions(variants: ProductVariant[], skus: ProductSKU[]): Record<string, string> {
  const result: Record<string, string> = {}
  if (variants.length === 0) {
    return result
  }

  const firstInStock = skus.find((sku) => sku.stock > 0) ?? skus[0]
  if (firstInStock && firstInStock.value) {
    const parts = firstInStock.value.split('-')
    if (parts.length === variants.length) {
      variants.forEach((variant, index) => {
        result[variant.value] = parts[index] ?? variant.options[0] ?? ''
      })
      return result
    }
  }

  variants.forEach((variant) => {
    result[variant.value] = variant.options[0] ?? ''
  })
  return result
}

export function isOptionInStock(
  variants: ProductVariant[],
  skus: ProductSKU[],
  selectedByVariant: Record<string, string>,
  variantIndex: number,
  option: string,
): boolean {
  const targetName = variants[variantIndex]?.value
  if (!targetName) {
    return false
  }
  const probe: Record<string, string> = { ...selectedByVariant, [targetName]: option }
  const sku = findMatchingSku(variants, skus, probe)
  return Boolean(sku && sku.stock > 0)
}

export function getLowestSkuPrice(skus: ProductSKU[], fallbackBasePrice: number): number {
  if (skus.length === 0) {
    return fallbackBasePrice
  }
  return skus.reduce((min, sku) => (sku.price < min ? sku.price : min), skus[0].price)
}

export function isColorVariant(variantName: string): boolean {
  const normalized = variantName.trim().toLowerCase()
  return (
    normalized === 'color' ||
    normalized === 'colour' ||
    normalized === 'màu sắc' ||
    normalized === 'màu' ||
    normalized === 'band' ||
    normalized === 'dây đeo'
  )
}

const SWATCH_HEX_MAP: Record<string, string> = {
  black: '#1C1C1E',
  titanium: '#ACA69E',
  'natural titanium': '#ACA69E',
  silver: '#D4D4D8',
  white: '#FFFFFF',
  navy: '#25354D',
  olive: '#556B45',
  sport: '#2C2C2E',
  leather: '#9C6B43',
  blue: '#2563EB',
  red: '#D30005',
  green: '#2F6F4E',
  gray: '#71717A',
  grey: '#71717A',
}

export function getColorSwatchHex(option: string): string {
  const key = option.trim().toLowerCase()
  return SWATCH_HEX_MAP[key] ?? '#8E8E93'
}

export function getColorwayImage(
  skus: ProductSKU[],
  productImages: string[],
  variantIndex: number,
  option: string,
): string {
  const matchingSku = skus.find((sku) => {
    const parts = sku.value.split('-')
    return parts[variantIndex] === option
  })
  if (matchingSku?.image) {
    return matchingSku.image
  }
  return productImages[0] ?? ''
}

export interface EditableSkuItem {
  value: string
  price: number
  stock: number
  image: string
}

/**
 * Matches Backend `generateSKUs` in Ecommerce-API-NestJS/src/modules/product/product.helper.ts 1-to-1.
 */
export function generateSkuCombinations(variants: ProductVariant[]): string[] {
  const validVariants = variants
    .map((variant) => ({
      value: variant.value.trim(),
      options: variant.options.map((opt) => opt.trim()).filter(Boolean),
    }))
    .filter((variant) => variant.value.length > 0 && variant.options.length > 0)

  if (validVariants.length === 0) {
    return ['']
  }

  return validVariants.reduce<string[]>(
    (acc, variant) =>
      acc.flatMap((prefix) => variant.options.map((option) => (prefix ? `${prefix}-${option}` : option))),
    [''],
  )
}

export function syncSkusWithVariants(
  variants: ProductVariant[],
  previousSkus: EditableSkuItem[],
  defaultPrice: number,
  defaultImage: string,
): EditableSkuItem[] {
  const combinations = generateSkuCombinations(variants)
  const prevMap = new Map<string, EditableSkuItem>()
  previousSkus.forEach((sku) => {
    prevMap.set(sku.value, sku)
  })

  return combinations.map((value) => {
    const existing = prevMap.get(value)
    if (existing) {
      return existing
    }
    return {
      value,
      price: defaultPrice > 0 ? defaultPrice : 100000,
      stock: 0,
      image: defaultImage,
    }
  })
}
