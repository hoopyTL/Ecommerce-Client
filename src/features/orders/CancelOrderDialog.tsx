import { useI18n } from '@/app/providers/i18n-context'
import { Button } from '@/ui/Button'
import { Dialog } from '@/ui/Dialog'

export interface CancelOrderDialogProps {
  open: boolean
  orderId: number | null
  paymentId?: number | null
  isPending: boolean
  onClose: () => void
  onConfirm: () => void
}

export function CancelOrderDialog({
  open,
  orderId,
  paymentId,
  isPending,
  onClose,
  onConfirm,
}: CancelOrderDialogProps) {
  const { t } = useI18n()

  const handleClose = () => {
    if (isPending) {
      return
    }
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} title={t.cancelOrderDialogTitle}>
      <div className="flex flex-col gap-5">
        {orderId !== null && (
          <div className="flex flex-wrap items-center gap-3 text-[13px] font-mono text-ink-muted">
            <span className="font-semibold text-ink">#{orderId}</span>
            {paymentId ? <span>Pay #{paymentId}</span> : null}
          </div>
        )}

        <p className="m-0 text-[14px] leading-relaxed text-ink-muted">{t.cancelOrderDialogDesc}</p>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="sm" disabled={isPending} onClick={handleClose}>
            {t.keepOrder}
          </Button>
          <Button variant="danger" size="sm" isLoading={isPending} onClick={onConfirm}>
            {t.confirmCancelOrder}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
