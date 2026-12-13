import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { PaymentStatus } from '@/contracts/order.contract'
import { CancelOrderDialog } from '@/features/orders/CancelOrderDialog'
import { OrderMilestoneRow, OrderStatusLabel } from '@/features/orders/OrderMilestoneRow'
import { computeOrderTotal, useCancelOrderMutation, useOrderDetail } from '@/features/orders/useOrders'
import { cn } from '@/lib/cn'
import { formatDateTime, formatVND } from '@/lib/format'
import { resolveTranslation } from '@/lib/i18n'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { StudioImage } from '@/ui/StudioImage'
import { getButtonClassName } from '@/ui/button-styles'

function OrderDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6 pt-4">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex flex-col gap-2">
          <div className="skeleton-pulse h-7 w-52 rounded-[var(--radius-xs)] bg-surface" />
          <div className="skeleton-pulse h-4 w-40 rounded-[var(--radius-xs)] bg-surface" />
        </div>
        <div className="skeleton-pulse h-5 w-28 rounded-[var(--radius-xs)] bg-surface" />
      </div>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-1.5">
            <div className="skeleton-pulse h-[2px] w-full bg-surface" />
            <div className="skeleton-pulse h-3 w-20 rounded-[var(--radius-xs)] bg-surface" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-border py-4">
            <div className="skeleton-pulse h-[68px] w-[56px] shrink-0 rounded-[var(--radius-xs)] bg-surface" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="skeleton-pulse h-4 w-2/3 rounded-[var(--radius-xs)] bg-surface" />
              <div className="skeleton-pulse h-3 w-1/3 rounded-[var(--radius-xs)] bg-surface" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function getPaymentStatusClassName(status: PaymentStatus): string {
  switch (status) {
    case 'PENDING':
      return 'font-semibold text-ink'
    case 'SUCCESS':
      return 'font-medium text-ink-muted'
    case 'FAILED':
      return 'font-medium text-status-cancelled'
  }
}

