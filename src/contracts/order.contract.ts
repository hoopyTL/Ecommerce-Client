export type OrderStatus =
  | 'PENDING_PAYMENT'
  | 'PENDING_PICKUP'
  | 'PENDING_DELIVERY'
  | 'DELIVERED'
  | 'RETURNED'
  | 'CANCELLED'

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED'

export interface OrderReceiver {
  name: string
  phone: string
  address: string
}

export interface ProductSKUSnapshotTranslation {
  id: number
  name: string
  description: string
  languageId: string
}

export interface ProductSKUSnapshot {
  id: number
  productName: string
  skuPrice: number
  image: string
  skuValue: string
  skuId: number | null
  orderId: number | null
  quantity: number
  productId: number | null
  productTranslations: ProductSKUSnapshotTranslation[]
  createdAt: string
}

export interface OrderWithItems {
  id: number
  userId: number
  status: OrderStatus
  receiver: OrderReceiver
  shopId: number | null
  paymentId: number
  createdAt: string
  updatedAt: string
  items: ProductSKUSnapshot[]
}

export interface OrderDetail extends OrderWithItems {
  payment: {
    id: number
    status: PaymentStatus
    createdAt: string
  }
}

export interface CreateOrderShopItem {
  shopId: number
  receiver: OrderReceiver
  cartItemIds: number[]
}

export interface CreateOrderRes {
  paymentId: number
  orders: OrderWithItems[]
}
