import { useEffect, useRef } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { PaymentStatus } from '@/contracts/order.contract'
import { getPaymentDetail } from './payment.api'

export function usePaymentSession(paymentId: number | null) {
  const queryClient = useQueryClient()
  const prevStatusRef = useRef<PaymentStatus | null>(null)
  const prevPaymentIdRef = useRef<number | null>(paymentId)

  const query = useQuery({
    queryKey: ['payment', paymentId],
    queryFn: () => getPaymentDetail(paymentId!),
    enabled: Boolean(paymentId && Number.isInteger(paymentId) && paymentId > 0),
    refetchInterval: (q) => {
      const data = q.state.data
      if (!data || data.status !== 'PENDING') {
        return false
      }
      const expiresAtMs = new Date(data.expiresAt).getTime()
      if (Number.isNaN(expiresAtMs) || Date.now() >= expiresAtMs) {
        return false
      }
      return 3000
    },
  })

  useEffect(() => {
    if (prevPaymentIdRef.current !== paymentId) {
      prevPaymentIdRef.current = paymentId
      prevStatusRef.current = null
    }

    const currentStatus = query.data?.status ?? null
    if (
      prevStatusRef.current === 'PENDING' &&
      (currentStatus === 'SUCCESS' || currentStatus === 'FAILED')
    ) {
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
    }

    if (currentStatus) {
      prevStatusRef.current = currentStatus
    }
  }, [paymentId, query.data?.status, queryClient])

  return query
}
