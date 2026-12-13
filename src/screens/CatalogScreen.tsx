import { useEffect, useMemo, useRef, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { useI18n } from '@/app/providers/i18n-context'
import type { OrderBy, ProductsQuery, SortBy } from '@/contracts/catalog.contract'
import { FilterSidebar } from '@/features/catalog/components/FilterSidebar'
import { ProductCard } from '@/features/catalog/components/ProductCard'
import { useBrands, useCategories, useProducts } from '@/features/catalog/useCatalog'
import { cn } from '@/lib/cn'
import { Button } from '@/ui/Button'
import { Drawer } from '@/ui/Drawer'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Pagination } from '@/ui/Pagination'
import { ProductGridSkeleton } from '@/ui/Skeleton'

export interface CatalogScreenProps {
  shopIdOverride?: number
  headingOverride?: string
}

function parsePositiveIntList(values: string[]): number[] {
  return values
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0)
}

function parseOptionalInt(value: string | null): number | undefined {
  if (!value) {
    return undefined
  }
  const num = Number(value)
  return Number.isInteger(num) && num > 0 ? num : undefined
}

function parseOptionalNumber(value: string | null): number | undefined {
  if (!value) {
    return undefined
  }
  const num = Number(value)
  return Number.isFinite(num) && num >= 0 ? num : undefined
}

