import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { OrderStatus, OrderWithItems } from '@/contracts/order.contract'
import {
  getAllowedOrderTransitions,
  useManageOrders,
  useManageOrderStatusMutation,
} from '@/features/seller/useManageOrders'
import { formatDateTime, formatVND } from '@/lib/format'
import { hasPermission, isAdminUser, PERMISSIONS } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { getButtonClassName } from '@/ui/button-styles'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Pagination } from '@/ui/Pagination'
import { TableSkeleton } from '@/ui/Skeleton'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/ui/Table'
import { Tabs, TabsList, TabsTrigger } from '@/ui/Tabs'

const ORDER_TABS: Array<{ value: 'ALL' | OrderStatus }> = [
  { value: 'ALL' },
  { value: 'PENDING_PAYMENT' },
  { value: 'PENDING_PICKUP' },
  { value: 'PENDING_DELIVERY' },
  { value: 'DELIVERED' },
  { value: 'RETURNED' },
  { value: 'CANCELLED' },
]

export function SellerOrdersScreen() {
  const { user } = useAuth()
  const { lang, t } = useI18n()
  const [searchParams, setSearchParams] = useSearchParams()

  const adminMode = isAdminUser(user)
  const canUpdateStatus = hasPermission(user, PERMISSIONS.MANAGE_ORDERS_UPDATE_STATUS)

  const page = Math.max(1, Number(searchParams.get('page') ?? 1) || 1)
  const statusParam = (searchParams.get('status') as OrderStatus | null) ?? undefined
  const shopIdParam = searchParams.get('shopId') ?? ''
  const userIdParam = searchParams.get('userId') ?? ''

  const [shopFilterInput, setShopFilterInput] = useState(shopIdParam)
  const [userFilterInput, setUserFilterInput] = useState(userIdParam)
  const [pendingTransition, setPendingTransition] = useState<{
    order: OrderWithItems
    targetStatus: OrderStatus
  } | null>(null)

  const queryParams = useMemo(() => {
    const parsedShop = Number(shopIdParam)
    const parsedUser = Number(userIdParam)
    return {
      page,
      limit: 12,
      status: statusParam,
      shopId: adminMode && Number.isInteger(parsedShop) && parsedShop > 0 ? parsedShop : undefined,
      userId: adminMode && Number.isInteger(parsedUser) && parsedUser > 0 ? parsedUser : undefined,
    }
  }, [page, statusParam, shopIdParam, userIdParam, adminMode])

  const ordersQuery = useManageOrders(queryParams)
  const statusMutation = useManageOrderStatusMutation()

  const orders = ordersQuery.data?.data ?? []
  const totalPages = ordersQuery.data?.totalPages ?? 1

  const updateParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, val]) => {
      if (!val) {
        next.delete(key)
      } else {
        next.set(key, val)
      }
    })
    setSearchParams(next, { replace: true })
  }

  const getStatusLabel = (status: 'ALL' | OrderStatus): string => {
    switch (status) {
      case 'ALL':
        return t.orderStatusAll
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

  const handleConfirmTransition = () => {
    if (!pendingTransition) {
      return
    }
    const { order, targetStatus } = pendingTransition
    setPendingTransition(null)
    statusMutation.mutate({ orderId: order.id, status: targetStatus })
  }

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault()
    updateParams({
      shopId: shopFilterInput.trim() || null,
      userId: userFilterInput.trim() || null,
      page: '1',
    })
  }

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      <div>
        <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.sellerOrdersTitle}</h1>
        <p className="m-0 mt-1 text-[14px] text-ink-muted">{t.sellerOrdersSub}</p>
      </div>

      <Tabs
        value={statusParam ?? 'ALL'}
        onValueChange={(val) => updateParams({ status: val === 'ALL' ? null : val, page: '1' })}
      >
        <TabsList>
          {ORDER_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {getStatusLabel(tab.value)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {adminMode && (
        <form onSubmit={handleApplyFilters} className="flex flex-wrap items-center gap-2.5">
          <input
            type="number"
            min={1}
            value={shopFilterInput}
            onChange={(e) => setShopFilterInput(e.target.value)}
            placeholder={t.sellerFilterShopId}
            aria-label={t.sellerFilterShopId}
            className="h-[38px] w-[180px] rounded-[var(--radius-sm)] border border-border-strong bg-bg px-3 text-[13.5px] text-ink placeholder:text-ink-muted"
          />
          <input
            type="number"
            min={1}
            value={userFilterInput}
            onChange={(e) => setUserFilterInput(e.target.value)}
            placeholder={t.sellerFilterUserId}
            aria-label={t.sellerFilterUserId}
            className="h-[38px] w-[180px] rounded-[var(--radius-sm)] border border-border-strong bg-bg px-3 text-[13.5px] text-ink placeholder:text-ink-muted"
          />
          <Button type="submit" variant="secondary" size="sm">
            {t.applyPrice}
          </Button>
          {(shopIdParam || userIdParam) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setShopFilterInput('')
                setUserFilterInput('')
                updateParams({ shopId: null, userId: null, page: '1' })
              }}
            >
              {t.resetFilters}
            </Button>
          )}
        </form>
      )}

      <Gate
        isLoading={ordersQuery.isLoading}
        isError={ordersQuery.isError}
        error={ordersQuery.error}
        isEmpty={orders.length === 0}
        onRetry={() => void ordersQuery.refetch()}
        skeleton={<TableSkeleton rows={6} />}
        emptyState={<EmptyState title={t.sellerOrdersEmptyTitle} description={t.sellerOrdersEmptyDesc} />}
      >
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>{t.orderItemsHeading}</TableHead>
                <TableHead>{t.subtotal}</TableHead>
                <TableHead>{t.adminUserStatusLabel}</TableHead>
                <TableHead className="text-right">{t.sellerTransitionAction}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const orderTotal = order.items.reduce((sum, item) => sum + item.skuPrice * item.quantity, 0)
                const transitions = canUpdateStatus
                  ? getAllowedOrderTransitions(order.status, adminMode)
                  : []
                const isCancelled = order.status === 'CANCELLED'
                const isFinished = order.status === 'DELIVERED' || order.status === 'RETURNED'

                return (
                  <TableRow key={order.id}>
                    <TableCell className="whitespace-nowrap">
                      <Link
                        to={ROUTES.sellerOrderDetail(order.id)}
                        className="font-mono text-[13.5px] font-semibold text-ink hover:underline"
                      >
                        #{order.id}
                      </Link>
                      <div className="mt-0.5 text-[12px] text-ink-muted">
                        {formatDateTime(order.createdAt, lang)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-ink">{order.receiver.name}</div>
                      <div className="mt-0.5 text-[12.5px] text-ink-muted">
                        {order.items.length} {t.itemsCount}
                      </div>
                    </TableCell>
                    <TableCell className="tabular-price whitespace-nowrap font-semibold text-ink">
                      {formatVND(orderTotal)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span
                        className={
                          isCancelled
                            ? 'text-[13.5px] font-medium text-status-cancelled'
                            : isFinished
                              ? 'text-[13.5px] font-medium text-ink-muted'
                              : 'text-[13.5px] font-semibold text-ink'
                        }
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {transitions.map((nextStatus) => {
                          const isDestructive = nextStatus === 'CANCELLED' || nextStatus === 'RETURNED'
                          return (
                            <Button
                              key={nextStatus}
                              variant={isDestructive ? 'row-danger' : 'secondary'}
                              size="sm"
                              onClick={() => setPendingTransition({ order, targetStatus: nextStatus })}
                            >
                              {getActionLabel(nextStatus)}
                            </Button>
                          )
                        })}
                        <Link
                          to={ROUTES.sellerOrderDetail(order.id)}
                          className={getButtonClassName({ variant: 'ghost', size: 'sm' })}
                        >
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
        />
      </Gate>

      <ConfirmDialog
        open={Boolean(pendingTransition)}
        onClose={() => setPendingTransition(null)}
        onConfirm={handleConfirmTransition}
        title={t.sellerTransitionConfirmTitle}
        description={
          pendingTransition
            ? `${t.sellerTransitionConfirmDesc} (#${pendingTransition.order.id} -> ${getStatusLabel(
                pendingTransition.targetStatus,
              )})`
            : t.sellerTransitionConfirmDesc
        }
        confirmLabel={pendingTransition ? getActionLabel(pendingTransition.targetStatus) : t.actionSave}
        cancelLabel={t.actionCancel}
        destructive={
          pendingTransition?.targetStatus === 'CANCELLED' || pendingTransition?.targetStatus === 'RETURNED'
        }
      />
    </div>
  )
}
