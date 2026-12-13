import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/app/providers/auth-context'
import { useCartDrawer } from '@/app/providers/cart-drawer-context'
import { useI18n } from '@/app/providers/i18n-context'
import { formatVND } from '@/lib/format'
import { resolveTranslation } from '@/lib/i18n'
import { resolveProductImage } from '@/lib/media'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { Drawer } from '@/ui/Drawer'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { QuantityStepper } from '@/ui/QuantityStepper'
import { CartSkeleton } from '@/ui/Skeleton'
import { useCart, useCartMutations } from './useCart'

export function CartDrawer() {
  const { isOpen, closeDrawer } = useCartDrawer()
  const { isAuthenticated } = useAuth()
  const { lang, t } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()

  const cartQuery = useCart()
  const { updateMutation, deleteMutation } = useCartMutations()

  const groups = cartQuery.data?.data ?? []
  const returnTo = encodeURIComponent(`${location.pathname}${location.search}`)

  const footerNode =
    isAuthenticated && groups.length > 0 ? (
      <div className="flex flex-col gap-3.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[14px] text-ink-muted">{t.subtotal}</span>
          <span className="tabular-price text-[19px] font-semibold text-ink">
            {formatVND(cartQuery.totalAmount)}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <Button
            fullWidth
            onClick={() => {
              closeDrawer()
              navigate(ROUTES.checkout)
            }}
          >
            {t.checkoutNow}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            onClick={() => {
              closeDrawer()
              navigate(ROUTES.cart)
            }}
          >
            {t.viewFullCart}
          </Button>
        </div>
      </div>
    ) : undefined

  return (
    <Drawer
      open={isOpen}
      onClose={closeDrawer}
      title={`${t.bag} (${cartQuery.totalCount})`}
      subtitle={t.cartGroupedNote}
      footer={footerNode}
    >
      {!isAuthenticated ? (
        <div className="py-6">
          <EmptyState
            title={t.cartGuestTitle}
            description={t.cartGuestDesc}
            action={
              <Button
                size="sm"
                onClick={() => {
                  closeDrawer()
                  navigate(`${ROUTES.login}?returnTo=${returnTo}`)
                }}
              >
                {t.signIn}
              </Button>
            }
          />
        </div>
      ) : (
        <Gate
          isLoading={cartQuery.isLoading}
          isError={cartQuery.isError}
          error={cartQuery.error}
          isEmpty={groups.length === 0}
          onRetry={() => void cartQuery.refetch()}
          skeleton={<CartSkeleton />}
          emptyState={
            <div className="py-6">
              <EmptyState
                title={t.cartEmptyTitle}
                description={t.cartEmptyDesc}
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      closeDrawer()
                      navigate(ROUTES.products)
                    }}
                  >
                    {t.heroCta}
                  </Button>
                }
              />
            </div>
          }
        >
          <div className="flex flex-col">
            {groups.map((group) => {
              const shopSubtotal = group.cartItems.reduce(
                (acc, item) => acc + item.sku.price * item.quantity,
                0,
              )

              return (
                <section key={group.shop.id} className="border-b border-border py-5 last:border-b-0">
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <Link
                      to={ROUTES.shop(group.shop.id)}
                      onClick={closeDrawer}
                      className="text-[14px] font-semibold text-ink hover:underline"
                    >
                      {group.shop.name}
                    </Link>
                    <span className="tabular-price text-[13px] font-medium text-ink-muted">
                      {formatVND(shopSubtotal)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-4">
                    {group.cartItems.map((item) => {
                      const product = item.sku.product
                      const txt = resolveTranslation(product.productTranslations, product.name, '', lang)
                      const rawThumb = item.sku.image || product.images[0] || ''
                      const thumbSrc = resolveProductImage(rawThumb, `${product.name} ${item.sku.value}`)

                      return (
                        <div key={item.id} className="grid grid-cols-[72px_1fr] gap-3.5 items-start">
                          <Link
                            to={ROUTES.productDetail(product.id)}
                            onClick={closeDrawer}
                            className="studio-media block h-[86px] w-[72px] rounded-[var(--radius-xs)]"
                          >
                            <img src={thumbSrc} alt={txt.name} loading="lazy" />
                          </Link>

                          <div className="min-w-0 flex flex-col gap-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={ROUTES.productDetail(product.id)}
                                onClick={closeDrawer}
                                className="line-clamp-2 text-[14px] font-medium leading-snug text-ink hover:underline"
                              >
                                {txt.name}
                              </Link>
                              <span className="tabular-price shrink-0 text-[14px] font-semibold text-ink">
                                {formatVND(item.sku.price * item.quantity)}
                              </span>
                            </div>

                            {item.sku.value && (
                              <div className="text-[12.5px] text-ink-muted">{item.sku.value}</div>
                            )}

                            <div className="mt-1 flex items-center justify-between gap-2">
                              <QuantityStepper
                                size="sm"
                                value={item.quantity}
                                min={1}
                                max={Math.max(1, item.sku.stock)}
                                onChange={(nextQty) =>
                                  updateMutation.mutate({
                                    cartItemId: item.id,
                                    body: { skuId: item.skuId, quantity: nextQty },
                                  })
                                }
                              />

                              <Button
                                variant="row-danger"
                                onClick={() => deleteMutation.mutate([item.id])}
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
        </Gate>
      )}
    </Drawer>
  )
}
