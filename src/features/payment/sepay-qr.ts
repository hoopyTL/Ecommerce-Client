export interface PaymentBankConfig {
  bankCode: string
  accountNumber: string
  accountName: string | null
}

export function getPaymentBankConfig(): PaymentBankConfig | null {
  const bankCode = (import.meta.env.VITE_PAYMENT_BANK_CODE ?? '').replace(/\s+/g, '')
  const accountNumber = (import.meta.env.VITE_PAYMENT_ACCOUNT_NUMBER ?? '').replace(/\s+/g, '')
  const accountName = import.meta.env.VITE_PAYMENT_ACCOUNT_NAME?.trim() || null

  if (!bankCode || !accountNumber) {
    return null
  }

  return {
    bankCode,
    accountNumber,
    accountName,
  }
}

export function buildSepayQrUrl(params: {
  config: PaymentBankConfig
  amount: number
  paymentCode: string
}): string {
  const searchParams = new URLSearchParams({
    acc: params.config.accountNumber,
    bank: params.config.bankCode,
    des: params.paymentCode,
    template: 'qronly',
  })

  const roundedAmount = Math.round(params.amount)
  if (Number.isFinite(roundedAmount) && roundedAmount > 0) {
    searchParams.set('amount', String(roundedAmount))
  }

  return `https://qr.sepay.vn/img?${searchParams.toString()}`
}

export function buildFallbackQrPayload(paymentCode: string, totalAmount: number): string {
  return `VENDORA|${paymentCode}|${totalAmount}`
}