export function CatalogScreen({ shopIdOverride, headingOverride }: CatalogScreenProps) {
  const { t } = useI18n()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const railRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (railRef.current) {
      railRef.current.inert = !filtersOpen
    }
  }, [filtersOpen])

  const page = parseOptionalInt(searchParams.get('page')) ?? 1
  const name = searchParams.get('name')?.trim() || undefined
  const selectedCategoryId = parseOptionalInt(searchParams.get('categories'))
  const selectedSubCategoryId = parseOptionalInt(searchParams.get('subCategory'))
  const selectedBrandIds = useMemo(
    () => parsePositiveIntList(searchParams.getAll('brandIds')),
    [searchParams],
  )
  const minPrice = parseOptionalNumber(searchParams.get('minPrice'))
  const maxPrice = parseOptionalNumber(searchParams.get('maxPrice'))

  const rawOrderBy = searchParams.get('orderBy') as OrderBy | null
  const rawSortBy = searchParams.get('sortBy') as SortBy | null
  const orderBy: OrderBy = rawOrderBy === 'price' || rawOrderBy === 'sale' ? rawOrderBy : 'createdAt'
  const sortBy: SortBy = rawSortBy === 'asc' ? 'asc' : 'desc'

  const sortValue = `${orderBy}:${sortBy}`

  const brandsQuery = useBrands()
  const rootCategoriesQuery = useCategories()
  const childCategoriesQuery = useCategories(selectedCategoryId, {
    enabled: Boolean(selectedCategoryId),
  })

  const waitingForChildCategories = Boolean(
    selectedCategoryId && !selectedSubCategoryId && childCategoriesQuery.isLoading,
  )

  const effectiveCategories = useMemo(() => {
    if (selectedSubCategoryId) {
      return [selectedSubCategoryId]
    }
    if (!selectedCategoryId) {
      return undefined
    }
    const childIds = childCategoriesQuery.data?.data.map((cat) => cat.id) ?? []
    return [selectedCategoryId, ...childIds]
  }, [selectedCategoryId, selectedSubCategoryId, childCategoriesQuery.data])

  const query: ProductsQuery = useMemo(
    () => ({
      page,
      limit: 12,
      ...(name ? { name } : {}),
      ...(selectedBrandIds.length > 0 ? { brandIds: selectedBrandIds } : {}),
      ...(effectiveCategories ? { categories: effectiveCategories } : {}),
      ...(minPrice !== undefined ? { minPrice } : {}),
      ...(maxPrice !== undefined ? { maxPrice } : {}),
      ...(shopIdOverride ? { createdById: shopIdOverride } : {}),
      orderBy,
      sortBy,
    }),
    [page, name, selectedBrandIds, effectiveCategories, minPrice, maxPrice, shopIdOverride, orderBy, sortBy],
  )

  const productsQuery = useProducts(query, { enabled: !waitingForChildCategories })

  const updateParams = (mutator: (next: URLSearchParams) => void, resetPage = true) => {
    const next = new URLSearchParams(searchParams)
    mutator(next)
    if (resetPage) {
      next.delete('page')
    }
    setSearchParams(next)
  }

  const handleSelectCategory = (categoryId?: number) => {
    updateParams((next) => {
      next.delete('subCategory')
      if (categoryId) {
        next.set('categories', String(categoryId))
      } else {
        next.delete('categories')
      }
    })
  }

  const handleSelectSubCategory = (subCategoryId?: number) => {
    updateParams((next) => {
      if (subCategoryId) {
        next.set('subCategory', String(subCategoryId))
      } else {
        next.delete('subCategory')
      }
    })
  }

  const handleToggleBrand = (brandId: number) => {
    updateParams((next) => {
      const current = parsePositiveIntList(next.getAll('brandIds'))
      const exists = current.includes(brandId)
      const updated = exists ? current.filter((id) => id !== brandId) : [...current, brandId]
      next.delete('brandIds')
      updated.forEach((id) => next.append('brandIds', String(id)))
    })
  }

  const handleClearBrands = () => {
    updateParams((next) => next.delete('brandIds'))
  }

  const handleApplyPrice = (min?: number, max?: number) => {
    updateParams((next) => {
      if (min !== undefined) {
        next.set('minPrice', String(min))
      } else {
        next.delete('minPrice')
      }
      if (max !== undefined) {
        next.set('maxPrice', String(max))
      } else {
        next.delete('maxPrice')
      }
    })
  }

  const handleSortChange = (nextSort: string) => {
    const [nextOrderBy, nextSortBy] = nextSort.split(':') as [OrderBy, SortBy]
    updateParams((next) => {
      next.set('orderBy', nextOrderBy)
      next.set('sortBy', nextSortBy)
    })
  }

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams())
  }

  const products = productsQuery.data?.data ?? []
  const totalItems = productsQuery.data?.totalItems ?? 0
  const totalPages = productsQuery.data?.totalPages ?? 1

  const sidebarNode = (
    <FilterSidebar
      rootCategories={rootCategoriesQuery.data?.data ?? []}
      childCategories={childCategoriesQuery.data?.data ?? []}
      brands={brandsQuery.data?.data ?? []}
      selectedCategoryId={selectedCategoryId}
      selectedSubCategoryId={selectedSubCategoryId}
      selectedBrandIds={selectedBrandIds}
      minPrice={minPrice}
      maxPrice={maxPrice}
      onSelectCategory={handleSelectCategory}
      onSelectSubCategory={handleSelectSubCategory}
      onToggleBrand={handleToggleBrand}
      onClearBrands={handleClearBrands}
      onApplyPrice={handleApplyPrice}
    />
  )

  return (
    <div className="animate-page-enter mx-auto max-w-[1320px] px-4 py-8 pb-20 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="m-0 text-[28px] font-bold tracking-[-0.02em] text-ink">
            {headingOverride ?? (name ? `"${name}"` : t.catalogTitle)}
          </h1>
          <span className="tabular-price text-[14px] text-ink-muted">
            ({totalItems} {t.itemsCount})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="hidden lg:inline-flex min-h-[38px] items-center gap-2 px-1 text-[14px] font-medium text-ink transition-[opacity,transform] duration-150 ease-[var(--ease-out)] hover:opacity-75 active:scale-[0.97] cursor-pointer"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            <span>{filtersOpen ? t.hideFilters : t.showFilters}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden inline-flex min-h-[38px] items-center gap-2 rounded-full border border-border-strong px-3.5 text-[13.5px] font-medium text-ink cursor-pointer"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            <span>{t.filters}</span>
          </button>

          <select
            aria-label="Sort products"
            value={sortValue}
            onChange={(e) => handleSortChange(e.target.value)}
            className="min-h-[38px] border-0 border-b border-border-strong bg-transparent pl-1.5 pr-4 text-[14px] font-medium text-ink focus:outline-none cursor-pointer"
          >
            <option value="createdAt:desc" className="bg-surface-elevated text-ink">
              {t.sortNewest}
            </option>
            <option value="sale:desc" className="bg-surface-elevated text-ink">
              {t.sortSale}
            </option>
            <option value="price:asc" className="bg-surface-elevated text-ink">
              {t.sortPriceAsc}
            </option>
            <option value="price:desc" className="bg-surface-elevated text-ink">
              {t.sortPriceDesc}
            </option>
          </select>
        </div>
      </div>

      <div
        className={cn(
          'grid grid-cols-1 items-start transition-[grid-template-columns,gap] duration-[260ms] ease-[var(--ease-out)]',
          filtersOpen ? 'lg:grid-cols-[236px_1fr] lg:gap-9' : 'lg:grid-cols-[0px_1fr] lg:gap-0',
        )}
      >
        <div
          ref={railRef}
          aria-hidden={!filtersOpen}
          className={cn(
            'hidden lg:block overflow-hidden transition-[opacity,transform] duration-[220ms] ease-[var(--ease-out)]',
            filtersOpen ? 'opacity-100 translate-x-0 pointer-events-auto' : 'opacity-0 -translate-x-3 pointer-events-none',
          )}
        >
          <div className="w-[236px]">{sidebarNode}</div>
        </div>

        <div className="min-w-0">
          <Gate
            isLoading={productsQuery.isLoading || waitingForChildCategories}
            isError={productsQuery.isError}
            error={productsQuery.error}
            isEmpty={products.length === 0}
            onRetry={() => void productsQuery.refetch()}
            skeleton={<ProductGridSkeleton count={6} columns={filtersOpen ? 3 : 4} />}
            emptyState={
              <EmptyState
                title={shopIdOverride ? t.shopNotFoundOrEmpty : t.emptyCatalogTitle}
                description={shopIdOverride ? undefined : t.emptyCatalogDesc}
                action={
                  !shopIdOverride ? (
                    <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                      {t.resetFilters}
                    </Button>
                  ) : undefined
                }
              />
            }
          >
            <div
              className={cn(
                'grid grid-cols-2 gap-x-4 gap-y-8',
                filtersOpen ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
              )}
            >
              {products.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  brandsMap={brandsQuery.brandsMap}
                  index={index}
                />
              ))}
            </div>

            <Pagination
              page={page}
              totalPages={totalPages}
              onPageChange={(nextPage) =>
                updateParams((next) => {
                  next.set('page', String(nextPage))
                }, false)
              }
            />
          </Gate>
        </div>
      </div>

      <Drawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        title={t.filters}
        side="left"
        footer={
          <div className="flex gap-3">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={() => {
                handleResetFilters()
                setMobileDrawerOpen(false)
              }}
            >
              {t.resetFilters}
            </Button>
            <Button size="sm" className="flex-1" onClick={() => setMobileDrawerOpen(false)}>
              {t.close}
            </Button>
          </div>
        }
      >
        <div className="py-4">{sidebarNode}</div>
      </Drawer>
    </div>
  )
}
