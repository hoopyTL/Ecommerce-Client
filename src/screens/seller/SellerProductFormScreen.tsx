import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useQueries } from '@tanstack/react-query'
import { ChevronLeft } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { Category, ProductVariant } from '@/contracts/catalog.contract'
import type { CreateProductBody } from '@/contracts/seller.contract'
import { getCategories } from '@/features/catalog/catalog.api'
import { useBrands, useCategories } from '@/features/catalog/useCatalog'
import { ProductImagesUploader } from '@/features/seller/components/ProductImagesUploader'
import { ProductTranslationsPanel } from '@/features/seller/components/ProductTranslationsPanel'
import { VariantSkuMatrixBuilder } from '@/features/seller/components/VariantSkuMatrixBuilder'
import { useManageProductDetail, useManageProductMutations } from '@/features/seller/useManageProducts'
import { resolveTranslation } from '@/lib/i18n'
import { ROUTES } from '@/lib/routes'
import { syncSkusWithVariants, type EditableSkuItem } from '@/lib/sku'
import { Button } from '@/ui/Button'
import { Checkbox } from '@/ui/Checkbox'
import { Gate } from '@/ui/Gate'
import { Input } from '@/ui/Input'
import { Select } from '@/ui/Select'
import { PageSkeleton } from '@/ui/Skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/ui/Tabs'

type PublishMode = 'draft' | 'now' | 'schedule'

function toLocalDateTimeInput(iso: string): string {
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) {
    return ''
  }
  const offset = dt.getTimezoneOffset() * 60_000
  return new Date(dt.getTime() - offset).toISOString().slice(0, 16)
}

