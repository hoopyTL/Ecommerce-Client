import { useId } from 'react'
import * as RadixSelect from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps {
  label?: string
  placeholder?: string
  value: string
  onValueChange: (value: string) => void
  options: SelectOption[]
  error?: string
  hint?: string
  disabled?: boolean
  id?: string
  className?: string
  'aria-label'?: string
}

export function Select({
  label,
  placeholder,
  value,
  onValueChange,
  options,
  error,
  hint,
  disabled = false,
  id,
  className,
  'aria-label': ariaLabel,
}: SelectProps) {
  const generatedId = useId()
  const triggerId = id ?? generatedId

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={triggerId} className="text-[13px] font-semibold text-ink">
          {label}
        </label>
      )}
      <RadixSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>
        <RadixSelect.Trigger
          id={triggerId}
          aria-label={ariaLabel ?? label}
          aria-invalid={Boolean(error)}
          className={cn(
            'inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--radius-md)] bg-bg px-3.5 text-left text-[14.5px] text-ink',
            'border transition-[border-color,background-color] duration-150 focus:outline-none',
            'disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer',
            'data-[placeholder]:text-ink-muted',
            error ? 'border-danger focus:border-danger' : 'border-border-strong focus:border-ink',
          )}
        >
          <RadixSelect.Value placeholder={placeholder} />
          <RadixSelect.Icon asChild>
            <ChevronDown className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>

        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            sideOffset={6}
            style={{ transformOrigin: 'var(--radix-select-content-transform-origin)' }}
            className="radix-popover-content z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface-elevated p-1 text-ink shadow-[var(--shadow-overlay)]"
          >
            <RadixSelect.Viewport className="p-0.5">
              {options.map((opt) => (
                <RadixSelect.Item
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  className={cn(
                    'relative flex min-h-[38px] select-none items-center justify-between gap-2 rounded-[var(--radius-sm)] py-2 pl-3 pr-8 text-[14px] text-ink outline-none',
                    'transition-colors duration-100 cursor-pointer',
                    'data-[highlighted]:bg-surface data-[state=checked]:font-semibold',
                    'data-[disabled]:pointer-events-none data-[disabled]:opacity-40',
                  )}
                >
                  <RadixSelect.ItemText>{opt.label}</RadixSelect.ItemText>
                  <RadixSelect.ItemIndicator className="absolute right-2.5 inline-flex items-center text-ink">
                    <Check className="size-3.5" aria-hidden="true" />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>

      {error ? (
        <p className="m-0 text-[12.5px] font-medium text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="m-0 text-[12.5px] text-ink-muted">{hint}</p>
      ) : null}
    </div>
  )
}
