import { useId } from 'react'
import * as RadixSwitch from '@radix-ui/react-switch'
import { cn } from '@/lib/cn'

export interface SwitchProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  label?: string
  id?: string
  'aria-label'?: string
}

export function Switch({ checked, onCheckedChange, disabled = false, label, id, 'aria-label': ariaLabel }: SwitchProps) {
  const generatedId = useId()
  const switchId = id ?? generatedId

  return (
    <div className="inline-flex items-center gap-2.5">
      <RadixSwitch.Root
        id={switchId}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={ariaLabel ?? label}
        className={cn(
          'relative inline-flex h-[24px] w-[42px] shrink-0 items-center rounded-full border border-transparent transition-colors duration-150 cursor-pointer',
          'disabled:cursor-not-allowed disabled:opacity-45',
          checked ? 'bg-primary' : 'bg-border-strong',
        )}
      >
        <RadixSwitch.Thumb
          className={cn(
            'block size-[18px] rounded-full shadow-xs transition-transform duration-150 ease-[var(--ease-out)]',
            checked ? 'translate-x-[20px] bg-on-primary' : 'translate-x-[2px] bg-bg',
          )}
        />
      </RadixSwitch.Root>
      {label && (
        <label htmlFor={switchId} className="text-[13.5px] font-medium text-ink select-none cursor-pointer">
          {label}
        </label>
      )}
    </div>
  )
}
