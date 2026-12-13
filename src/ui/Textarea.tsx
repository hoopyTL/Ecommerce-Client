import { forwardRef, useId, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, id, className, rows = 4, ...rest },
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
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(
          'w-full rounded-[var(--radius-md)] bg-bg px-3.5 py-2.5 text-[14.5px] leading-relaxed text-ink',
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
