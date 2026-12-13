import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'row-danger'
export type ButtonSize = 'md' | 'sm'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary border border-transparent hover:bg-primary-hover',
  secondary: 'bg-bg text-ink border border-border-strong hover:border-ink',
  ghost: 'bg-transparent text-ink border border-transparent hover:bg-surface',
  danger: 'bg-danger text-white border border-transparent hover:opacity-90',
  'row-danger':
    'bg-transparent text-ink-muted border-0 rounded-none underline underline-offset-4 hover:text-danger px-0.5',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[48px] px-6 text-[14.5px]',
  sm: 'min-h-[38px] px-4 text-[13px]',
}

export function getButtonClassName(options?: {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  className?: string
}): string {
  const variant = options?.variant ?? 'primary'
  const size = options?.size ?? 'md'
  const isRowDanger = variant === 'row-danger'

  return cn(
    'inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap cursor-pointer select-none',
    'transition-[transform,background-color,border-color,color,opacity] duration-150 ease-[var(--ease-out)]',
    'active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100',
    isRowDanger ? 'min-h-[32px] text-[13px] font-medium' : cn('rounded-full', SIZE_CLASSES[size]),
    VARIANT_CLASSES[variant],
    options?.fullWidth && 'w-full',
    options?.className,
  )
}
