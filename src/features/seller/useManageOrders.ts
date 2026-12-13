import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { PaginatedResponse } from '@/contracts/common.contract'
import type { OrderDetail, OrderStatus, OrderWithItems } from '@/contracts/order.contract'
import type { ManageOrdersQuery } from '@/contracts/seller.contract'
import { normalizeApiError } from '@/lib/api'
import { getManageOrderDetail, getManageOrders, updateManageOrderStatus } from './manage-orders.api'

type OrderListSnapshot = Array<[QueryKey, PaginatedResponse<OrderWithItems> | undefined]>
type OrderDetailSnapshot = Array<[QueryKey, OrderDetail | undefined]>

/**
 * Matches Ecommerce-API-NestJS ManageOrderController lifecycle matrix 1-to-1.
 */
export function getAllowedOrderTransitions(currentStatus: OrderStatus, isAdmin: boolean): OrderStatus[] {
  switch (currentStatus) {
    case 'PENDING_PAYMENT':
      return isAdmin ? ['CANCELLED'] : []
    case 'PENDING_PICKUP':
      return ['PENDING_DELIVERY', 'CANCELLED']
    case 'PENDING_DELIVERY':
      return ['DELIVERED']
    case 'DELIVERED':
      return ['RETURNED']
    case 'RETURNED':
    case 'CANCELLED':
    default:
      return []
  }
}

export function useManageOrders(query: ManageOrdersQuery) {
  return useQuery({
    queryKey: ['manage-orders', query],
    queryFn: () => getManageOrders(query),
    placeholderData: keepPreviousData,
  })
}

export function useManageOrderDetail(orderId: number | null) {
  return useQuery({
    queryKey: ['manage-order', orderId],
    queryFn: () => getManageOrderDetail(orderId!),
    enabled: Boolean(orderId && Number.isInteger(orderId) && orderId > 0),
  })
}

export function useManageOrderStatusMutation() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: number; status: OrderStatus }) =>
      updateManageOrderStatus(orderId, { status }),
    onMutate: async ({
      orderId,
      status,
    }): Promise<{ prevLists: OrderListSnapshot; prevDetails: OrderDetailSnapshot }> => {
      await queryClient.cancelQueries({ queryKey: ['manage-orders'] })
      await queryClient.cancelQueries({ queryKey: ['manage-order', orderId] })

      const prevLists = queryClient.getQueriesData<PaginatedResponse<OrderWithItems>>({
        queryKey: ['manage-orders'],
      })
      const prevDetails = queryClient.getQueriesData<OrderDetail>({
        queryKey: ['manage-order', orderId],
      })

      queryClient.setQueriesData<PaginatedResponse<OrderWithItems>>({ queryKey: ['manage-orders'] }, (old) => {
        if (!old) {
          return old
        }
        return {
          ...old,
          data: old.data.map((order) => (order.id === orderId ? { ...order, status } : order)),
        }
      })

      queryClient.setQueryData<OrderDetail>(['manage-order', orderId], (old) =>
        old ? { ...old, status } : old,
      )

      return { prevLists, prevDetails }
    },
    onSuccess: () => {
      toast.success(t.sellerOrderUpdatedToast)
    },
    onError: (err, _vars, context) => {
      context?.prevLists.forEach(([key, data]) => queryClient.setQueryData(key, data))
      context?.prevDetails.forEach(([key, data]) => queryClient.setQueryData(key, data))
      toast.error(normalizeApiError(err, lang).message)
    },
    onSettled: (_data, _err, { orderId }) => {
      void queryClient.invalidateQueries({ queryKey: ['manage-orders'] })
      void queryClient.invalidateQueries({ queryKey: ['manage-order', orderId] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}
