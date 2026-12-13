import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ChevronLeft } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { OrderStatus } from '@/contracts/order.contract'
import {
  getAllowedOrderTransitions,
  useManageOrderDetail,
  useManageOrderStatusMutation,
} from '@/features/seller/useManageOrders'
import { formatDateTime, formatVND } from '@/lib/format'
import { resolveTranslation } from '@/lib/i18n'
import { hasPermission, isAdminUser, PERMISSIONS } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Gate } from '@/ui/Gate'
import { PageSkeleton } from '@/ui/Skeleton'
import { StudioImage } from '@/ui/StudioImage'

export function SellerOrderDetailScreen() {
  const { orderId } = useParams()
  const numericId = Number(orderId)
  const validId = Number.isInteger(numericId) && numericId > 0 ? numericId : null

  const { user } = useAuth()
  const { lang, t } = useI18n()
  const adminMode = isAdminUser(user)
  const canUpdateStatus = hasPermission(user, PERMISSIONS.MANAGE_ORDERS_UPDATE_STATUS)

  const detailQuery = useManageOrderDetail(validId)
  const statusMutation = useManageOrderStatusMutation()
  const [confirmTarget, setConfirmTarget] = useState<OrderStatus | null>(null)

  const order = detailQuery.data

  const getStatusLabel = (status: OrderStatus): string => {
    switch (status) {
      case 'PENDING_PAYMENT':
        return t.orderStatusPendingPayment
      case 'PENDING_PICKUP':
        return t.orderStatusPendingPickup
      case 'PENDING_DELIVERY':
        return t.orderStatusPendingDelivery
      case 'DELIVERED':
        return t.orderStatusDelivered
      case 'RETURNED':
        return t.orderStatusReturned
      case 'CANCELLED':
        return t.orderStatusCancelled
    }
  }

  const getActionLabel = (target: OrderStatus): string => {
    switch (target) {
      case 'PENDING_DELIVERY':
        return t.sellerTransitionToDelivery
      case 'DELIVERED':
        return t.sellerTransitionToDelivered
      case 'RETURNED':
        return t.sellerTransitionToReturned
      case 'CANCELLED':
        return t.sellerTransitionToCancelled
      default:
        return getStatusLabel(target)
    }
  }

  const transitions = order && canUpdateStatus ? getAllowedOrderTransitions(order.status, adminMode) : []
  const orderTotal = order ? order.items.reduce((sum, item) => sum + item.skuPrice * item.quantity, 0) : 0

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      <div>
        <Link
          to={ROUTES.sellerOrders}
          className="mb-3 inline-flex items-center gap-1 text-[13.5px] font-medium text-ink-muted hover:text-ink transition-colors duration-150"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>{t.sellerOrdersTitle}</span>
        </Link>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">
            {t.sellerOrderDetailTitle} {validId ? <span className="font-mono">#{validId}</span> : null}
          </h1>
          {order && (
            <span className="text-[14px] font-semibold text-ink">{getStatusLabel(order.status)}</span>
          )}
        </div>
      </div>

      <Gate
        isLoading={detailQuery.isLoading}
        isError={detailQuery.isError || !validId}
        error={detailQuery.error ?? new Error('Error.OrderNotFound')}
        onRetry={() => void detailQuery.refetch()}
        skeleton={<PageSkeleton />}
      >
        {order && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_0.9fr] items-start">
            <div className="flex flex-col gap-6">
              {transitions.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
                  <span className="text-[14px] font-semibold text-ink">{t.sellerTransitionAction}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {transitions.map((nextStatus) => {
                      const isDestructive = nextStatus === 'CANCELLED' || nextStatus === 'RETURNED'
                      return (
                        <Button
                          key={nextStatus}
                          variant={isDestructive ? 'danger' : 'primary'}
                          size="sm"
                          onClick={() => setConfirmTarget(nextStatus)}
                        >
                          {getActionLabel(nextStatus)}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div>
                <h2 className="m-0 mb-3 text-[16px] font-semibold text-ink">{t.orderItemsHeading}</h2>
                <div className="divide-y divide-border border-y border-border">
                  {order.items.map((item) => {
                    const txt = resolveTranslation(item.productTranslations, item.productName, '', lang)
                    return (
                      <div key={item.id} className="flex items-start gap-4 py-4">
                        <StudioImage
                          src={item.image}
                          hint={`${item.productName} ${item.skuValue}`}
                          alt={txt.name}
                          wrapperClassName="h-[84px] w-[68px] shrink-0 rounded-[var(--radius-xs)]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-ink">{txt.name}</div>
                          {item.skuValue && (
                            <div className="mt-0.5 font-mono text-[12.5px] text-ink-muted">{item.skuValue}</div>
                          )}
                          <div className="mt-1 text-[13px] text-ink-muted">
                            {formatVND(item.skuPrice)} × {item.quantity}
                          </div>
                        </div>
                        <div className="tabular-price shrink-0 font-semibold text-ink">
                          {formatVND(item.skuPrice * item.quantity)}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <aside className="flex flex-col gap-5 rounded-[var(--radius-md)] border border-border bg-surface p-5">
              <div className="flex flex-col gap-1.5 border-b border-border pb-4">
                <h3 className="m-0 text-[14px] font-semibold text-ink">{t.orderPaymentHeading}</h3>
                <div className="flex justify-between text-[13.5px]">
                  <span className="text-ink-muted">{t.paymentSessionLabel}</span>
                  <span className="font-mono text-ink">#{order.payment.id}</span>
                </div>
                <div className="flex justify-between text-[13.5px]">
                  <span className="text-ink-muted">{t.paymentStatusLabel}</span>
                  <span className="font-semibold text-ink">{order.payment.status}</span>
                </div>
                <div className="flex justify-between text-[13.5px]">
                  <span className="text-ink-muted">{t.subtotal}</span>
                  <span className="tabular-price font-semibold text-ink">{formatVND(orderTotal)}</span>
                </div>
              </div>

              <div className="flex flex-col gap-1 text-[13.5px]">
                <h3 className="m-0 mb-1 text-[14px] font-semibold text-ink">{order.receiver.name}</h3>
                <div className="font-mono text-ink-muted">{order.receiver.phone}</div>
                <div className="text-ink-muted leading-relaxed">{order.receiver.address}</div>
                <div className="mt-2 text-[12.5px] text-ink-muted">{formatDateTime(order.createdAt, lang)}</div>
              </div>
            </aside>
          </div>
        )}
      </Gate>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onClose={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (!order || !confirmTarget) {
            return
          }
          const target = confirmTarget
          setConfirmTarget(null)
          statusMutation.mutate({ orderId: order.id, status: target })
        }}
        title={t.sellerTransitionConfirmTitle}
        description={
          confirmTarget
            ? `${t.sellerTransitionConfirmDesc} (${getStatusLabel(confirmTarget)})`
            : t.sellerTransitionConfirmDesc
        }
        confirmLabel={confirmTarget ? getActionLabel(confirmTarget) : t.actionSave}
        cancelLabel={t.actionCancel}
        destructive={confirmTarget === 'CANCELLED' || confirmTarget === 'RETURNED'}
      />
    </div>
  )
}
