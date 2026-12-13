import { Check } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { OrderStatus } from '@/contracts/order.contract'
import { cn } from '@/lib/cn'
import { getOrderStatusLabel } from './useOrders'

export interface OrderStatusLabelProps {
  status: OrderStatus
  className?: string
}

export function OrderStatusLabel({ status, className }: OrderStatusLabelProps) {
  const { t } = useI18n()
  const label = getOrderStatusLabel(status, t)

  if (status === 'DELIVERED') {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted', className)}>
        <Check className="size-[13px] shrink-0" strokeWidth={2.25} aria-hidden="true" />
        <span>{label}</span>
      </span>
    )
  }

  if (status === 'CANCELLED') {
    return <span className={cn('text-[13px] font-medium text-status-cancelled', className)}>{label}</span>
  }

  if (status === 'RETURNED') {
    return <span className={cn('text-[13px] font-medium text-ink-muted', className)}>{label}</span>
  }

  return <span className={cn('text-[13px] font-semibold text-ink', className)}>{label}</span>
}

function getCompletedStepCount(status: OrderStatus): number {
  switch (status) {
    case 'PENDING_PAYMENT':
      return 1
    case 'PENDING_PICKUP':
      return 2
    case 'PENDING_DELIVERY':
      return 3
    case 'DELIVERED':
      return 4
    case 'RETURNED':
    case 'CANCELLED':
      return 0
  }
}

export interface OrderMilestoneRowProps {
  status: OrderStatus
  className?: string
}

export function OrderMilestoneRow({ status, className }: OrderMilestoneRowProps) {
  const { t } = useI18n()

  const steps = [
    t.milestonePlaced,
    t.milestonePickup,
    t.milestoneDelivery,
    t.milestoneDelivered,
  ] as const

  const completedCount = getCompletedStepCount(status)
  const isTerminalMuted = status === 'CANCELLED' || status === 'RETURNED'

  return (
    <div
      className={cn('grid grid-cols-4 gap-2 sm:gap-3', className)}
      role="list"
      aria-label={getOrderStatusLabel(status, t)}
    >
      {steps.map((label, index) => {
        const isReached = !isTerminalMuted && index < completedCount
        return (
          <div key={label} role="listitem" className="flex flex-col gap-1.5 min-w-0">
            <div
              className={cn(
                'h-[2px] w-full transition-colors duration-200',
                isReached ? 'bg-ink' : 'bg-border',
              )}
              aria-hidden="true"
            />
            <span
              className={cn(
                'truncate text-[11.5px] sm:text-[12px] leading-tight',
                isTerminalMuted
                  ? 'text-ink-muted/70'
                  : isReached
                    ? 'font-medium text-ink'
                    : 'text-ink-muted',
              )}
            >
              {label}
            </span>
          </div>
        )
      })}
    </div>
  )
}
