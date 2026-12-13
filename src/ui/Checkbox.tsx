import { useId } from 'react'
import * as RadixCheckbox from '@radix-ui/react-checkbox'
import { Check, Minus } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface CheckboxProps {
  checked: boolean | 'indeterminate'
  onCheckedChange: (checked: boolean | 'indeterminate') => void
  label?: string
  description?: string
  disabled?: boolean
  id?: string
  className?: string
  'aria-label'?: string
}

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  description,
  disabled = false,
  id,
  className,
  'aria-label': ariaLabel,
}: CheckboxProps) {
  const generatedId = useId()
  const checkboxId = id ?? generatedId

  return (
    <div className={cn('inline-flex items-start gap-2.5', className)}>
      <RadixCheckbox.Root
        id={checkboxId}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        className={cn(
          'mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-150 cursor-pointer',
          'disabled:cursor-not-allowed disabled:opacity-45',
          checked === true || checked === 'indeterminate'
            ? 'border-primary bg-primary text-on-primary'
            : 'border-border-strong bg-bg text-transparent hover:border-ink',
        )}
      >
        <RadixCheckbox.Indicator className="flex items-center justify-center">
          {checked === 'indeterminate' ? (
            <Minus className="size-3 stroke-[2.5]" aria-hidden="true" />
          ) : (
            <Check className="size-3 stroke-[2.5]" aria-hidden="true" />
          )}
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      {(label || description) && (
        <label htmlFor={checkboxId} className="flex flex-col cursor-pointer select-none">
          {label && <span className="text-[14px] font-medium leading-snug text-ink">{label}</span>}
          {description && <span className="text-[12.5px] leading-snug text-ink-muted">{description}</span>}
        </label>
      )}
    </div>
  )
}