export function SellerProductFormScreen() {
  const { productId } = useParams()
  const isEditMode = Boolean(productId)
  const numericId = Number(productId)
  const validId = isEditMode && Number.isInteger(numericId) && numericId > 0 ? numericId : null

  const { lang, t } = useI18n()
  const navigate = useNavigate()

  const detailQuery = useManageProductDetail(validId)
  const brandsQuery = useBrands()
  const rootCategoriesQuery = useCategories()
  const { createMutation, updateMutation } = useManageProductMutations()

  const rootCategories = useMemo(() => rootCategoriesQuery.data?.data ?? [], [rootCategoriesQuery.data])

  const childCategoryQueries = useQueries({
    queries: rootCategories.map((root) => ({
      queryKey: ['categories', lang, root.id],
      queryFn: () => getCategories(root.id),
      staleTime: 5 * 60_000,
    })),
  })

  const categoriesTree = useMemo<Array<{ root: Category; children: Category[] }>>(() => {
    return rootCategories.map((root, idx) => ({
      root,
      children: childCategoryQueries[idx]?.data?.data ?? [],
    }))
  }, [rootCategories, childCategoryQueries])

  const brandOptions = useMemo(() => {
    return (brandsQuery.data?.data ?? []).map((brand) => ({
      value: String(brand.id),
      label: resolveTranslation(brand.brandTranslations, brand.name, '', lang).name,
    }))
  }, [brandsQuery.data, lang])

  const [hydratedId, setHydratedId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [basePrice, setBasePrice] = useState('1000000')
  const [virtualPrice, setVirtualPrice] = useState('1200000')
  const [brandId, setBrandId] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])
  const [publishMode, setPublishMode] = useState<PublishMode>('now')
  const [scheduledDate, setScheduledDate] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [variants, setVariants] = useState<ProductVariant[]>([])
  const [skus, setSkus] = useState<EditableSkuItem[]>([
    { value: '', price: 1000000, stock: 10, image: '' },
  ])

  useEffect(() => {
    if (!isEditMode && !brandId && brandOptions.length > 0) {
      setBrandId(brandOptions[0].value)
    }
  }, [isEditMode, brandId, brandOptions])

  useEffect(() => {
    const product = detailQuery.data
    if (!isEditMode || !product || hydratedId === product.id) {
      return
    }
    setHydratedId(product.id)
    setName(product.name)
    setBasePrice(String(product.basePrice))
    setVirtualPrice(String(product.virtualPrice))
    setBrandId(String(product.brandId))
    setSelectedCategories(product.categories.map((cat) => cat.id))
    setImages(product.images)
    setVariants(product.variants)
    setSkus(
      product.skus.length > 0
        ? product.skus.map((sku) => ({
            value: sku.value,
            price: sku.price,
            stock: sku.stock,
            image: sku.image,
          }))
        : [{ value: '', price: product.basePrice, stock: 0, image: product.images[0] ?? '' }],
    )

    if (!product.publishedAt) {
      setPublishMode('draft')
      setScheduledDate('')
    } else if (new Date(product.publishedAt).getTime() > Date.now()) {
      setPublishMode('schedule')
      setScheduledDate(toLocalDateTimeInput(product.publishedAt))
    } else {
      setPublishMode('now')
      setScheduledDate(toLocalDateTimeInput(product.publishedAt))
    }
  }, [isEditMode, detailQuery.data, hydratedId])

  const toggleCategory = (catId: number) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId],
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const parsedBase = Number(basePrice)
    const parsedVirtual = Number(virtualPrice)
    const parsedBrandId = Number(brandId)

    if (!name.trim()) {
      toast.error(lang === 'vi' ? 'Vui lòng nhập tên sản phẩm.' : 'Please enter a product name.')
      return
    }
    if (!Number.isFinite(parsedBase) || parsedBase <= 0 || !Number.isFinite(parsedVirtual) || parsedVirtual < parsedBase) {
      toast.error(
        lang === 'vi'
          ? 'Giá bán phải dương và giá niêm yết gốc phải lớn hơn hoặc bằng giá bán.'
          : 'Base price must be positive and compare-at price must be greater than or equal to base price.',
      )
      return
    }
    if (!Number.isInteger(parsedBrandId) || parsedBrandId <= 0) {
      toast.error(lang === 'vi' ? 'Vui lòng chọn thương hiệu.' : 'Please select a brand.')
      return
    }
    if (selectedCategories.length === 0) {
      toast.error(lang === 'vi' ? 'Vui lòng chọn ít nhất một danh mục.' : 'Please select at least one category.')
      return
    }

    const cleanedVariants: ProductVariant[] = variants
      .map((group) => ({
        value: group.value.trim(),
        options: group.options.map((opt) => opt.trim()).filter(Boolean),
      }))
      .filter((group) => group.value.length > 0 && group.options.length > 0)

    const syncedSkus = syncSkusWithVariants(cleanedVariants, skus, parsedBase, images[0] ?? '')
    const invalidSku = syncedSkus.find((sku) => !Number.isFinite(sku.price) || sku.price <= 0 || sku.stock < 0)
    if (invalidSku) {
      toast.error(
        lang === 'vi'
          ? 'Mọi phiên bản SKU cần có giá dương và tồn kho không âm.'
          : 'Every SKU must have a positive price and non-negative stock.',
      )
      return
    }

    let publishedAt: string | null = null
    if (publishMode === 'now') {
      publishedAt =
        isEditMode && detailQuery.data?.publishedAt && new Date(detailQuery.data.publishedAt).getTime() <= Date.now()
          ? detailQuery.data.publishedAt
          : new Date().toISOString()
    } else if (publishMode === 'schedule') {
      if (!scheduledDate) {
        toast.error(lang === 'vi' ? 'Vui lòng chọn thời điểm hẹn giờ mở bán.' : 'Please choose a scheduled publish time.')
        return
      }
      publishedAt = new Date(scheduledDate).toISOString()
    }

    const body: CreateProductBody = {
      name: name.trim(),
      publishedAt,
      basePrice: parsedBase,
      virtualPrice: parsedVirtual,
      brandId: parsedBrandId,
      images,
      categories: selectedCategories,
      variants: cleanedVariants,
      skus: syncedSkus.map((sku) => ({
        value: sku.value,
        price: sku.price,
        stock: Math.trunc(sku.stock),
        image: sku.image || images[0] || '',
      })),
    }

    try {
      if (isEditMode && validId) {
        await updateMutation.mutateAsync({ productId: validId, body })
      } else {
        const created = await createMutation.mutateAsync(body)
        navigate(ROUTES.sellerProductEdit(created.id), { replace: true })
      }
    } catch {
      // Handled by hook toast
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  const formContent = (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <Input
            label={t.sellerProductNameLabel}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <Input
          label={t.sellerBasePriceLabel}
          type="number"
          min={1}
          value={basePrice}
          onChange={(e) => setBasePrice(e.target.value)}
          required
        />

        <Input
          label={t.sellerVirtualPriceLabel}
          type="number"
          min={1}
          value={virtualPrice}
          onChange={(e) => setVirtualPrice(e.target.value)}
          required
        />

        <Select
          label={t.sellerBrandLabel}
          value={brandId}
          onValueChange={setBrandId}
          options={brandOptions}
          placeholder={t.sellerBrandLabel}
        />

        <Select
          label={t.sellerPublishModeLabel}
          value={publishMode}
          onValueChange={(val) => setPublishMode(val as PublishMode)}
          options={[
            { value: 'now', label: t.sellerPublishModeNow },
            { value: 'draft', label: t.sellerPublishModeDraft },
            { value: 'schedule', label: t.sellerPublishModeSchedule },
          ]}
        />

        {publishMode === 'schedule' && (
          <div className="md:col-span-2 max-w-[360px]">
            <Input
              label={t.sellerPublishDateLabel}
              type="datetime-local"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              required
            />
          </div>
        )}
      </div>

      {/* Categories Picker */}
      <div className="flex flex-col gap-3 border-t border-border pt-6">
        <h3 className="m-0 text-[16px] font-semibold text-ink">{t.sellerCategoriesLabel}</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoriesTree.map(({ root, children }) => {
            const rootName = resolveTranslation(root.categoryTranslations, root.name, '', lang).name
            return (
              <div key={root.id} className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-border p-3.5">
                <Checkbox
                  checked={selectedCategories.includes(root.id)}
                  onCheckedChange={() => toggleCategory(root.id)}
                  label={rootName}
                />
                {children.length > 0 && (
                  <div className="ml-6 flex flex-col gap-1.5 border-l border-border pl-3">
                    {children.map((child) => {
                      const childName = resolveTranslation(child.categoryTranslations, child.name, '', lang).name
                      return (
                        <Checkbox
                          key={child.id}
                          checked={selectedCategories.includes(child.id)}
                          onCheckedChange={() => toggleCategory(child.id)}
                          label={childName}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Images Uploader */}
      <div className="flex flex-col gap-3 border-t border-border pt-6">
        <h3 className="m-0 text-[16px] font-semibold text-ink">{t.sellerImagesHeading}</h3>
        <ProductImagesUploader images={images} onChange={setImages} />
      </div>

      {/* Variants & SKU Matrix */}
      <div className="border-t border-border pt-6">
        <VariantSkuMatrixBuilder
          variants={variants}
          skus={skus}
          defaultPrice={Number(basePrice) || 100000}
          defaultImage={images[0] ?? ''}
          onChange={(nextVariants, nextSkus) => {
            setVariants(nextVariants)
            setSkus(nextSkus)
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-6">
        <Link
          to={ROUTES.sellerProducts}
          className="text-[14px] font-medium text-ink-muted hover:text-ink transition-colors duration-150 px-3 py-2"
        >
          {t.actionCancel}
        </Link>
        <Button type="submit" isLoading={isSaving}>
          {t.actionSave}
        </Button>
      </div>
    </form>
  )

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      <div>
        <Link
          to={ROUTES.sellerProducts}
          className="mb-3 inline-flex items-center gap-1 text-[13.5px] font-medium text-ink-muted hover:text-ink transition-colors duration-150"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>{t.sellerProductsTitle}</span>
        </Link>
        <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">
          {isEditMode ? t.sellerEditProduct : t.sellerCreateProduct}
        </h1>
      </div>

      {isEditMode ? (
        <Gate
          isLoading={detailQuery.isLoading}
          isError={detailQuery.isError || !validId}
          error={detailQuery.error ?? new Error('Error.NotFoundProduct')}
          onRetry={() => void detailQuery.refetch()}
          skeleton={<PageSkeleton />}
        >
          <Tabs defaultValue="general">
            <TabsList>
              <TabsTrigger value="general">{t.sellerEditProduct}</TabsTrigger>
              <TabsTrigger value="translations">
                {t.sellerTranslationsHeading} ({detailQuery.data?.productTranslations.length ?? 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="general">{formContent}</TabsContent>

            <TabsContent value="translations">
              {detailQuery.data && (
                <ProductTranslationsPanel
                  productId={detailQuery.data.id}
                  translations={detailQuery.data.productTranslations}
                />
              )}
            </TabsContent>
          </Tabs>
        </Gate>
      ) : (
        <div className="flex flex-col gap-6">
          {formContent}
          <p className="m-0 text-[13px] text-ink-muted">{t.sellerTranslationsSaveFirst}</p>
        </div>
      )}
    </div>
  )
}
