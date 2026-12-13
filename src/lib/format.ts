import type { SupportedLang } from '@/contracts/common.contract'

export function formatVND(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} ₫`
}

export function formatPriceDelta(delta: number): string {
  if (delta === 0) {
    return ''
  }
  const sign = delta > 0 ? '+' : '-'
  return `${sign}${formatVND(Math.abs(delta))}`
}

export function formatDateTime(iso: string, lang: SupportedLang = 'vi'): string {
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) {
    return iso
  }
  return dt.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
