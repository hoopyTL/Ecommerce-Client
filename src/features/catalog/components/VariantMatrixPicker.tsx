import { useI18n } from '@/app/providers/i18n-context'
import type { ProductDetail } from '@/contracts/catalog.contract'
import { cn } from '@/lib/cn'
import { formatPriceDelta } from '@/lib/format'
import { localizeOptionLabel, localizeVariantLabel } from '@/lib/i18n'
import {
  findMatchingSku,
  getColorwayImage,
  getLowestSkuPrice,
  isColorVariant,
  isOptionInStock,
} from '@/lib/sku'
import { StudioImage } from '@/ui/StudioImage'

export interface VariantMatrixPickerProps {
  product: ProductDetail
  selectedByVariant: Record<string, string>
  onSelectOption: (variantName: string, option: string) => void
}

export function VariantMatrixPicker({ product, selectedByVariant, onSelectOption }: VariantMatrixPickerProps) {
  const { lang } = useI18n()

  if (product.variants.length === 0) {
    return null
  }

  const lowestPrice = getLowestSkuPrice(product.skus, product.basePrice)

  return (
    <div className="flex flex-col gap-5">
      {product.variants.map((variant, variantIndex) => {
        const selectedOption = selectedByVariant[variant.value]
        const displayGroupLabel = localizeVariantLabel(variant.value, lang)
        const displaySelectedOption = selectedOption ? localizeOptionLabel(selectedOption, lang) : ''

        if (isColorVariant(variant.value)) {
          return (
            <div key={variant.value}>
              <div className="mb-2.5 flex items-center justify-between text-[14px]">
                <span className="font-semibold text-ink">{displayGroupLabel}</span>
                <span className="text-ink-muted">{displaySelectedOption}</span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {variant.options.map((option) => {
                  const active = selectedOption === option
                  const probe = { ...selectedByVariant, [variant.value]: option }
                  const optionSku = findMatchingSku(product.variants, product.skus, probe)
                  const inStock = isOptionInStock(
                    product.variants,
                    product.skus,
                    selectedByVariant,
                    variantIndex,
                    option,
                  )
                  const delta = optionSku ? optionSku.price - lowestPrice : 0
                  const thumbUrl = getColorwayImage(
                    product.skus,
                    product.images,
                    variantIndex,
                    option,
                  )
                  const displayOption = localizeOptionLabel(option, lang)

                  return (
                    <div key={option} className="flex flex-col items-center gap-1">
                      <button
                        type="button"
                        title={displayOption}
                        aria-label={displayOption}
                        aria-pressed={active}
                        onClick={() => onSelectOption(variant.value, option)}
                        className={cn(
                          'studio-media relative size-[68px] rounded-[var(--radius-sm)] border-[1.5px] p-0 cursor-pointer',
                          'transition-[border-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97]',
                          active ? 'border-ink' : 'border-transparent hover:border-border-strong',
                        )}
                      >
                        <StudioImage
                          src={thumbUrl}
                          hint={`${product.name} ${option} ${thumbUrl}`}
                          alt={displayOption}
                          wrapperClassName={cn('size-full', !inStock && 'opacity-35')}
                        />
                        {!inStock && (
                          <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-10 size-full"
                          >
                            <line x1="12" y1="12" x2="88" y2="88" stroke="#FFFFFF" strokeWidth="2.4" />
                          </svg>
                        )}
                      </button>
                      {delta > 0 && inStock && (
                        <span className="tabular-price text-[11px] text-ink-muted">
                          {formatPriceDelta(delta)}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        }

        return (
          <div key={variant.value}>
            <div className="mb-2.5 flex items-center justify-between text-[14px]">
              <span className="font-semibold text-ink">{displayGroupLabel}</span>
              <span className="text-ink-muted">{displaySelectedOption}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {variant.options.map((option) => {
                const active = selectedOption === option
                const probe = { ...selectedByVariant, [variant.value]: option }
                const optionSku = findMatchingSku(product.variants, product.skus, probe)
                const inStock = Boolean(optionSku && optionSku.stock > 0)
                const delta = optionSku ? optionSku.price - lowestPrice : 0
                const displayOption = localizeOptionLabel(option, lang)

                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectOption(variant.value, option)}
                    className={cn(
                      'relative flex min-h-[50px] flex-col items-center justify-center rounded-[var(--radius-sm)] px-3 py-2 text-center cursor-pointer',
                      'border transition-[border-color,background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.98]',
                      active ? 'border-[1.5px] border-ink bg-bg' : 'border-border-strong bg-bg hover:border-ink',
                      !inStock && 'bg-surface text-ink-muted',
                    )}
                  >
                    <span
                      className={cn(
                        'text-[13.5px]',
                        active ? 'font-semibold' : 'font-medium',
                        inStock ? 'text-ink' : 'text-ink-muted',
                      )}
                    >
                      {displayOption}
                    </span>
                    {delta > 0 && inStock && (
                      <span className="tabular-price mt-0.5 text-[11.5px] font-normal text-ink-muted">
                        {formatPriceDelta(delta)}
                      </span>
                    )}
                    {!inStock && (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10 size-full"
                      >
                        <line
                          x1="6"
                          y1="10"
                          x2="94"
                          y2="90"
                          stroke="var(--border-strong)"
                          strokeWidth="1.5"
                        />
                      </svg>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
