import type { PaginatedResponse } from './common.contract'
import type { ProductListItem, ProductSKU, ProductShop } from './catalog.contract'

export interface CartItem {
  id: number
  quantity: number
  skuId: number
  userId: number
  createdAt: string
  updatedAt: string
}

export interface CartSKU extends ProductSKU {
  product: ProductListItem
}

export interface CartItemDetail extends CartItem {
  sku: CartSKU
}

export interface CartGroupByShop {
  shop: ProductShop
  cartItems: CartItemDetail[]
}

export type GetCartRes = PaginatedResponse<CartGroupByShop>

export interface AddToCartBody {
  skuId: number
  quantity: number
}

export type UpdateCartItemBody = AddToCartBody

export interface DeleteCartBody {
  cartItemIds: number[]
}

export interface DeleteCartRes {
  deletedCount: number
}
