import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useI18n } from '@/app/providers/i18n-context'
import type { OrderStatus, OrderWithItems } from '@/contracts/order.contract'
import { CancelOrderDialog } from '@/features/orders/CancelOrderDialog'
import { OrderMilestoneRow, OrderStatusLabel } from '@/features/orders/OrderMilestoneRow'
import {
  ORDER_STATUS_LIST,
  computeOrderTotal,
  getOrderStatusLabel,
  parseOrderStatusParam,
  useCancelOrderMutation,
  useOrders,
} from '@/features/orders/useOrders'
import { cn } from '@/lib/cn'
import { formatDateTime, formatVND } from '@/lib/format'
import { resolveTranslation } from '@/lib/i18n'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Pagination } from '@/ui/Pagination'
import { StudioImage } from '@/ui/StudioImage'
import { getButtonClassName } from '@/ui/button-styles'

const ORDERS_PER_PAGE = 10
const PREVIEW_ITEMS_LIMIT = 3

function OrdersListSkeleton() {
  return (
    <div className="flex flex-col">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="flex flex-col gap-4 border-b border-border py-6">
          <div className="flex items-center justify-between gap-4">
            <div className="skeleton-pulse h-4 w-44 rounded-[var(--radius-xs)] bg-surface" />
            <div className="skeleton-pulse h-4 w-28 rounded-[var(--radius-xs)] bg-surface" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((__, stepIdx) => (
              <div key={stepIdx} className="flex flex-col gap-1.5">
                <div className="skeleton-pulse h-[2px] w-full bg-surface" />
                <div className="skeleton-pulse h-3 w-16 rounded-[var(--radius-xs)] bg-surface" />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3.5">
            <div className="skeleton-pulse h-[68px] w-[56px] shrink-0 rounded-[var(--radius-xs)] bg-surface" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="skeleton-pulse h-4 w-2/3 rounded-[var(--radius-xs)] bg-surface" />
              <div className="skeleton-pulse h-3 w-1/3 rounded-[var(--radius-xs)] bg-surface" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function OrdersScreen() {
  const { lang, t } = useI18n()
  const [searchParams, setSearchParams] = useSearchParams()
  const cancelMutation = useCancelOrderMutation()

  const [cancelTarget, setCancelTarget] = useState<OrderWithItems | null>(null)

  const activeStatus = parseOrderStatusParam(searchParams.get('status'))
  const rawPage = Number(searchParams.get('page') ?? '1')
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1

  const ordersQuery = useOrders({
    page,
    limit: ORDERS_PER_PAGE,
    status: activeStatus,
  })

  const orders = ordersQuery.data?.data ?? []
  const totalPages = ordersQuery.data?.totalPages ?? 1

  const tabs: Array<{ value: OrderStatus | undefined; label: string }> = [
    { value: undefined, label: t.orderStatusAll },
    ...ORDER_STATUS_LIST.map((status) => ({
      value: status,
      label: getOrderStatusLabel(status, t),
    })),
  ]

  const handleStatusChange = (nextStatus: OrderStatus | undefined) => {
    const nextParams = new URLSearchParams()
    if (nextStatus) {
      nextParams.set('status', nextStatus)
    }
    setSearchParams(nextParams)
  }

  const handlePageChange = (nextPage: number) => {
    const nextParams = new URLSearchParams()
    if (activeStatus) {
      nextParams.set('status', activeStatus)
    }
    if (nextPage > 1) {
      nextParams.set('page', String(nextPage))
    }
    setSearchParams(nextParams)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleConfirmCancel = async () => {
    if (!cancelTarget) {
      return
    }
    try {
      await cancelMutation.mutateAsync(cancelTarget.id)
      setCancelTarget(null)
    } catch {
      // Error toast already handled by useCancelOrderMutation
    }
  }

  return (
    <div className="animate-page-enter flex flex-col">
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.ordersTitle}</h1>
      </div>

      {/* Horizontal Underline Status Tabs */}
      <div
        role="tablist"
        aria-label={t.ordersTitle}
        className="mt-6 flex items-center gap-6 overflow-x-auto border-b border-border"
      >
        {tabs.map((tab) => {
          const isSelected = tab.value === activeStatus
          return (
            <button
              key={tab.value ?? 'ALL'}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleStatusChange(tab.value)}
              className={cn(
                'py-3 text-[13.5px] whitespace-nowrap border-b-[1.5px] -mb-px transition-[color,border-color] duration-150 cursor-pointer',
                isSelected
                  ? 'border-ink font-semibold text-ink'
                  : 'border-transparent font-medium text-ink-muted hover:text-ink',
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      <Gate
        isLoading={ordersQuery.isLoading}
        isError={ordersQuery.isError}
        error={ordersQuery.error}
        isEmpty={!ordersQuery.isLoading && !ordersQuery.isError && orders.length === 0}
        onRetry={() => void ordersQuery.refetch()}
        skeleton={<OrdersListSkeleton />}
        emptyState={
          <EmptyState
            title={t.ordersEmptyTitle}
            description={t.ordersEmptyDesc}
            action={
              <Link to={ROUTES.products} className={getButtonClassName({ variant: 'primary', size: 'sm' })}>
                {t.heroCta}
              </Link>
            }
          />
        }
      >
        <div className="flex flex-col">
          {orders.map((order) => {
            const totalAmount = computeOrderTotal(order.items)
            const visibleItems = order.items.slice(0, PREVIEW_ITEMS_LIMIT)
            const remainingCount = order.items.length - visibleItems.length

            return (
              <article key={order.id} className="flex flex-col gap-4 border-b border-border py-6">
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <Link
                      to={ROUTES.accountOrderDetail(order.id)}
                      className="font-mono text-[14.5px] font-semibold text-ink hover:underline"
                    >
                      #{order.id}
                    </Link>
                    <span className="font-mono text-[12.5px] text-ink-muted">Pay #{order.paymentId}</span>
                    <span className="text-[12.5px] text-ink-muted">{formatDateTime(order.createdAt, lang)}</span>
                  </div>

                  <OrderStatusLabel status={order.status} />
                </div>

                {/* 4-Step Milestone Bar */}
                <OrderMilestoneRow status={order.status} />

                {/* Items Preview */}
                <div className="flex flex-col gap-3 pt-1">
                  {visibleItems.map((item) => {
                    const translated = resolveTranslation(item.productTranslations, item.productName, '', lang)
                    const lineTotal = item.skuPrice * item.quantity
                    return (
                      <Link
                        key={item.id}
                        to={ROUTES.accountOrderDetail(order.id)}
                        className="group flex items-center gap-3.5 rounded-[var(--radius-sm)] transition-opacity duration-150 hover:opacity-85"
                      >
                        <StudioImage
                          src={item.image}
                          hint={`${item.productName} ${item.skuValue}`}
                          alt={translated.name}
                          wrapperClassName="h-[68px] w-[56px] shrink-0 rounded-[var(--radius-xs)]"
                        />
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate text-[14px] font-medium text-ink group-hover:underline">
                            {translated.name}
                          </span>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-ink-muted">
                            {item.skuValue ? <span>{item.skuValue}</span> : null}
                            <span className="tabular-price">x{item.quantity}</span>
                          </div>
                        </div>
                        <span className="tabular-price shrink-0 text-[13.5px] font-medium text-ink">
                          {formatVND(lineTotal)}
                        </span>
                      </Link>
                    )
                  })}

                  {remainingCount > 0 && (
                    <Link
                      to={ROUTES.accountOrderDetail(order.id)}
                      className="text-[12.5px] font-medium text-ink-muted hover:text-ink transition-colors duration-150"
                    >
                      +{remainingCount} {t.itemsCount}
                    </Link>
                  )}
                </div>

                {/* Footer Actions & Total */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex flex-wrap items-center gap-4">
                    {order.status === 'PENDING_PAYMENT' && (
                      <>
                        <Link
                          to={ROUTES.payment(order.paymentId)}
                          className={getButtonClassName({ variant: 'primary', size: 'sm' })}
                        >
                          {t.continuePayment}
                        </Link>
                        <Button variant="row-danger" onClick={() => setCancelTarget(order)}>
                          {t.cancelOrder}
                        </Button>
                      </>
                    )}

                    <Link
                      to={ROUTES.accountOrderDetail(order.id)}
                      className="text-[13px] font-medium text-ink underline underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                    >
                      {t.orderDetailTitle}
                    </Link>
                  </div>

                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[12.5px] text-ink-muted">{t.totalPaymentLabel}</span>
                    <span className="tabular-price text-[16px] font-semibold text-ink">{formatVND(totalAmount)}</span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
      </Gate>

      <CancelOrderDialog
        open={cancelTarget !== null}
        orderId={cancelTarget?.id ?? null}
        paymentId={cancelTarget?.paymentId ?? null}
        isPending={cancelMutation.isPending}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => void handleConfirmCancel()}
      />
    </div>
  )
}
