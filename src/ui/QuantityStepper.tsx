import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface QuantityStepperProps {
  value: number
  min?: number
  max?: number
  disabled?: boolean
  onChange: (nextValue: number) => void
  size?: 'md' | 'sm'
}

export function QuantityStepper({
  value,
  min = 1,
  max = 999,
  disabled = false,
  onChange,
  size = 'md',
}: QuantityStepperProps) {
  const heightCls = size === 'sm' ? 'h-8' : 'h-12'
  const btnWidthCls = size === 'sm' ? 'w-8' : 'w-10'

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border border-border-strong bg-bg text-ink select-none',
        heightCls,
      )}
    >
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease quantity"
        className={cn(
          'inline-flex h-full items-center justify-center rounded-l-full text-ink transition-colors duration-150',
          'hover:bg-surface disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer',
          btnWidthCls,
        )}
      >
        <Minus className="size-3.5" />
      </button>
      <span className="tabular-price min-w-8 text-center text-[14px] font-semibold">{value}</span>
      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Increase quantity"
        className={cn(
          'inline-flex h-full items-center justify-center rounded-r-full text-ink transition-colors duration-150',
          'hover:bg-surface disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer',
          btnWidthCls,
        )}
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  )
}
