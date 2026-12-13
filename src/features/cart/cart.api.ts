import type {
  AddToCartBody,
  CartItem,
  DeleteCartBody,
  DeleteCartRes,
  GetCartRes,
  UpdateCartItemBody,
} from '@/contracts/cart.contract'
import type { ApiResponse } from '@/contracts/common.contract'
import { http, unwrap } from '@/lib/api'

export async function getCart(page = 1, limit = 50): Promise<GetCartRes> {
  const res = await http.get<ApiResponse<GetCartRes>>('/cart', {
    params: { page, limit },
  })
  return unwrap(res)
}

export async function addToCart(body: AddToCartBody): Promise<CartItem> {
  const res = await http.post<ApiResponse<CartItem>>('/cart', body)
  return unwrap(res)
}

export async function updateCartItem(cartItemId: number, body: UpdateCartItemBody): Promise<CartItem> {
  const res = await http.put<ApiResponse<CartItem>>(`/cart/${cartItemId}`, body)
  return unwrap(res)
}

export async function deleteCartItems(body: DeleteCartBody): Promise<DeleteCartRes> {
  const res = await http.post<ApiResponse<DeleteCartRes>>('/cart/delete', body)
  return unwrap(res)
}