export function OrderDetailScreen() {
  const { orderId } = useParams<{ orderId: string }>()
  const { lang, t } = useI18n()
  const cancelMutation = useCancelOrderMutation()

  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)

  const parsedId = Number(orderId)
  const validOrderId = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : null

  const detailQuery = useOrderDetail(validOrderId)
  const order = detailQuery.data

  const getPaymentStatusText = (status: PaymentStatus): string => {
    switch (status) {
      case 'PENDING':
        return t.paymentStatusPending
      case 'SUCCESS':
        return t.paymentStatusSuccess
      case 'FAILED':
        return t.paymentStatusFailed
    }
  }

  const handleConfirmCancel = async () => {
    if (!order) {
      return
    }
    try {
      await cancelMutation.mutateAsync(order.id)
      setCancelDialogOpen(false)
    } catch {
      // Error toast already handled by useCancelOrderMutation
    }
  }

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      <div>
        <Link
          to={ROUTES.accountOrders}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink-muted transition-colors duration-150 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{t.backToOrders}</span>
        </Link>
      </div>

      <Gate
        isLoading={validOrderId !== null && detailQuery.isLoading}
        isError={detailQuery.isError}
        error={detailQuery.error}
        isEmpty={validOrderId === null || (!detailQuery.isLoading && !detailQuery.isError && !order)}
        onRetry={() => void detailQuery.refetch()}
        skeleton={<OrderDetailSkeleton />}
        emptyState={
          <EmptyState
            title={lang === 'vi' ? 'Không tìm thấy đơn hàng' : 'Order not found'}
            description={
              lang === 'vi'
                ? 'Mã đơn hàng không hợp lệ hoặc không thuộc tài khoản của bạn.'
                : 'This order identifier is invalid or does not belong to your account.'
            }
            action={
              <Link to={ROUTES.accountOrders} className={getButtonClassName({ variant: 'primary', size: 'sm' })}>
                {t.backToOrders}
              </Link>
            }
          />
        }
      >
        {order ? (
          <div className="flex flex-col gap-8">
            {/* Header + Milestone */}
            <header className="flex flex-col gap-5 border-b border-border pb-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h1 className="m-0 text-[24px] font-bold tracking-[-0.02em] text-ink">{t.orderDetailTitle}</h1>
                    <span className="font-mono text-[16px] font-semibold text-ink">#{order.id}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted">
                    <span>{formatDateTime(order.createdAt, lang)}</span>
                    <span className="font-mono">Pay #{order.paymentId}</span>
                  </div>
                </div>

                <OrderStatusLabel status={order.status} className="pt-1" />
              </div>

              <OrderMilestoneRow status={order.status} />

              {order.status === 'PENDING_PAYMENT' && (
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to={ROUTES.payment(order.paymentId)}
                    className={getButtonClassName({ variant: 'primary', size: 'sm' })}
                  >
                    {t.continuePayment}
                  </Link>
                  <Button variant="row-danger" onClick={() => setCancelDialogOpen(true)}>
                    {t.cancelOrder}
                  </Button>
                </div>
              )}
            </header>

            {/* Frozen SKU Snapshot List */}
            <section className="flex flex-col">
              <h2 className="m-0 pb-3 text-[15px] font-semibold text-ink border-b border-border">
                {t.orderItemsHeading}
              </h2>

              <div className="flex flex-col">
                {order.items.map((item) => {
                  const translated = resolveTranslation(item.productTranslations, item.productName, '', lang)
                  const lineTotal = item.skuPrice * item.quantity

                  return (
                    <div key={item.id} className="flex items-start gap-4 border-b border-border py-4">
                      <StudioImage
                        src={item.image}
                        hint={`${item.productName} ${item.skuValue}`}
                        alt={translated.name}
                        wrapperClassName="h-[68px] w-[56px] shrink-0 rounded-[var(--radius-xs)]"
                      />

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        {item.productId !== null ? (
                          <Link
                            to={ROUTES.productDetail(item.productId)}
                            className="text-[14.5px] font-medium text-ink hover:underline"
                          >
                            {translated.name}
                          </Link>
                        ) : (
                          <span className="text-[14.5px] font-medium text-ink">{translated.name}</span>
                        )}

                        {item.skuValue ? (
                          <span className="text-[13px] text-ink-muted">{item.skuValue}</span>
                        ) : null}

                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-ink-muted tabular-price">
                          <span>{formatVND(item.skuPrice)}</span>
                          <span>x{item.quantity}</span>
                        </div>
                      </div>

                      <div className="tabular-price shrink-0 text-right text-[14.5px] font-semibold text-ink">
                        {formatVND(lineTotal)}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="flex items-center justify-between pt-4">
                <span className="text-[14px] font-medium text-ink-muted">{t.totalPaymentLabel}</span>
                <span className="tabular-price text-[18px] font-bold text-ink">
                  {formatVND(computeOrderTotal(order.items))}
                </span>
              </div>
            </section>

            {/* Receiver & Payment Summary Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-border p-5">
                <h2 className="m-0 text-[14.5px] font-semibold text-ink">{t.receiverInfoTitle}</h2>
                <dl className="m-0 flex flex-col gap-2 text-[13.5px]">
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[12px] text-ink-muted">{t.receiverNameLabel}</dt>
                    <dd className="m-0 font-medium text-ink">{order.receiver.name}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[12px] text-ink-muted">{t.receiverPhoneLabel}</dt>
                    <dd className="m-0 font-mono text-[13px] text-ink">{order.receiver.phone}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <dt className="text-[12px] text-ink-muted">{t.receiverAddressLabel}</dt>
                    <dd className="m-0 leading-relaxed text-ink">{order.receiver.address}</dd>
                  </div>
                </dl>
              </section>

              <section className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-border p-5">
                <div className="flex flex-col gap-3">
                  <h2 className="m-0 text-[14.5px] font-semibold text-ink">{t.orderPaymentHeading}</h2>
                  <dl className="m-0 flex flex-col gap-2.5 text-[13.5px]">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">{t.paymentSessionLabel}</dt>
                      <dd className="m-0 font-mono font-medium text-ink">Pay #{order.payment.id}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">{t.paymentStatusLabel}</dt>
                      <dd className={cn('m-0 text-[13.5px]', getPaymentStatusClassName(order.payment.status))}>
                        {getPaymentStatusText(order.payment.status)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-ink-muted">{t.totalPaymentLabel}</dt>
                      <dd className="m-0 tabular-price font-semibold text-ink">
                        {formatVND(computeOrderTotal(order.items))}
                      </dd>
                    </div>
                  </dl>
                </div>

                {order.status === 'PENDING_PAYMENT' && (
                  <div className="pt-2">
                    <Link
                      to={ROUTES.payment(order.paymentId)}
                      className={getButtonClassName({ variant: 'secondary', size: 'sm', fullWidth: true })}
                    >
                      {t.continuePayment}
                    </Link>
                  </div>
                )}
              </section>
            </div>

            <CancelOrderDialog
              open={cancelDialogOpen}
              orderId={order.id}
              paymentId={order.paymentId}
              isPending={cancelMutation.isPending}
              onClose={() => setCancelDialogOpen(false)}
              onConfirm={() => void handleConfirmCancel()}
            />
          </div>
        ) : null}
      </Gate>
    </div>
  )
}
