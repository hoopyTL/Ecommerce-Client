import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Check, CheckCircle2, ChevronRight, Clock, Copy, Loader2, XCircle } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { OrderStatus } from '@/contracts/order.contract'
import { cancelOrder } from '@/features/orders/orders.api'
import { usePaymentSession } from '@/features/payment/usePaymentSession'
import { normalizeApiError } from '@/lib/api'
import { formatDateTime, formatVND } from '@/lib/format'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { getButtonClassName } from '@/ui/button-styles'
import { Dialog } from '@/ui/Dialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'

function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function PaymentQrScreen() {
  const { paymentId } = useParams()
  const numericId = Number(paymentId)
  const validId = Number.isInteger(numericId) && numericId > 0 ? numericId : null

  const { lang, t } = useI18n()
  const queryClient = useQueryClient()
  const paymentQuery = usePaymentSession(validId)
  const payment = paymentQuery.data

  const [nowMs, setNowMs] = useState(() => Date.now())
  const [copied, setCopied] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  const expiresAtMs = useMemo(() => {
    if (!payment?.expiresAt) {
      return 0
    }
    const parsed = new Date(payment.expiresAt).getTime()
    return Number.isNaN(parsed) ? 0 : parsed
  }, [payment?.expiresAt])

  const remainingMs = Math.max(0, expiresAtMs - nowMs)
  const isExpired = Boolean(payment && payment.status === 'PENDING' && expiresAtMs > 0 && remainingMs === 0)
  const isActivePending = Boolean(payment && payment.status === 'PENDING' && !isExpired)

  useEffect(() => {
    if (!isActivePending) {
      return
    }
    setNowMs(Date.now())
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isActivePending, expiresAtMs])

  useEffect(() => {
    if (!isActivePending && cancelDialogOpen) {
      setCancelDialogOpen(false)
    }
  }, [isActivePending, cancelDialogOpen])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const cancellableOrder = useMemo(() => {
    if (!payment || !isActivePending) {
      return null
    }
    const firstOrder = payment.orders[0]
    if (firstOrder && firstOrder.status === 'PENDING_PAYMENT') {
      return firstOrder
    }
    return payment.orders.find((order) => order.status === 'PENDING_PAYMENT') ?? null
  }, [payment, isActivePending])

  const cancelMutation = useMutation({
    mutationFn: (orderId: number) => cancelOrder(orderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['payment', validId] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      setCancelDialogOpen(false)
      toast.success(t.orderCancelledToast)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })

  const handleCopyCode = async () => {
    if (!payment) {
      return
    }
    try {
      await navigator.clipboard.writeText(payment.paymentCode)
      setCopied(true)
      toast.success(t.copiedToast)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      toast.error(lang === 'vi' ? 'Không thể sao chép vào bộ nhớ tạm.' : 'Unable to copy to clipboard.')
    }
  }

  const getOrderStatusLabel = (status: OrderStatus): string => {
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

  return (
    <div className="animate-page-enter mx-auto max-w-[1120px] px-4 py-8 pb-24 sm:px-6 lg:pb-20">
      <header className="mb-8 border-b border-border pb-5">
        <h1 className="m-0 text-[30px] font-bold leading-[1.18] tracking-[-0.02em] text-ink">
          {t.paymentTitle}
        </h1>
        <p className="mt-1.5 mb-0 text-[14.5px] text-ink-muted">{t.paymentSub}</p>
      </header>

      <Gate
        isLoading={validId !== null && paymentQuery.isLoading}
        isError={validId !== null && paymentQuery.isError}
        error={paymentQuery.error}
        isEmpty={!validId || (!paymentQuery.isLoading && !paymentQuery.isError && !payment)}
        onRetry={() => void paymentQuery.refetch()}
        emptyState={
          <EmptyState
            title={lang === 'vi' ? 'Không tìm thấy phiên thanh toán' : 'Payment session not found'}
            description={
              lang === 'vi'
                ? 'Mã phiên thanh toán không hợp lệ hoặc không còn tồn tại.'
                : 'This payment session identifier is invalid or no longer exists.'
            }
            action={
              <Link to={ROUTES.accountOrders} className={getButtonClassName({ variant: 'primary', size: 'sm' })}>
                {t.viewMyOrders}
              </Link>
            }
          />
        }
        skeleton={
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
            <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6">
              <div className="skeleton-pulse mx-auto size-[252px] rounded-[var(--radius-md)] bg-bg" />
              <div className="mt-6 flex flex-col gap-3">
                <div className="skeleton-pulse h-5 w-1/2 rounded-[var(--radius-xs)] bg-bg" />
                <div className="skeleton-pulse h-8 w-2/3 rounded-[var(--radius-xs)] bg-bg" />
              </div>
            </div>
            <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6">
              <div className="skeleton-pulse h-5 w-1/2 rounded-[var(--radius-xs)] bg-bg" />
              <div className="mt-4 flex flex-col gap-3">
                <div className="skeleton-pulse h-14 rounded-[var(--radius-sm)] bg-bg" />
                <div className="skeleton-pulse h-14 rounded-[var(--radius-sm)] bg-bg" />
              </div>
            </div>
          </div>
        }
      >
        {payment && (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_360px]">
            {/* Primary Payment Panel */}
            <div>
              {payment.status === 'SUCCESS' ? (
                <section className="rounded-[var(--radius-md)] border border-success/40 bg-surface p-6 sm:p-8">
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-success" aria-hidden="true" />
                    <div>
                      <h2 className="m-0 text-[22px] font-semibold tracking-[-0.015em] text-success">
                        {t.paymentSuccessTitle}
                      </h2>
                      <p className="mt-1.5 mb-0 text-[14.5px] text-ink-muted">{t.paymentSuccessDesc}</p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
                    <div>
                      <div className="text-[12.5px] font-medium text-ink-muted">{t.paymentCodeLabel}</div>
                      <div className="mt-1 font-mono text-[15px] font-medium text-ink">
                        {payment.paymentCode}
                      </div>
                    </div>
                    <div>
                      <div className="text-[12.5px] font-medium text-ink-muted">{t.totalPaymentLabel}</div>
                      <div className="tabular-price mt-1 text-[20px] font-semibold text-ink">
                        {formatVND(payment.totalAmount)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to={ROUTES.accountOrders}
                      className={getButtonClassName({ variant: 'primary' })}
                    >
                      {t.viewMyOrders}
                    </Link>
                    <Link
                      to={ROUTES.products}
                      className={getButtonClassName({ variant: 'secondary' })}
                    >
                      {t.heroCta}
                    </Link>
                  </div>
                </section>
              ) : payment.status === 'FAILED' || isExpired ? (
                <section className="rounded-[var(--radius-md)] border border-border bg-surface p-6 sm:p-8">
                  <div className="flex items-start gap-3.5">
                    {isExpired ? (
                      <Clock className="mt-0.5 size-6 shrink-0 text-status-cancelled" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 size-6 shrink-0 text-status-cancelled" aria-hidden="true" />
                    )}
                    <div>
                      <h2 className="m-0 text-[22px] font-semibold tracking-[-0.015em] text-ink">
                        {isExpired ? t.paymentExpiredTitle : t.paymentFailedTitle}
                      </h2>
                      <p className="mt-1.5 mb-0 text-[14.5px] text-ink-muted">
                        {isExpired ? t.paymentExpiredDesc : t.paymentFailedDesc}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
                    <div>
                      <div className="text-[12.5px] font-medium text-ink-muted">{t.paymentCodeLabel}</div>
                      <div className="mt-1 font-mono text-[15px] font-medium text-ink-muted">
                        {payment.paymentCode}
                      </div>
                    </div>
                    <div>
                      <div className="text-[12.5px] font-medium text-ink-muted">{t.totalPaymentLabel}</div>
                      <div className="tabular-price mt-1 text-[20px] font-semibold text-ink">
                        {formatVND(payment.totalAmount)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      to={ROUTES.cart}
                      className={getButtonClassName({ variant: 'primary' })}
                    >
                      {t.backToCart}
                    </Link>
                    <Link
                      to={ROUTES.accountOrders}
                      className={getButtonClassName({ variant: 'secondary' })}
                    >
                      {t.viewMyOrders}
                    </Link>
                  </div>
                </section>
              ) : (
                <section className="rounded-[var(--radius-md)] border border-border bg-surface p-6 sm:p-8">
                  {/* Active Pending Monochrome Status */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                    <div className="flex items-center gap-2.5 text-[14px] font-medium text-ink">
                      <Loader2 className="size-4 shrink-0 animate-spin text-ink" aria-hidden="true" />
                      <span>{t.paymentPendingStatus}</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-[12.5px] text-ink-muted">{t.paymentExpiresIn}</span>
                      <span className="tabular-price font-mono text-[16px] font-semibold text-ink">
                        {formatCountdown(remainingMs)}
                      </span>
                    </div>
                  </div>

                  {/* QR + Transfer Reference Grid */}
                  <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
                    <div className="inline-block shrink-0 rounded-[var(--radius-md)] bg-white p-4">
                      <QRCodeSVG
                        value={`VENDORA|${payment.paymentCode}|${payment.totalAmount}`}
                        size={220}
                        level="M"
                        bgColor="#FFFFFF"
                        fgColor="#111111"
                      />
                    </div>

                    <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
                      <div>
                        <div className="text-[12.5px] font-medium text-ink-muted">{t.totalPaymentLabel}</div>
                        <div className="tabular-price mt-1 text-[28px] font-bold tracking-[-0.02em] text-ink">
                          {formatVND(payment.totalAmount)}
                        </div>
                      </div>

                      <div>
                        <div className="text-[12.5px] font-medium text-ink-muted">{t.paymentCodeLabel}</div>
                        <div className="mt-1.5 flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-border bg-bg px-3.5 py-2.5">
                          <span className="truncate font-mono text-[15px] font-semibold text-ink">
                            {payment.paymentCode}
                          </span>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => void handleCopyCode()}
                            className="shrink-0"
                          >
                            {copied ? (
                              <Check className="size-3.5" aria-hidden="true" />
                            ) : (
                              <Copy className="size-3.5" aria-hidden="true" />
                            )}
                            <span>{t.copyCode}</span>
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Link
                          to={ROUTES.accountOrders}
                          className={getButtonClassName({ variant: 'secondary', size: 'sm' })}
                        >
                          {t.viewMyOrders}
                        </Link>
                        {cancellableOrder && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setCancelDialogOpen(true)}
                          >
                            {t.cancelPaymentSession}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>

            {/* Right Column: Orders in Session */}
            <aside className="rounded-[var(--radius-md)] border border-border bg-bg p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-2 border-b border-border pb-3.5">
                <h2 className="m-0 text-[16px] font-semibold text-ink">{t.ordersInSession}</h2>
                <span className="tabular-price text-[13px] text-ink-muted">
                  {payment.orders.length}
                </span>
              </div>

              <div className="mt-3 divide-y divide-border">
                {payment.orders.map((order) => (
                  <Link
                    key={order.id}
                    to={ROUTES.accountOrderDetail(order.id)}
                    className="group flex items-center justify-between gap-3 py-3.5 transition-colors duration-150 hover:text-ink"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[14px] font-semibold text-ink group-hover:underline">
                          #{order.id}
                        </span>
                        <span
                          className={
                            order.status === 'CANCELLED'
                              ? 'text-[12.5px] font-medium text-status-cancelled'
                              : order.status === 'DELIVERED' || order.status === 'RETURNED'
                                ? 'text-[12.5px] font-medium text-ink-muted'
                                : 'text-[12.5px] font-semibold text-ink'
                          }
                        >
                          {getOrderStatusLabel(order.status)}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[12px] text-ink-muted">
                        {formatDateTime(order.createdAt, lang)}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="tabular-price text-[14px] font-semibold text-ink">
                        {formatVND(order.totalAmount)}
                      </span>
                      <ChevronRight
                        className="size-4 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </aside>
          </div>
        )}
      </Gate>

      <Dialog
        open={cancelDialogOpen}
        onClose={() => {
          if (!cancelMutation.isPending) {
            setCancelDialogOpen(false)
          }
        }}
        title={t.cancelOrderDialogTitle}
      >
        <p className="mt-0 mb-6 text-[14px] leading-relaxed text-ink-muted">
          {t.cancelOrderDialogDesc}
        </p>
        <div className="flex items-center justify-end gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            disabled={cancelMutation.isPending}
            onClick={() => setCancelDialogOpen(false)}
          >
            {t.keepOrder}
          </Button>
          <Button
            variant="danger"
            size="sm"
            isLoading={cancelMutation.isPending}
            onClick={() => {
              if (cancellableOrder) {
                cancelMutation.mutate(cancellableOrder.id)
              }
            }}
          >
            {t.confirmCancelOrder}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
