import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Check, Copy, Loader2, RefreshCw } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type { PaymentDetail } from '@/contracts/payment.contract'
import { cn } from '@/lib/cn'
import { formatVND } from '@/lib/format'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { getButtonClassName } from '@/ui/button-styles'
import { buildFallbackQrPayload, buildSepayQrUrl, getPaymentBankConfig } from './sepay-qr'

type CopyField = 'amount' | 'account' | 'code'

interface PaymentQrCardProps {
  payment: PaymentDetail
  remainingLabel: string
  canCancel: boolean
  onRequestCancel: () => void
}

export function PaymentQrCard({
  payment,
  remainingLabel,
  canCancel,
  onRequestCancel,
}: PaymentQrCardProps) {
  const { t } = useI18n()
  const bankConfig = useMemo(() => getPaymentBankConfig(), [])
  const sepayQrUrl = useMemo(() => {
    if (!bankConfig) {
      return null
    }
    return buildSepayQrUrl({
      config: bankConfig,
      amount: payment.totalAmount,
      paymentCode: payment.paymentCode,
    })
  }, [bankConfig, payment.totalAmount, payment.paymentCode])

  const [qrImageState, setQrImageState] = useState<{
    url: string | null
    attempt: number
    status: 'loading' | 'loaded' | 'error'
  }>({
    url: sepayQrUrl,
    attempt: 0,
    status: 'loading',
  })

  const [copiedField, setCopiedField] = useState<CopyField | null>(null)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const isCurrentQr = qrImageState.url === sepayQrUrl
  const imgStatus = isCurrentQr ? qrImageState.status : 'loading'
  const imgAttempt = isCurrentQr ? qrImageState.attempt : 0
  const showSepayImage = Boolean(sepayQrUrl && imgStatus !== 'error')

  const handleCopy = async (field: CopyField, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      toast.success(t.copiedToast)
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedField(null)
      }, 2000)
    } catch {
      toast.error(t.paymentCopyError)
    }
  }

  const handleRetryQr = () => {
    setQrImageState({
      url: sepayQrUrl,
      attempt: imgAttempt + 1,
      status: 'loading',
    })
  }

  return (
    <section className="rounded-[var(--radius-md)] border border-border bg-surface p-6 sm:p-8">
      {/* Active Pending Monochrome Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2.5 text-[14px] font-medium text-ink">
          <Loader2 className="size-4 shrink-0 animate-spin text-ink" aria-hidden="true" />
          <span>{t.paymentPendingStatus}</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-[12.5px] text-ink-muted">{t.paymentExpiresIn}</span>
          <span className="tabular-price font-mono text-[16px] font-semibold text-ink">
            {remainingLabel}
          </span>
        </div>
      </div>

      {/* QR + Transfer Details Grid */}
      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:gap-8">
        <div className="flex shrink-0 flex-col items-center gap-2.5">
          <div className="relative inline-flex size-[252px] items-center justify-center rounded-[var(--radius-md)] border border-border/40 bg-white p-4">
            {showSepayImage && sepayQrUrl ? (
              <>
                {imgStatus === 'loading' && (
                  <div
                    aria-hidden="true"
                    className="skeleton-pulse absolute inset-4 rounded-[var(--radius-xs)] bg-surface"
                  />
                )}
                <img
                  key={`${sepayQrUrl}-${imgAttempt}`}
                  src={sepayQrUrl}
                  alt={`${t.paymentQrAlt} ${payment.paymentCode}`}
                  width={220}
                  height={220}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onLoad={() =>
                    setQrImageState({
                      url: sepayQrUrl,
                      attempt: imgAttempt,
                      status: 'loaded',
                    })
                  }
                  onError={() =>
                    setQrImageState({
                      url: sepayQrUrl,
                      attempt: imgAttempt,
                      status: 'error',
                    })
                  }
                  className={cn(
                    'block size-[220px] object-contain transition-opacity duration-200',
                    imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0',
                  )}
                />
              </>
            ) : (
              <QRCodeSVG
                value={buildFallbackQrPayload(payment.paymentCode, payment.totalAmount)}
                size={220}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#111111"
              />
            )}
          </div>

          {sepayQrUrl && imgStatus !== 'error' && (
            <span className="text-[12px] font-medium tracking-[0.04em] uppercase text-ink-muted">
              VietQR
            </span>
          )}

          {sepayQrUrl && imgStatus === 'error' && (
            <div className="flex max-w-[252px] flex-col items-center gap-2 text-center">
              <p className="m-0 text-[12px] leading-relaxed text-ink-muted">
                {t.paymentQrLoadFailed}
              </p>
              <button
                type="button"
                onClick={handleRetryQr}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-link hover:underline"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                <span>{t.paymentQrRetry}</span>
              </button>
            </div>
          )}

          {!sepayQrUrl && (
            <p className="m-0 max-w-[252px] text-center text-[12px] leading-relaxed text-ink-muted">
              {t.paymentQrDemoHint}
            </p>
          )}
        </div>

        <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
          <div>
            <div className="text-[12.5px] font-medium text-ink-muted">{t.totalPaymentLabel}</div>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
              <div className="tabular-price text-[28px] font-bold tracking-[-0.02em] text-ink">
                {formatVND(payment.totalAmount)}
              </div>
              <Button
                variant="secondary"
                size="sm"
                aria-label={`${t.copyCode} ${t.totalPaymentLabel}`}
                onClick={() => void handleCopy('amount', String(Math.round(payment.totalAmount)))}
                className="shrink-0"
              >
                {copiedField === 'amount' ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span>{t.copyCode}</span>
              </Button>
            </div>
          </div>

          {bankConfig && (
            <dl className="m-0 divide-y divide-border border-y border-border">
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[13px] text-ink-muted">{t.paymentBankLabel}</dt>
                <dd className="m-0 text-right text-[14px] font-semibold text-ink">
                  {bankConfig.bankCode}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-[13px] text-ink-muted">{t.paymentAccountNumberLabel}</dt>
                <dd className="m-0 flex items-center gap-2.5">
                  <span className="font-mono text-[14px] font-semibold text-ink">
                    {bankConfig.accountNumber}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('account', bankConfig.accountNumber)}
                    aria-label={`${t.copyCode} ${t.paymentAccountNumberLabel}`}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[var(--radius-xs)] border border-border bg-bg px-2.5 py-1.5 text-[12px] font-medium text-ink transition-colors duration-150 hover:border-border-strong"
                  >
                    {copiedField === 'account' ? (
                      <Check className="size-3" aria-hidden="true" />
                    ) : (
                      <Copy className="size-3" aria-hidden="true" />
                    )}
                    <span>{t.copyCode}</span>
                  </button>
                </dd>
              </div>

              {bankConfig.accountName && (
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[13px] text-ink-muted">{t.paymentAccountNameLabel}</dt>
                  <dd className="m-0 text-right text-[14px] font-semibold text-ink">
                    {bankConfig.accountName}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <div>
            <div className="text-[12.5px] font-medium text-ink-muted">{t.paymentCodeLabel}</div>
            <div className="mt-1.5 flex items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-border bg-bg px-3.5 py-2.5">
              <span className="truncate font-mono text-[15px] font-semibold text-ink">
                {payment.paymentCode}
              </span>
              <Button
                variant="secondary"
                size="sm"
                aria-label={`${t.copyCode} ${t.paymentCodeLabel}`}
                onClick={() => void handleCopy('code', payment.paymentCode)}
                className="shrink-0"
              >
                {copiedField === 'code' ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="size-3.5" aria-hidden="true" />
                )}
                <span>{t.copyCode}</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={ROUTES.accountOrders}
              className={getButtonClassName({ variant: 'secondary', size: 'sm' })}
            >
              {t.viewMyOrders}
            </Link>
            {canCancel && (
              <Button variant="secondary" size="sm" onClick={onRequestCancel}>
                {t.cancelPaymentSession}
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
