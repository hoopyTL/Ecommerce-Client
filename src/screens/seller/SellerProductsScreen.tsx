import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { ProductListItem } from '@/contracts/catalog.contract'
import { useManageProductMutations, useManageProducts } from '@/features/seller/useManageProducts'
import { formatVND } from '@/lib/format'
import { resolveTranslation } from '@/lib/i18n'
import { resolveProductImage } from '@/lib/media'
import { hasPermission, PERMISSIONS } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { getButtonClassName } from '@/ui/button-styles'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Pagination } from '@/ui/Pagination'
import { TableSkeleton } from '@/ui/Skeleton'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/ui/Table'
import { Tabs, TabsList, TabsTrigger } from '@/ui/Tabs'

type VisibilityTab = 'all' | 'public' | 'hidden'

function getPublishStatus(item: ProductListItem): 'draft' | 'scheduled' | 'published' {
  if (!item.publishedAt) {
    return 'draft'
  }
  const ts = new Date(item.publishedAt).getTime()
  return ts > Date.now() ? 'scheduled' : 'published'
}

export function SellerProductsScreen() {
  const { user } = useAuth()
  const { lang, t } = useI18n()
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Math.max(1, Number(searchParams.get('page') ?? 1) || 1)
  const visibility = (searchParams.get('visibility') as VisibilityTab) || 'all'
  const queryName = searchParams.get('name') ?? ''

  const [searchInput, setSearchInput] = useState(queryName)
  const [deletingTarget, setDeletingTarget] = useState<ProductListItem | null>(null)

  const canCreate = hasPermission(user, PERMISSIONS.MANAGE_PRODUCTS_CREATE)
  const canUpdate = hasPermission(user, PERMISSIONS.MANAGE_PRODUCTS_UPDATE)
  const canDelete = hasPermission(user, PERMISSIONS.MANAGE_PRODUCTS_DELETE)

  const queryParams = useMemo(
    () => ({
      page,
      limit: 12,
      name: queryName || undefined,
      isPublic: visibility === 'all' ? undefined : visibility === 'public',
      orderBy: 'createdAt' as const,
      sortBy: 'desc' as const,
    }),
    [page, queryName, visibility],
  )

  const productsQuery = useManageProducts(queryParams)
  const { deleteMutation } = useManageProductMutations()

  const items = productsQuery.data?.data ?? []
  const totalPages = productsQuery.data?.totalPages ?? 1
  const totalItems = productsQuery.data?.totalItems ?? 0

  const updateParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, val]) => {
      if (!val) {
        next.delete(key)
      } else {
        next.set(key, val)
      }
    })
    setSearchParams(next, { replace: true })
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateParams({ name: searchInput.trim() || null, page: '1' })
  }

  const handleConfirmDelete = async () => {
    if (!deletingTarget) {
      return
    }
    const id = deletingTarget.id
    setDeletingTarget(null)
    deleteMutation.mutate(id)
  }

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.sellerProductsTitle}</h1>
          <p className="m-0 mt-1 text-[14px] text-ink-muted">{t.sellerProductsSub}</p>
        </div>

        {canCreate && (
          <Link to={ROUTES.sellerProductNew} className={getButtonClassName({ variant: 'primary', size: 'sm' })}>
            <Plus className="size-4" aria-hidden="true" />
            <span>{t.sellerCreateProduct}</span>
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={visibility}
          onValueChange={(val) => updateParams({ visibility: val === 'all' ? null : val, page: '1' })}
        >
          <TabsList className="border-b-0">
            <TabsTrigger value="all">{t.sellerVisibilityAll}</TabsTrigger>
            <TabsTrigger value="public">{t.sellerVisibilityPublic}</TabsTrigger>
            <TabsTrigger value="hidden">{t.sellerVisibilityHidden}</TabsTrigger>
          </TabsList>
        </Tabs>

        <form onSubmit={handleSearch} className="relative w-full sm:w-[280px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="h-[40px] w-full rounded-full border border-border-strong bg-bg pl-9 pr-3.5 text-[13.5px] text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
          />
        </form>
      </div>

      <Gate
        isLoading={productsQuery.isLoading}
        isError={productsQuery.isError}
        error={productsQuery.error}
        isEmpty={items.length === 0}
        onRetry={() => void productsQuery.refetch()}
        skeleton={<TableSkeleton rows={6} />}
        emptyState={
          <EmptyState
            title={t.sellerProductsEmptyTitle}
            description={t.sellerProductsEmptyDesc}
            action={
              canCreate ? (
                <Link
                  to={ROUTES.sellerProductNew}
                  className={getButtonClassName({ variant: 'primary', size: 'sm' })}
                >
                  {t.sellerCreateProduct}
                </Link>
              ) : undefined
            }
          />
        }
      >
        <div className="text-[13px] text-ink-muted">
          {totalItems} {t.itemsCount}
        </div>

        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.sellerProductNameLabel}</TableHead>
                <TableHead>{t.sellerBasePriceLabel}</TableHead>
                <TableHead>{t.sellerPublishModeLabel}</TableHead>
                <TableHead className="text-right">ID</TableHead>
                <TableHead className="text-right">{t.actionEdit}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const txt = resolveTranslation(item.productTranslations, item.name, '', lang)
                const pubState = getPublishStatus(item)
                const pubLabel =
                  pubState === 'published'
                    ? t.statusPublished
                    : pubState === 'scheduled'
                      ? t.statusScheduled
                      : t.statusDraft
                const thumb = resolveProductImage(item.images[0], item.name)

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-3.5 min-w-[220px]">
                        <div className="studio-media size-12 shrink-0 rounded-[var(--radius-xs)]">
                          <img src={thumb} alt={txt.name} loading="lazy" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-ink">{txt.name}</div>
                          {item.variants.length > 0 && (
                            <div className="mt-0.5 text-[12.5px] text-ink-muted">
                              {item.variants.map((v) => v.value).join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="tabular-price font-semibold text-ink">{formatVND(item.basePrice)}</div>
                      {item.virtualPrice > item.basePrice && (
                        <div className="tabular-price text-[12px] text-ink-muted line-through">
                          {formatVND(item.virtualPrice)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span
                        className={
                          pubState === 'published'
                            ? 'text-[13.5px] font-semibold text-ink'
                            : 'text-[13.5px] font-medium text-ink-muted'
                        }
                      >
                        {pubLabel}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-mono text-[12.5px] text-ink-muted">
                      #{item.id}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {canUpdate && (
                          <Link
                            to={ROUTES.sellerProductEdit(item.id)}
                            className={getButtonClassName({ variant: 'ghost', size: 'sm' })}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                            <span>{t.actionEdit}</span>
                          </Link>
                        )}
                        {canDelete && (
                          <Button variant="row-danger" onClick={() => setDeletingTarget(item)}>
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            <span>{t.actionDelete}</span>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
        />
      </Gate>

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        confirmLabel={t.actionConfirmDelete}
        cancelLabel={t.actionCancel}
      />
    </div>
  )
}
