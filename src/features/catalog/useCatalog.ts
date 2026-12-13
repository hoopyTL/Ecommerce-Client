import { useMemo } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useI18n } from '@/app/providers/i18n-context'
import type { Brand, ProductsQuery } from '@/contracts/catalog.contract'
import { getBrands, getCategories, getProductDetail, getProducts } from './catalog.api'

export function useProducts(query: ProductsQuery, options?: { enabled?: boolean }) {
  const { lang } = useI18n()
  return useQuery({
    queryKey: ['products', lang, query],
    queryFn: () => getProducts(query),
    placeholderData: keepPreviousData,
    enabled: options?.enabled ?? true,
  })
}

export function useProductDetail(productId: number | null) {
  const { lang } = useI18n()
  return useQuery({
    queryKey: ['product', lang, productId],
    queryFn: () => getProductDetail(productId!),
    enabled: Boolean(productId && Number.isInteger(productId) && productId > 0),
  })
}

export function useBrands() {
  const { lang } = useI18n()
  const query = useQuery({
    queryKey: ['brands', lang],
    queryFn: () => getBrands(1, 100),
    staleTime: 5 * 60_000,
  })

  const brandsMap = useMemo(() => {
    const map = new Map<number, Brand>()
    query.data?.data.forEach((brand) => map.set(brand.id, brand))
    return map
  }, [query.data])

  return { ...query, brandsMap }
}

export function useCategories(parentCategoryId?: number, options?: { enabled?: boolean }) {
  const { lang } = useI18n()
  return useQuery({
    queryKey: ['categories', lang, parentCategoryId ?? 'root'],
    queryFn: () => getCategories(parentCategoryId),
    staleTime: 5 * 60_000,
    enabled: options?.enabled ?? true,
  })
}
