import type { ApiResponse, PaginatedResponse } from '@/contracts/common.contract'
import type {
  CreateOrderRes,
  CreateOrderShopItem,
  OrderDetail,
  OrderStatus,
  OrderWithItems,
} from '@/contracts/order.contract'
import { http, unwrap } from '@/lib/api'

export interface GetOrdersParams {
  page?: number
  limit?: number
  status?: OrderStatus
}

export async function getOrders(params: GetOrdersParams = {}): Promise<PaginatedResponse<OrderWithItems>> {
  const res = await http.get<ApiResponse<PaginatedResponse<OrderWithItems>>>('/orders', {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      ...(params.status ? { status: params.status } : {}),
    },
  })
  return unwrap(res)
}

export async function getOrderDetail(orderId: number): Promise<OrderDetail> {
  const res = await http.get<ApiResponse<OrderDetail>>(`/orders/${orderId}`)
  return unwrap(res)
}

export async function createOrders(body: CreateOrderShopItem[]): Promise<CreateOrderRes> {
  const res = await http.post<ApiResponse<CreateOrderRes>>('/orders', body)
  return unwrap(res)
}

export async function cancelOrder(orderId: number): Promise<CreateOrderRes> {
  const res = await http.put<ApiResponse<CreateOrderRes>>(`/orders/${orderId}/cancel`)
  return unwrap(res)
}
