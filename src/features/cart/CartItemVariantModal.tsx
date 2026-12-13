import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { CartItemDetail } from '@/contracts/cart.contract'
import { VariantMatrixPicker } from '@/features/catalog/components/VariantMatrixPicker'
import { useProductDetail } from '@/features/catalog/useCatalog'
import { formatVND } from '@/lib/format'
import { resolveTranslation } from '@/lib/i18n'
import { findMatchingSku, getInitialSelectedOptions } from '@/lib/sku'
import { Button } from '@/ui/Button'
import { Dialog } from '@/ui/Dialog'
import { Gate } from '@/ui/Gate'
import { QuantityStepper } from '@/ui/QuantityStepper'
import { StudioImage } from '@/ui/StudioImage'
import { useCartMutations } from './useCart'

export interface CartItemVariantModalProps {
  open: boolean
  item: CartItemDetail | null
  onClose: () => void
}

function buildSelectedFromSkuValue(
  variants: { value: string; options: string[] }[],
  skuValue: string,
): Record<string, string> | null {
  if (variants.length === 0 || !skuValue) {
    return null
  }
  const parts = skuValue.split('-')
  if (parts.length !== variants.length) {
    return null
  }
  const result: Record<string, string> = {}
  variants.forEach((variant, index) => {
    const candidate = parts[index]
    result[variant.value] =
      candidate && variant.options.includes(candidate) ? candidate : (variant.options[0] ?? '')
  })
  return result
}

export function CartItemVariantModal({ open, item, onClose }: CartItemVariantModalProps) {
  const { lang, t } = useI18n()
  const { updateMutation } = useCartMutations()

  const productId = open && item ? item.sku.product.id : null
  const detailQuery = useProductDetail(productId)
  const product = detailQuery.data

  const [selectedByVariant, setSelectedByVariant] = useState<Record<string, string>>({})
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (!open || !product || !item) {
      return
    }
    const matched = buildSelectedFromSkuValue(product.variants, item.sku.value)
    setSelectedByVariant(matched ?? getInitialSelectedOptions(product.variants, product.skus))
    setQuantity(Math.max(1, item.quantity))
  }, [open, product, item])

  const selectedSku = useMemo(() => {
    if (!product) {
      return null
    }
    return findMatchingSku(product.variants, product.skus, selectedByVariant)
  }, [product, selectedByVariant])

  const stock = selectedSku?.stock ?? 0
  const isOutOfStock = !selectedSku || stock <= 0
  const clampedQuantity = Math.max(1, Math.min(quantity, Math.max(1, stock)))

  useEffect(() => {
    if (selectedSku && selectedSku.stock > 0 && quantity > selectedSku.stock) {
      setQuantity(selectedSku.stock)
    }
  }, [selectedSku, quantity])

  const resolvedProduct = useMemo(() => {
    if (!product) {
      return null
    }
    return resolveTranslation(product.productTranslations, product.name, '', lang)
  }, [product, lang])

  const handleSelectOption = (variantName: string, option: string) => {
    setSelectedByVariant((prev) => ({ ...prev, [variantName]: option }))
  }

  const handleConfirm = async () => {
    if (!item || !selectedSku || isOutOfStock) {
      return
    }
    if (selectedSku.id === item.skuId && clampedQuantity === item.quantity) {
      onClose()
      return
    }
    try {
      await updateMutation.mutateAsync({
        cartItemId: item.id,
        body: {
          skuId: selectedSku.id,
          quantity: clampedQuantity,
        },
      })
      toast.success(t.variantUpdatedToast)
      onClose()
    } catch {
      // Error toast is emitted by useCartMutations
    }
  }

  const previewSrc = selectedSku?.image || product?.images[0] || item?.sku.image || ''

  return (
    <Dialog open={open} onClose={onClose} title={t.changeVariant}>
      <div className="max-h-[76vh] overflow-y-auto pr-0.5">
        <Gate
          isLoading={open && detailQuery.isLoading}
          isError={open && detailQuery.isError}
          error={detailQuery.error}
          isEmpty={open && !detailQuery.isLoading && !detailQuery.isError && !product}
          onRetry={() => void detailQuery.refetch()}
          skeleton={
            <div className="flex flex-col gap-4 py-2">
              <div className="flex gap-3.5">
                <div className="skeleton-pulse h-[80px] w-[68px] shrink-0 rounded-[var(--radius-sm)] bg-surface" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="skeleton-pulse h-4 w-4/5 rounded-[var(--radius-xs)] bg-surface" />
                  <div className="skeleton-pulse h-5 w-1/3 rounded-[var(--radius-xs)] bg-surface" />
                </div>
              </div>
              <div className="skeleton-pulse h-16 w-full rounded-[var(--radius-sm)] bg-surface" />
              <div className="grid grid-cols-2 gap-2">
                <div className="skeleton-pulse h-12 rounded-[var(--radius-sm)] bg-surface" />
                <div className="skeleton-pulse h-12 rounded-[var(--radius-sm)] bg-surface" />
              </div>
            </div>
          }
        >
          {product && resolvedProduct && (
            <div className="flex flex-col gap-5">
              <div className="flex items-start gap-3.5 border-b border-border pb-4">
                <StudioImage
                  src={previewSrc}
                  hint={`${product.name} ${selectedSku?.value ?? ''}`}
                  alt={resolvedProduct.name}
                  wrapperClassName="h-[82px] w-[68px] shrink-0 rounded-[var(--radius-xs)]"
                />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 text-[14.5px] font-semibold leading-snug text-ink">
                    {resolvedProduct.name}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                    <span className="tabular-price text-[16px] font-semibold text-ink">
                      {formatVND(selectedSku?.price ?? product.basePrice)}
                    </span>
                    {product.virtualPrice > (selectedSku?.price ?? product.basePrice) && (
                      <span className="tabular-price text-[13px] text-ink-muted line-through">
                        {formatVND(product.virtualPrice)}
                      </span>
                    )}
                  </div>
                  {isOutOfStock ? (
                    <div className="mt-1 text-[12.5px] text-ink-muted">{t.outOfStockNotice}</div>
                  ) : stock <= 5 ? (
                    <div className="mt-1 text-[12.5px] text-ink-muted">
                      {t.lowStockNotice.replace('{stock}', String(stock))}
                    </div>
                  ) : null}
                </div>
              </div>

              <VariantMatrixPicker
                product={product}
                selectedByVariant={selectedByVariant}
                onSelectOption={handleSelectOption}
              />

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-[13.5px] font-semibold text-ink">{t.quantity}</span>
                <QuantityStepper
                  size="sm"
                  value={clampedQuantity}
                  min={1}
                  max={Math.max(1, stock)}
                  disabled={isOutOfStock || updateMutation.isPending}
                  onChange={setQuantity}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <Button variant="secondary" size="sm" onClick={onClose} disabled={updateMutation.isPending}>
                  {t.close}
                </Button>
                <Button
                  size="sm"
                  disabled={isOutOfStock}
                  isLoading={updateMutation.isPending}
                  onClick={() => void handleConfirm()}
                >
                  {isOutOfStock ? t.outOfStockCta : t.confirmVariant}
                </Button>
              </div>
            </div>
          )}
        </Gate>
      </div>
    </Dialog>
  )
}
