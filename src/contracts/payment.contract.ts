import type { OrderStatus, PaymentStatus } from './order.contract'

export interface PaymentOrderSummary {
  id: number
  shopId: number | null
  status: OrderStatus
  totalAmount: number
  createdAt: string
}

export interface PaymentDetail {
  id: number
  status: PaymentStatus
  paymentCode: string
  totalAmount: number
  expiresAt: string
  createdAt: string
  updatedAt: string
  orders: PaymentOrderSummary[]
}
