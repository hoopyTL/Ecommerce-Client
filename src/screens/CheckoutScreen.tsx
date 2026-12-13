import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, Store } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { SupportedLang } from '@/contracts/common.contract'
import type { CreateOrderShopItem, OrderReceiver } from '@/contracts/order.contract'
import { useCart } from '@/features/cart/useCart'
import { createCheckoutSchema, type CheckoutFormValues } from '@/features/checkout/checkout.schema'
import { createOrders } from '@/features/orders/orders.api'
import { normalizeApiError } from '@/lib/api'
import { formatVND } from '@/lib/format'
import { localizeOptionLabel, resolveTranslation } from '@/lib/i18n'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { getButtonClassName } from '@/ui/button-styles'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Input } from '@/ui/Input'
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

export function CheckoutScreen() {
  const { user } = useAuth()
  const { lang, t } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()

  const cartQuery = useCart()
  const [serverError, setServerError] = useState<string | null>(null)

  const requestedItemIds = useMemo(() => {
    const state = location.state as { cartItemIds?: unknown } | null
    if (Array.isArray(state?.cartItemIds)) {
      const parsed = state.cartItemIds
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0)
      if (parsed.length > 0) {
        return new Set(parsed)
      }
    }

    const itemsParam = searchParams.get('items')
    if (itemsParam) {
      const parsed = itemsParam
        .split(',')
        .map((part) => Number(part.trim()))
        .filter((id) => Number.isInteger(id) && id > 0)
      if (parsed.length > 0) {
        return new Set(parsed)
      }
    }

    return null
  }, [location.state, searchParams])

  const selectedGroups = useMemo(() => {
    const groups = cartQuery.data?.data ?? []
    if (!requestedItemIds) {
      return groups.filter((group) => group.cartItems.length > 0)
    }
    return groups
      .map((group) => ({
        ...group,
        cartItems: group.cartItems.filter((item) => requestedItemIds.has(item.id)),
      }))
      .filter((group) => group.cartItems.length > 0)
  }, [cartQuery.data, requestedItemIds])

  const shopIds = useMemo(() => selectedGroups.map((group) => group.shop.id), [selectedGroups])
  const checkoutSchema = useMemo(() => createCheckoutSchema(lang, shopIds), [lang, shopIds])

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      usePerShopReceiver: false,
      sharedReceiver: {
        name: user?.name ?? '',
        phone: user?.phoneNumber ?? '',
        address: '',
      },
      perShopReceivers: {},
    },
  })

  useEffect(() => {
    if (!user) {
      return
    }
    if (!form.getValues('sharedReceiver.name') && user.name) {
      form.setValue('sharedReceiver.name', user.name)
    }
    if (!form.getValues('sharedReceiver.phone') && user.phoneNumber) {
      form.setValue('sharedReceiver.phone', user.phoneNumber)
    }
  }, [user, form])

  const usePerShopReceiver = form.watch('usePerShopReceiver')
  const isMultiShop = selectedGroups.length > 1

  const totals = useMemo(() => {
    let totalQuantity = 0
    let grandTotal = 0
    const perShop = selectedGroups.map((group) => {
      const subtotal = group.cartItems.reduce((sum, item) => sum + item.sku.price * item.quantity, 0)
      const count = group.cartItems.reduce((sum, item) => sum + item.quantity, 0)
      totalQuantity += count
      grandTotal += subtotal
      return {
        shopId: group.shop.id,
        shopName: group.shop.name,
        subtotal,
        count,
      }
    })
    return { totalQuantity, grandTotal, perShop }
  }, [selectedGroups])

  const createOrdersMutation = useMutation({
    mutationFn: (payload: CreateOrderShopItem[]) => createOrders(payload),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      navigate(ROUTES.payment(res.paymentId), { replace: true })
    },
    onError: (err) => {
      const normalized = normalizeApiError(err, lang)
      setServerError(normalized.message)
      toast.error(normalized.message)
    },
  })

  const handleTogglePerShop = (checked: boolean) => {
    form.setValue('usePerShopReceiver', checked)
    form.clearErrors()
    if (checked) {
      const shared = form.getValues('sharedReceiver')
      const existing = form.getValues('perShopReceivers')
      const nextMap: Record<string, OrderReceiver> = { ...existing }
      selectedGroups.forEach((group) => {
        const key = String(group.shop.id)
        if (!nextMap[key]) {
          nextMap[key] = {
            name: shared.name,
            phone: shared.phone,
            address: shared.address,
          }
        }
      })
      form.setValue('perShopReceivers', nextMap)
    }
  }

  const onSubmit = form.handleSubmit(async (values) => {
    if (selectedGroups.length === 0) {
      return
    }
    setServerError(null)

    const payload: CreateOrderShopItem[] = selectedGroups.map((group) => {
      const shopKey = String(group.shop.id)
      const receiverSource =
        values.usePerShopReceiver && isMultiShop
          ? (values.perShopReceivers[shopKey] ?? values.sharedReceiver)
          : values.sharedReceiver

      return {
        shopId: group.shop.id,
        receiver: {
          name: receiverSource.name.trim(),
          phone: receiverSource.phone.trim(),
          address: receiverSource.address.trim(),
        },
        cartItemIds: group.cartItems.map((item) => item.id),
      }
    })

    try {
      await createOrdersMutation.mutateAsync(payload)
    } catch {
      // Handled by createOrdersMutation.onError
    }
  })

  return (
    <div className="animate-page-enter mx-auto max-w-[1320px] px-4 py-8 pb-24 sm:px-6 lg:pb-20">
      <div className="mb-6">
        <Link
          to={ROUTES.cart}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-ink-muted transition-colors duration-150 hover:text-ink"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>{t.backToCart}</span>
        </Link>
      </div>

      <header className="mb-8 border-b border-border pb-5">
        <h1 className="m-0 text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink">
          {t.checkoutTitle}
        </h1>
        <p className="mt-1.5 mb-0 text-[14.5px] text-ink-muted">{t.checkoutSub}</p>
      </header>

      <Gate
        isLoading={cartQuery.isLoading}
        isError={cartQuery.isError}
        error={cartQuery.error}
        isEmpty={selectedGroups.length === 0}
        onRetry={() => void cartQuery.refetch()}
        skeleton={<CartSkeleton />}
        emptyState={
          <EmptyState
            title={t.cartEmptyTitle}
            description={t.cartEmptyDesc}
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link to={ROUTES.cart} className={getButtonClassName({ variant: 'primary', size: 'sm' })}>
                  {t.backToCart}
                </Link>
                <Link to={ROUTES.products} className={getButtonClassName({ variant: 'secondary', size: 'sm' })}>
                  {t.heroCta}
                </Link>
              </div>
            }
          />
        }
      >
        <form
          id="checkout-form"
          onSubmit={onSubmit}
          noValidate
          className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_360px]"
        >
          <div className="flex flex-col gap-6">
            {serverError && (
              <div
                role="alert"
                className="rounded-[var(--radius-md)] border border-danger/40 bg-bg px-4 py-3 text-[14px] font-medium text-danger"
              >
                {serverError}
              </div>
            )}

            {/* Recipient Information Card */}
            <section className="rounded-[var(--radius-md)] border border-border bg-bg p-5 sm:p-6">
              <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="m-0 text-[18px] font-semibold tracking-[-0.01em] text-ink">
                    {t.receiverInfoTitle}
                  </h2>
                  {isMultiShop && !usePerShopReceiver && (
                    <p className="mt-1 mb-0 text-[13px] text-ink-muted">{t.useSharedReceiver}</p>
                  )}
                </div>

                {isMultiShop && (
                  <label className="inline-flex items-center gap-2.5 text-[13.5px] font-medium text-ink cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={usePerShopReceiver}
                      onChange={(event) => handleTogglePerShop(event.target.checked)}
                      className="size-4 accent-ink cursor-pointer"
                    />
                    <span>{t.perShopReceiverToggle}</span>
                  </label>
                )}
              </div>

              {!usePerShopReceiver || !isMultiShop ? (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label={t.receiverNameLabel}
                    autoComplete="name"
                    error={form.formState.errors.sharedReceiver?.name?.message}
                    {...form.register('sharedReceiver.name')}
                  />
                  <Input
                    label={t.receiverPhoneLabel}
                    type="tel"
                    autoComplete="tel"
                    error={form.formState.errors.sharedReceiver?.phone?.message}
                    {...form.register('sharedReceiver.phone')}
                  />
                  <div className="sm:col-span-2">
                    <Input
                      label={t.receiverAddressLabel}
                      autoComplete="street-address"
                      error={form.formState.errors.sharedReceiver?.address?.message}
                      {...form.register('sharedReceiver.address')}
                    />
                  </div>
                </div>
              ) : (
                <p className="mt-4 mb-0 text-[13.5px] text-ink-muted">
                  {t.multiShopSplitNotice.replace('{count}', String(selectedGroups.length))}
                </p>
              )}
            </section>

            {/* Per-Shop Order Groups */}
            {selectedGroups.map((group) => {
              const shopKey = String(group.shop.id)
              const shopSubtotal = group.cartItems.reduce(
                (sum, item) => sum + item.sku.price * item.quantity,
                0,
              )
              const shopErrors = form.formState.errors.perShopReceivers?.[shopKey]

              return (
                <section
                  key={group.shop.id}
                  className="rounded-[var(--radius-md)] border border-border bg-bg"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Store className="size-4 text-ink-muted" aria-hidden="true" />
                      <h3 className="m-0 text-[15px] font-semibold text-ink">{group.shop.name}</h3>
                    </div>
                    <div className="flex items-baseline gap-2 text-[13px]">
                      <span className="text-ink-muted">{t.shopSubtotal}</span>
                      <span className="tabular-price font-semibold text-ink">
                        {formatVND(shopSubtotal)}
                      </span>
                    </div>
                  </div>

                  {usePerShopReceiver && isMultiShop && (
                    <div className="border-b border-border bg-surface/60 px-5 py-4">
                      <div className="mb-3 text-[13px] font-semibold text-ink">
                        {t.receiverInfoTitle} ({group.shop.name})
                      </div>
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <Input
                          label={t.receiverNameLabel}
                          error={shopErrors?.name?.message}
                          {...form.register(`perShopReceivers.${shopKey}.name`)}
                        />
                        <Input
                          label={t.receiverPhoneLabel}
                          type="tel"
                          error={shopErrors?.phone?.message}
                          {...form.register(`perShopReceivers.${shopKey}.phone`)}
                        />
                        <div className="sm:col-span-2">
                          <Input
                            label={t.receiverAddressLabel}
                            error={shopErrors?.address?.message}
                            {...form.register(`perShopReceivers.${shopKey}.address`)}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="divide-y divide-border px-5">
                    {group.cartItems.map((item) => {
                      const product = item.sku.product
                      const txt = resolveTranslation(product.productTranslations, product.name, '', lang)
                      const rawThumb = item.sku.image || product.images[0] || ''
                      const localizedSkuValue = formatLocalizedSkuValue(item.sku.value, lang)

                      return (
                        <div key={item.id} className="flex items-start gap-3.5 py-4">
                          <StudioImage
                            src={rawThumb}
                            hint={`${product.name} ${item.sku.value}`}
                            alt={txt.name}
                            wrapperClassName="h-[78px] w-[64px] shrink-0 rounded-[var(--radius-xs)]"
                          />
                          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                            <div className="min-w-0">
                              <div className="line-clamp-2 text-[14.5px] font-medium leading-snug text-ink">
                                {txt.name}
                              </div>
                              {localizedSkuValue && (
                                <div className="mt-0.5 text-[12.5px] text-ink-muted">{localizedSkuValue}</div>
                              )}
                              <div className="mt-1 tabular-price text-[12.5px] text-ink-muted">
                                {formatVND(item.sku.price)} x {item.quantity}
                              </div>
                            </div>
                            <span className="tabular-price shrink-0 text-[15px] font-semibold text-ink">
                              {formatVND(item.sku.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>

          {/* Sticky Summary Rail */}
          <aside className="rounded-[var(--radius-md)] border border-border bg-surface p-6 lg:sticky lg:top-[88px]">
            <h2 className="m-0 text-[18px] font-semibold tracking-[-0.01em] text-ink">
              {t.orderSummary}
            </h2>

            <div className="mt-5 flex flex-col gap-2.5 border-b border-border pb-4 text-[13.5px]">
              {totals.perShop.map((entry) => (
                <div key={entry.shopId} className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-ink-muted">
                    {entry.shopName} ({entry.count})
                  </span>
                  <span className="tabular-price shrink-0 font-medium text-ink">
                    {formatVND(entry.subtotal)}
                  </span>
                </div>
              ))}
              <div className="mt-1 flex items-baseline justify-between gap-3 border-t border-border pt-2.5">
                <span className="text-ink-muted">{t.shippingFeeLabel}</span>
                <span className="font-medium text-ink">{t.shippingIncluded}</span>
              </div>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-semibold text-ink">{t.totalPaymentLabel}</span>
              <span className="tabular-price text-[22px] font-semibold tracking-[-0.015em] text-ink">
                {formatVND(totals.grandTotal)}
              </span>
            </div>

            {isMultiShop && (
              <p className="mt-3 mb-0 text-[12.5px] leading-relaxed text-ink-muted">
                {t.multiShopSplitNotice.replace('{count}', String(selectedGroups.length))}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <Button
                type="submit"
                fullWidth
                isLoading={createOrdersMutation.isPending}
              >
                {t.placeOrderCta}
              </Button>
              <Link
                to={ROUTES.cart}
                className={getButtonClassName({ variant: 'secondary', fullWidth: true })}
              >
                {t.backToCart}
              </Link>
            </div>
          </aside>
        </form>
      </Gate>
    </div>
  )
}
