import type { ApiResponse } from '@/contracts/common.contract'
import type { PaymentDetail } from '@/contracts/payment.contract'
import { http, unwrap } from '@/lib/api'

export async function getPaymentDetail(paymentId: number): Promise<PaymentDetail> {
  const res = await http.get<ApiResponse<PaymentDetail>>(`/payment/${paymentId}`)
  return unwrap(res)
}
