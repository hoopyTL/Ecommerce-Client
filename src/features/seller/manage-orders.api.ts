import type { ApiResponse, PaginatedResponse } from '@/contracts/common.contract'
import type { OrderDetail, OrderWithItems } from '@/contracts/order.contract'
import type { ManageOrdersQuery, UpdateOrderStatusBody } from '@/contracts/seller.contract'
import { http, unwrap } from '@/lib/api'

export async function getManageOrders(query: ManageOrdersQuery): Promise<PaginatedResponse<OrderWithItems>> {
  const res = await http.get<ApiResponse<PaginatedResponse<OrderWithItems>>>('/manage-orders', {
    params: query,
  })
  return unwrap(res)
}

export async function getManageOrderDetail(orderId: number): Promise<OrderDetail> {
  const res = await http.get<ApiResponse<OrderDetail>>(`/manage-orders/${orderId}`)
  return unwrap(res)
}

export async function updateManageOrderStatus(
  orderId: number,
  body: UpdateOrderStatusBody,
): Promise<OrderWithItems> {
  const res = await http.patch<ApiResponse<OrderWithItems>>(`/manage-orders/${orderId}/status`, body)
  return unwrap(res)
}
