import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ChevronLeft, SlidersHorizontal, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { CartItemDetail } from '@/contracts/cart.contract'
import type { SupportedLang } from '@/contracts/common.contract'
import { CartItemVariantModal } from '@/features/cart/CartItemVariantModal'
import { useCart, useCartMutations } from '@/features/cart/useCart'
import { formatVND } from '@/lib/format'
import { localizeOptionLabel, resolveTranslation } from '@/lib/i18n'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { getButtonClassName } from '@/ui/button-styles'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { QuantityStepper } from '@/ui/QuantityStepper'
import { CartSkeleton } from '@/ui/Skeleton'
import { StudioImage } from '@/ui/StudioImage'

function formatLocalizedSkuValue(skuValue: string, lang: SupportedLang): string {
  if (!skuValue) {
    return ''
  }
  return skuValue
    .split('-')
    .map((segment) => localizeOptionLabel(segment, lang))
    .join(' / ')
}

export function CartScreen() {
  const { lang, t } = useI18n()
  const navigate = useNavigate()
  const cartQuery = useCart()
  const { updateMutation, deleteMutation } = useCartMutations()

  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(() => new Set())
  const [variantModalOpen, setVariantModalOpen] = useState(false)
  const [variantModalItem, setVariantModalItem] = useState<CartItemDetail | null>(null)
  const selectAllRef = useRef<HTMLInputElement>(null)

  const groups = useMemo(() => cartQuery.data?.data ?? [], [cartQuery.data])

  const allItems = useMemo(() => groups.flatMap((group) => group.cartItems), [groups])

  const selectableIds = useMemo(
    () => allItems.filter((item) => item.sku.stock > 0).map((item) => item.id),
    [allItems],
  )

  const selectedIdSet = useMemo(() => {
    const next = new Set<number>()
    selectableIds.forEach((id) => {
      if (!deselectedIds.has(id)) {
        next.add(id)
      }
    })
    return next
  }, [selectableIds, deselectedIds])

  const selectedIds = useMemo(() => Array.from(selectedIdSet), [selectedIdSet])

  const allSelected = selectableIds.length > 0 && selectedIds.length === selectableIds.length
  const someSelected = selectedIds.length > 0 && !allSelected

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected
    }
  }, [someSelected])

  const selectedSummary = useMemo(() => {
    let itemQuantity = 0
    let subtotal = 0
    const shopIds = new Set<number>()

    groups.forEach((group) => {
      group.cartItems.forEach((item) => {
        if (selectedIdSet.has(item.id)) {
          itemQuantity += item.quantity
          subtotal += item.sku.price * item.quantity
          shopIds.add(group.shop.id)
        }
      })
    })

    return {
      itemQuantity,
      subtotal,
      shopCount: shopIds.size,
    }
  }, [groups, selectedIdSet])

  const handleToggleAll = () => {
    if (allSelected) {
      setDeselectedIds(new Set(selectableIds))
    } else {
      setDeselectedIds(new Set())
    }
  }

  const handleToggleShop = (shopSelectableIds: number[], shopAllSelected: boolean) => {
    setDeselectedIds((prev) => {
      const next = new Set(prev)
      if (shopAllSelected) {
        shopSelectableIds.forEach((id) => next.add(id))
      } else {
        shopSelectableIds.forEach((id) => next.delete(id))
      }
      return next
    })
  }

  const handleToggleItem = (itemId: number) => {
    setDeselectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(itemId)) {
        next.delete(itemId)
      } else {
        next.add(itemId)
      }
      return next
    })
  }

  const handleRemoveItems = async (ids: number[]) => {
    if (ids.length === 0) {
      return
    }
    try {
      await deleteMutation.mutateAsync(ids)
      toast.success(t.cartDeletedToast)
    } catch {
      // Error toast is emitted by useCartMutations
    }
  }

  const handleCheckout = () => {
    if (selectedIds.length === 0) {
      toast.error(t.selectAtLeastOneItem)
      return
    }
    navigate(`${ROUTES.checkout}?items=${selectedIds.join(',')}`, {
      state: { cartItemIds: selectedIds },
    })
  }

  return (
    <div className="animate-page-enter mx-auto max-w-[1320px] px-4 py-8 pb-24 sm:px-6 lg:pb-20">
      <div className="mb-6">
        <Link
          to={ROUTES.products}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink-muted transition-colors duration-150 hover:text-ink"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>{t.catalogTitle}</span>
        </Link>
      </div>

      <header className="mb-8 flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-5">
        <div>
          <h1 className="m-0 text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink">
            {t.cartTitle}
          </h1>
          <p className="mt-1.5 mb-0 text-[14.5px] text-ink-muted">{t.cartGroupedNote}</p>
        </div>
        {cartQuery.totalCount > 0 && (
          <span className="tabular-price text-[14px] font-medium text-ink-muted">
            {cartQuery.totalCount} {t.itemsCount}
          </span>
        )}
      </header>

      <Gate
        isLoading={cartQuery.isLoading}
        isError={cartQuery.isError}
        error={cartQuery.error}
        isEmpty={groups.length === 0}
        onRetry={() => void cartQuery.refetch()}
        skeleton={<CartSkeleton />}
        emptyState={
          <EmptyState
            title={t.cartEmptyTitle}
            description={t.cartEmptyDesc}
            action={
              <Link to={ROUTES.products} className={getButtonClassName({ variant: 'primary', size: 'sm' })}>
                {t.heroCta}
              </Link>
            }
          />
        }
      >
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-6">
            {/* Bulk Selection Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3">
              <label className="inline-flex items-center gap-2.5 text-[14px] font-medium text-ink cursor-pointer select-none">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={allSelected}
                  disabled={selectableIds.length === 0}
                  onChange={handleToggleAll}
                  className="size-4 accent-ink cursor-pointer disabled:cursor-not-allowed"
                />
                <span>
                  {t.selectAll} ({selectedIds.length}/{selectableIds.length})
                </span>
              </label>

              <Button
                variant="row-danger"
                disabled={selectedIds.length === 0 || deleteMutation.isPending}
                onClick={() => void handleRemoveItems(selectedIds)}
                className="inline-flex items-center gap-1.5"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                <span>{t.deleteSelected}</span>
              </Button>
            </div>

            {/* Shop Groups */}
            {groups.map((group) => {
              const shopSelectableIds = group.cartItems
                .filter((item) => item.sku.stock > 0)
                .map((item) => item.id)
              const shopSelectedCount = shopSelectableIds.filter((id) => selectedIdSet.has(id)).length
              const shopAllSelected =
                shopSelectableIds.length > 0 && shopSelectedCount === shopSelectableIds.length
              const shopSomeSelected = shopSelectedCount > 0 && !shopAllSelected
              const shopSelectedSubtotal = group.cartItems.reduce(
                (sum, item) => (selectedIdSet.has(item.id) ? sum + item.sku.price * item.quantity : sum),
                0,
              )

              return (
                <section
                  key={group.shop.id}
                  className="rounded-[var(--radius-md)] border border-border bg-bg"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        ref={(el) => {
                          if (el) {
                            el.indeterminate = shopSomeSelected
                          }
                        }}
                        checked={shopAllSelected}
                        disabled={shopSelectableIds.length === 0}
                        onChange={() => handleToggleShop(shopSelectableIds, shopAllSelected)}
                        aria-label={group.shop.name}
                        className="size-4 accent-ink cursor-pointer disabled:cursor-not-allowed"
                      />
                      <Link
                        to={ROUTES.shop(group.shop.id)}
                        className="text-[15px] font-semibold text-ink hover:underline"
                      >
                        {group.shop.name}
                      </Link>
                    </div>
                    <div className="flex items-baseline gap-2 text-[13px]">
                      <span className="text-ink-muted">{t.shopSubtotal}</span>
                      <span className="tabular-price font-semibold text-ink">
                        {formatVND(shopSelectedSubtotal)}
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-border px-4 sm:px-5">
                    {group.cartItems.map((item) => {
                      const product = item.sku.product
                      const txt = resolveTranslation(product.productTranslations, product.name, '', lang)
                      const rawThumb = item.sku.image || product.images[0] || ''
                      const localizedSkuValue = formatLocalizedSkuValue(item.sku.value, lang)
                      const isOutOfStock = item.sku.stock <= 0
                      const isChecked = selectedIdSet.has(item.id)
                      const hasVariants = product.variants.length > 0

                      return (
                        <div
                          key={item.id}
                          className="flex items-start gap-3.5 py-5 sm:gap-4"
                        >
                          <div className="pt-1">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={isOutOfStock}
                              onChange={() => handleToggleItem(item.id)}
                              aria-label={txt.name}
                              className="size-4 accent-ink cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                            />
                          </div>

                          <Link
                            to={ROUTES.productDetail(product.id)}
                            className="block shrink-0"
                          >
                            <StudioImage
                              src={rawThumb}
                              hint={`${product.name} ${item.sku.value}`}
                              alt={txt.name}
                              wrapperClassName="h-[104px] w-[84px] rounded-[var(--radius-xs)] sm:h-[116px] sm:w-[94px]"
                            />
                          </Link>

                          <div className="flex min-w-0 flex-1 flex-col gap-2">
                            <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-start sm:gap-4">
                              <div className="min-w-0">
                                <Link
                                  to={ROUTES.productDetail(product.id)}
                                  className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink hover:underline"
                                >
                                  {txt.name}
                                </Link>

                                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                                  {localizedSkuValue && (
                                    <span className="text-[13px] text-ink-muted">{localizedSkuValue}</span>
                                  )}
                                  {hasVariants && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setVariantModalItem(item)
                                        setVariantModalOpen(true)
                                      }}
                                      className="inline-flex items-center gap-1 text-[12.5px] font-medium text-ink underline underline-offset-4 transition-colors duration-150 hover:text-ink-muted cursor-pointer"
                                    >
                                      <SlidersHorizontal className="size-3" aria-hidden="true" />
                                      <span>{t.changeVariant}</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="flex shrink-0 flex-col sm:items-end">
                                <span className="tabular-price text-[16px] font-semibold text-ink">
                                  {formatVND(item.sku.price * item.quantity)}
                                </span>
                                <div className="mt-0.5 flex items-baseline gap-2">
                                  <span className="tabular-price text-[12.5px] text-ink-muted">
                                    {formatVND(item.sku.price)}
                                  </span>
                                  {product.virtualPrice > item.sku.price && (
                                    <span className="tabular-price text-[12px] text-ink-muted line-through">
                                      {formatVND(product.virtualPrice)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {isOutOfStock ? (
                              <p className="m-0 text-[12.5px] font-medium text-status-cancelled">
                                {t.outOfStockNotice}
                              </p>
                            ) : item.sku.stock <= 5 ? (
                              <p className="m-0 text-[12.5px] text-ink-muted">
                                {t.lowStockNotice.replace('{stock}', String(item.sku.stock))}
                              </p>
                            ) : null}

                            <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                              <QuantityStepper
                                size="sm"
                                value={item.quantity}
                                min={1}
                                max={Math.max(1, item.sku.stock)}
                                disabled={isOutOfStock}
                                onChange={(nextQty) =>
                                  updateMutation.mutate({
                                    cartItemId: item.id,
                                    body: { skuId: item.skuId, quantity: nextQty },
                                  })
                                }
                              />

                              <Button
                                variant="row-danger"
                                onClick={() => void handleRemoveItems([item.id])}
                              >
                                {t.remove}
                              </Button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>

          {/* Sticky Order Summary Rail */}
          <aside className="rounded-[var(--radius-md)] border border-border bg-surface p-6 lg:sticky lg:top-[88px]">
            <h2 className="m-0 text-[18px] font-semibold tracking-[-0.01em] text-ink">
              {t.orderSummary}
            </h2>

            <div className="mt-5 flex flex-col gap-3 border-b border-border pb-4 text-[14px]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-ink-muted">{t.selectedItemsLabel}</span>
                <span className="tabular-price font-medium text-ink">
                  {selectedSummary.itemQuantity} {t.itemsCount}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-ink-muted">{t.subtotal}</span>
                <span className="tabular-price font-medium text-ink">
                  {formatVND(selectedSummary.subtotal)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-ink-muted">{t.shippingFeeLabel}</span>
                <span className="font-medium text-ink">{t.shippingIncluded}</span>
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-semibold text-ink">{t.totalPaymentLabel}</span>
              <span className="tabular-price text-[22px] font-semibold tracking-[-0.015em] text-ink">
                {formatVND(selectedSummary.subtotal)}
              </span>
            </div>

            {selectedSummary.shopCount > 1 && (
              <p className="mt-3 mb-0 text-[12.5px] leading-relaxed text-ink-muted">
                {t.multiShopSplitNotice.replace('{count}', String(selectedSummary.shopCount))}
              </p>
            )}

            {selectedIds.length === 0 && (
              <p className="mt-3 mb-0 text-[12.5px] text-ink-muted">{t.selectAtLeastOneItem}</p>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <Button fullWidth disabled={selectedIds.length === 0} onClick={handleCheckout}>
                {t.checkoutNow}
              </Button>
              <Link
                to={ROUTES.products}
                className={getButtonClassName({ variant: 'secondary', fullWidth: true })}
              >
                {t.viewAllCatalog}
              </Link>
            </div>
          </aside>
        </div>
      </Gate>

      <CartItemVariantModal
        open={variantModalOpen}
        item={variantModalItem}
        onClose={() => setVariantModalOpen(false)}
      />
    </div>
  )
}
