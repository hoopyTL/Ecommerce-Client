import { forwardRef, useId, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, id, className, ...rest },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-semibold text-ink">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        className={cn(
          'w-full min-h-[44px] px-3.5 rounded-[var(--radius-md)] bg-bg text-ink text-[15px]',
          'border transition-[border-color,background-color] duration-150',
          'placeholder:text-ink-muted focus:outline-none',
          error ? 'border-danger focus:border-danger' : 'border-border-strong focus:border-ink',
          className,
        )}
        {...rest}
      />
      {error ? (
        <p className="m-0 text-[12.5px] font-medium text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="m-0 text-[12.5px] text-ink-muted">{hint}</p>
      ) : null}
    </div>
  )
})
