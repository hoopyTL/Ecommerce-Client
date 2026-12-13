import { useEffect, useState, type FormEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { Brand, Category } from '@/contracts/catalog.contract'
import { cn } from '@/lib/cn'
import { resolveTranslation } from '@/lib/i18n'
import { Button } from '@/ui/Button'

export interface FilterSidebarProps {
  rootCategories: Category[]
  childCategories: Category[]
  brands: Brand[]
  selectedCategoryId?: number
  selectedSubCategoryId?: number
  selectedBrandIds: number[]
  minPrice?: number
  maxPrice?: number
  onSelectCategory: (categoryId?: number) => void
  onSelectSubCategory: (subCategoryId?: number) => void
  onToggleBrand: (brandId: number) => void
  onClearBrands: () => void
  onApplyPrice: (minPrice?: number, maxPrice?: number) => void
}

function FilterRowButton({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex w-full min-h-8 items-center justify-between gap-2 rounded-[var(--radius-xs)] px-1.5 py-1 text-left text-[14px]',
        'transition-[color,background-color] duration-150 cursor-pointer',
        active ? 'font-semibold text-ink' : 'font-normal text-ink-muted hover:bg-surface hover:text-ink',
      )}
    >
      <span className="truncate">{label}</span>
      {active && <Check className="size-3.5 shrink-0 text-ink" strokeWidth={2.2} aria-hidden="true" />}
    </button>
  )
}

export function FilterSidebar({
  rootCategories,
  childCategories,
  brands,
  selectedCategoryId,
  selectedSubCategoryId,
  selectedBrandIds,
  minPrice,
  maxPrice,
  onSelectCategory,
  onSelectSubCategory,
  onToggleBrand,
  onClearBrands,
  onApplyPrice,
}: FilterSidebarProps) {
  const { lang, t } = useI18n()
  const [minDraft, setMinDraft] = useState(minPrice !== undefined ? String(minPrice) : '')
  const [maxDraft, setMaxDraft] = useState(maxPrice !== undefined ? String(maxPrice) : '')
  const [priceError, setPriceError] = useState<string | null>(null)

  useEffect(() => {
    setMinDraft(minPrice !== undefined ? String(minPrice) : '')
    setMaxDraft(maxPrice !== undefined ? String(maxPrice) : '')
    setPriceError(null)
  }, [minPrice, maxPrice])

  const handlePriceSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsedMin = minDraft.trim() ? Number(minDraft.trim()) : undefined
    const parsedMax = maxDraft.trim() ? Number(maxDraft.trim()) : undefined

    if (
      (parsedMin !== undefined && (!Number.isFinite(parsedMin) || parsedMin < 0)) ||
      (parsedMax !== undefined && (!Number.isFinite(parsedMax) || parsedMax < 0))
    ) {
      setPriceError(lang === 'vi' ? 'Giá phải là số không âm' : 'Price must be non-negative')
      return
    }
    if (parsedMin !== undefined && parsedMax !== undefined && parsedMin > parsedMax) {
      setPriceError(lang === 'vi' ? 'Giá tối thiểu lớn hơn giá tối đa' : 'Min price exceeds max price')
      return
    }
    setPriceError(null)
    onApplyPrice(parsedMin, parsedMax)
  }

  return (
    <aside aria-label={t.filters} className="flex flex-col">
      <details className="border-t border-border py-3.5" open>
        <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-semibold text-ink select-none [&::-webkit-details-marker]:hidden">
          <span>{t.categoryLabel}</span>
          <ChevronDown className="details-chevron size-4 text-ink-muted" aria-hidden="true" />
        </summary>
        <div className="details-content mt-2.5 flex flex-col gap-0.5">
          <FilterRowButton
            label={t.allOption}
            active={!selectedCategoryId}
            onClick={() => onSelectCategory(undefined)}
          />
          {rootCategories.map((category) => {
            const label = resolveTranslation(category.categoryTranslations, category.name, '', lang).name
            return (
              <FilterRowButton
                key={category.id}
                label={label}
                active={selectedCategoryId === category.id}
                onClick={() => onSelectCategory(category.id)}
              />
            )
          })}
        </div>
      </details>

      {selectedCategoryId && childCategories.length > 0 && (
        <details className="border-t border-border py-3.5" open>
          <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-semibold text-ink select-none [&::-webkit-details-marker]:hidden">
            <span>{t.subCategoryLabel}</span>
            <ChevronDown className="details-chevron size-4 text-ink-muted" aria-hidden="true" />
          </summary>
          <div className="details-content mt-2.5 flex flex-col gap-0.5">
            <FilterRowButton
              label={t.allOption}
              active={!selectedSubCategoryId}
              onClick={() => onSelectSubCategory(undefined)}
            />
            {childCategories.map((sub) => {
              const label = resolveTranslation(sub.categoryTranslations, sub.name, '', lang).name
              return (
                <FilterRowButton
                  key={sub.id}
                  label={label}
                  active={selectedSubCategoryId === sub.id}
                  onClick={() => onSelectSubCategory(sub.id)}
                />
              )
            })}
          </div>
        </details>
      )}

      <details className="border-t border-border py-3.5" open>
        <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-semibold text-ink select-none [&::-webkit-details-marker]:hidden">
          <span>{t.brandLabel}</span>
          <ChevronDown className="details-chevron size-4 text-ink-muted" aria-hidden="true" />
        </summary>
        <div className="details-content mt-2.5 flex flex-col gap-0.5">
          <FilterRowButton
            label={t.allOption}
            active={selectedBrandIds.length === 0}
            onClick={onClearBrands}
          />
          {brands.map((brand) => {
            const label = resolveTranslation(brand.brandTranslations, brand.name, '', lang).name
            return (
              <FilterRowButton
                key={brand.id}
                label={label}
                active={selectedBrandIds.includes(brand.id)}
                onClick={() => onToggleBrand(brand.id)}
              />
            )
          })}
        </div>
      </details>

      <details className="border-t border-b border-border py-3.5" open>
        <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-semibold text-ink select-none [&::-webkit-details-marker]:hidden">
          <span>{t.priceRangeLabel}</span>
          <ChevronDown className="details-chevron size-4 text-ink-muted" aria-hidden="true" />
        </summary>
        <form onSubmit={handlePriceSubmit} className="details-content mt-3 flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              step={10000}
              inputMode="numeric"
              value={minDraft}
              onChange={(e) => setMinDraft(e.target.value)}
              placeholder={t.priceMinPlaceholder}
              aria-label={t.priceMinPlaceholder}
              className="tabular-price h-9 w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 text-[13px] text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
            />
            <input
              type="number"
              min={0}
              step={10000}
              inputMode="numeric"
              value={maxDraft}
              onChange={(e) => setMaxDraft(e.target.value)}
              placeholder={t.priceMaxPlaceholder}
              aria-label={t.priceMaxPlaceholder}
              className="tabular-price h-9 w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 text-[13px] text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
            />
          </div>
          {priceError && <p className="m-0 text-[12px] font-medium text-danger">{priceError}</p>}
          <div className="flex items-center gap-2">
            <Button type="submit" variant="secondary" size="sm" className="flex-1 min-h-8 text-[12.5px]">
              {t.applyPrice}
            </Button>
            {(minPrice !== undefined || maxPrice !== undefined) && (
              <Button
                type="button"
                variant="row-danger"
                onClick={() => onApplyPrice(undefined, undefined)}
              >
                {t.clearPrice}
              </Button>
            )}
          </div>
        </form>
      </details>
    </aside>
  )
}
