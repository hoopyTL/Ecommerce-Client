import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useI18n, type CopyDictionary } from '@/app/providers/i18n-context'
import type { OrderStatus, ProductSKUSnapshot } from '@/contracts/order.contract'
import { normalizeApiError } from '@/lib/api'
import { cancelOrder, getOrderDetail, getOrders, type GetOrdersParams } from './orders.api'

export const ORDER_STATUS_LIST: readonly OrderStatus[] = [
  'PENDING_PAYMENT',
  'PENDING_PICKUP',
  'PENDING_DELIVERY',
  'DELIVERED',
  'RETURNED',
  'CANCELLED',
]

export function parseOrderStatusParam(raw: string | null): OrderStatus | undefined {
  if (!raw) {
    return undefined
  }
  return ORDER_STATUS_LIST.find((status) => status === raw)
}

export function getOrderStatusLabel(status: OrderStatus, t: CopyDictionary): string {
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

export function computeOrderTotal(items: ProductSKUSnapshot[]): number {
  return items.reduce((sum, item) => sum + item.skuPrice * item.quantity, 0)
}

export function useOrders(params: GetOrdersParams) {
  const page = params.page ?? 1
  const limit = params.limit ?? 10
  const status = params.status

  return useQuery({
    queryKey: ['orders', 'list', { page, limit, status: status ?? null }],
    queryFn: () => getOrders({ page, limit, status }),
  })
}

export function useOrderDetail(orderId: number | null) {
  const isValid = typeof orderId === 'number' && Number.isInteger(orderId) && orderId > 0

  return useQuery({
    queryKey: ['orders', 'detail', orderId],
    queryFn: () => getOrderDetail(orderId as number),
    enabled: isValid,
  })
}

export function useCancelOrderMutation() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  return useMutation({
    mutationFn: (orderId: number) => cancelOrder(orderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['payment'] })
      toast.success(t.orderCancelledToast)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })
}
