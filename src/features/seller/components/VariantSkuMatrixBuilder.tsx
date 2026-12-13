import { useState } from 'react'
import { Plus, Trash2, Upload, X } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { ProductVariant } from '@/contracts/catalog.contract'
import { uploadAvatarImage } from '@/features/profile/media.api'
import { normalizeApiError } from '@/lib/api'
import { resolveProductImage } from '@/lib/media'
import { syncSkusWithVariants, type EditableSkuItem } from '@/lib/sku'
import { Button } from '@/ui/Button'
import { Input } from '@/ui/Input'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/ui/Table'

export interface VariantSkuMatrixBuilderProps {
  variants: ProductVariant[]
  skus: EditableSkuItem[]
  defaultPrice: number
  defaultImage: string
  onChange: (nextVariants: ProductVariant[], nextSkus: EditableSkuItem[]) => void
}

export function VariantSkuMatrixBuilder({
  variants,
  skus,
  defaultPrice,
  defaultImage,
  onChange,
}: VariantSkuMatrixBuilderProps) {
  const { lang, t } = useI18n()
  const [optionDrafts, setOptionDrafts] = useState<Record<number, string>>({})
  const [bulkPrice, setBulkPrice] = useState('')
  const [bulkStock, setBulkStock] = useState('')
  const [uploadingRow, setUploadingRow] = useState<number | null>(null)

  const commitVariants = (nextVariants: ProductVariant[]) => {
    const nextSkus = syncSkusWithVariants(nextVariants, skus, defaultPrice, defaultImage)
    onChange(nextVariants, nextSkus)
  }

  const handleAddGroup = () => {
    if (variants.length >= 10) {
      return
    }
    const nextVariants = [...variants, { value: '', options: [] }]
    onChange(nextVariants, skus)
  }

  const handleGroupNameChange = (index: number, value: string) => {
    const nextVariants = variants.map((group, idx) => (idx === index ? { ...group, value } : group))
    commitVariants(nextVariants)
  }

  const handleRemoveGroup = (index: number) => {
    const nextVariants = variants.filter((_, idx) => idx !== index)
    commitVariants(nextVariants)
  }

  const handleAddOption = (groupIndex: number) => {
    const raw = (optionDrafts[groupIndex] ?? '').trim()
    if (!raw) {
      return
    }
    if (raw.includes('-')) {
      toast.error(
        lang === 'vi'
          ? 'Tên tùy chọn biến thể không được chứa ký tự dấu gạch ngang (-).'
          : 'Option names cannot contain hyphen (-) characters.',
      )
      return
    }
    const group = variants[groupIndex]
    if (!group) {
      return
    }
    const duplicate = group.options.some((opt) => opt.toLowerCase() === raw.toLowerCase())
    if (duplicate) {
      return
    }
    const nextVariants = variants.map((item, idx) =>
      idx === groupIndex ? { ...item, options: [...item.options, raw] } : item,
    )
    setOptionDrafts((prev) => ({ ...prev, [groupIndex]: '' }))
    commitVariants(nextVariants)
  }

  const handleRemoveOption = (groupIndex: number, optionIndex: number) => {
    const nextVariants = variants.map((item, idx) =>
      idx === groupIndex ? { ...item, options: item.options.filter((_, oIdx) => oIdx !== optionIndex) } : item,
    )
    commitVariants(nextVariants)
  }

  const handleSkuFieldChange = (skuIndex: number, field: keyof EditableSkuItem, rawValue: string) => {
    const nextSkus = skus.map((sku, idx) => {
      if (idx !== skuIndex) {
        return sku
      }
      if (field === 'price' || field === 'stock') {
        const parsed = Number(rawValue)
        return { ...sku, [field]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0 }
      }
      return { ...sku, [field]: rawValue }
    })
    onChange(variants, nextSkus)
  }

  const handleUploadSkuImage = async (skuIndex: number, file: File | undefined) => {
    if (!file) {
      return
    }
    setUploadingRow(skuIndex)
    try {
      const url = await uploadAvatarImage(file)
      handleSkuFieldChange(skuIndex, 'image', url)
    } catch (err) {
      toast.error(normalizeApiError(err, lang).message)
    } finally {
      setUploadingRow(null)
    }
  }

  const handleApplyBulk = () => {
    const priceNum = bulkPrice.trim() ? Number(bulkPrice) : null
    const stockNum = bulkStock.trim() ? Number(bulkStock) : null
    const nextSkus = skus.map((sku) => ({
      ...sku,
      price: priceNum !== null && Number.isFinite(priceNum) && priceNum > 0 ? priceNum : sku.price,
      stock: stockNum !== null && Number.isFinite(stockNum) && stockNum >= 0 ? Math.trunc(stockNum) : sku.stock,
    }))
    onChange(variants, nextSkus)
    setBulkPrice('')
    setBulkStock('')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="m-0 text-[16px] font-semibold text-ink">{t.sellerVariantsHeading}</h3>
        <Button variant="secondary" size="sm" onClick={handleAddGroup} disabled={variants.length >= 10}>
          <Plus className="size-3.5" aria-hidden="true" />
          <span>{t.sellerVariantsAddGroup}</span>
        </Button>
      </div>

      {variants.length > 0 && (
        <div className="flex flex-col gap-4">
          {variants.map((group, groupIndex) => (
            <div
              key={groupIndex}
              className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-border bg-surface p-4"
            >
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <Input
                    value={group.value}
                    onChange={(e) => handleGroupNameChange(groupIndex, e.target.value)}
                    placeholder={t.sellerVariantNamePlaceholder}
                    aria-label={t.sellerVariantNamePlaceholder}
                  />
                </div>
                <Button variant="row-danger" onClick={() => handleRemoveGroup(groupIndex)}>
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  <span>{t.remove}</span>
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {group.options.map((opt, optIdx) => (
                  <span
                    key={`${opt}-${optIdx}`}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 py-1 text-[13px] font-medium text-ink"
                  >
                    <span>{opt}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(groupIndex, optIdx)}
                      aria-label={`Remove ${opt}`}
                      className="text-ink-muted hover:text-danger cursor-pointer"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <Input
                    value={optionDrafts[groupIndex] ?? ''}
                    onChange={(e) =>
                      setOptionDrafts((prev) => ({ ...prev, [groupIndex]: e.target.value }))
                    }
                    placeholder={t.sellerVariantOptionPlaceholder}
                    aria-label={t.sellerVariantOptionPlaceholder}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddOption(groupIndex)
                      }
                    }}
                  />
                </div>
                <Button variant="secondary" size="sm" onClick={() => handleAddOption(groupIndex)}>
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>{t.actionCreate}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SKU Table */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h4 className="m-0 text-[15px] font-semibold text-ink">{t.sellerSkuMatrixTitle}</h4>
            <span className="font-mono text-[12.5px] text-ink-muted">({skus.length})</span>
          </div>

          {skus.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                min={1}
                value={bulkPrice}
                onChange={(e) => setBulkPrice(e.target.value)}
                placeholder={t.sellerSkuBulkPrice}
                className="h-[36px] w-[150px] rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 text-[13px] text-ink placeholder:text-ink-muted"
              />
              <input
                type="number"
                min={0}
                value={bulkStock}
                onChange={(e) => setBulkStock(e.target.value)}
                placeholder={t.sellerSkuBulkStock}
                className="h-[36px] w-[140px] rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 text-[13px] text-ink placeholder:text-ink-muted"
              />
              <Button
                variant="secondary"
                size="sm"
                disabled={!bulkPrice.trim() && !bulkStock.trim()}
                onClick={handleApplyBulk}
              >
                {t.applyPrice}
              </Button>
            </div>
          )}
        </div>

        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>{t.sellerBasePriceLabel}</TableHead>
                <TableHead>{t.quantity}</TableHead>
                <TableHead>{t.sellerImagesHeading}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {skus.map((sku, idx) => (
                <TableRow key={`${sku.value}-${idx}`}>
                  <TableCell className="font-mono text-[13px] font-medium whitespace-nowrap">
                    {sku.value || t.sellerSkuDefaultLabel}
                  </TableCell>
                  <TableCell>
                    <input
                      type="number"
                      min={1}
                      value={sku.price}
                      onChange={(e) => handleSkuFieldChange(idx, 'price', e.target.value)}
                      aria-label={`Price ${sku.value || 'default'}`}
                      className="h-[38px] w-[140px] rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 text-[14px] tabular-price text-ink"
                    />
                  </TableCell>
                  <TableCell>
                    <input
                      type="number"
                      min={0}
                      value={sku.stock}
                      onChange={(e) => handleSkuFieldChange(idx, 'stock', e.target.value)}
                      aria-label={`Stock ${sku.value || 'default'}`}
                      className="h-[38px] w-[100px] rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 text-[14px] tabular-price text-ink"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {sku.image && (
                        <div className="studio-media size-9 shrink-0 rounded-[var(--radius-xs)] border border-border">
                          <img src={resolveProductImage(sku.image)} alt={sku.value || 'SKU'} />
                        </div>
                      )}
                      <input
                        type="text"
                        value={sku.image}
                        onChange={(e) => handleSkuFieldChange(idx, 'image', e.target.value)}
                        placeholder="Image URL"
                        aria-label={`Image URL ${sku.value || 'default'}`}
                        className="h-[38px] min-w-[160px] flex-1 rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 text-[13px] text-ink"
                      />
                      <label className="inline-flex h-[38px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong px-2.5 text-ink hover:border-ink cursor-pointer">
                        <Upload className="size-3.5" aria-hidden="true" />
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="sr-only"
                          disabled={uploadingRow === idx}
                          onChange={(e) => void handleUploadSkuImage(idx, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </div>
  )
}
