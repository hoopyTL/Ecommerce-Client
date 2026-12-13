import type { ReactNode } from 'react'
import * as RadixDialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  maxWidthClass?: string
  children: ReactNode
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  maxWidthClass = 'max-w-[460px]',
  children,
}: DialogProps) {
  return (
    <RadixDialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose()
        }
      }}
    >
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="radix-overlay fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]" />
        <RadixDialog.Content
          aria-describedby={description ? undefined : undefined}
          className={cn(
            'radix-dialog-content fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-h-[88vh] overflow-y-auto',
            '-translate-x-1/2 -translate-y-1/2',
            'rounded-[var(--radius-lg)] border border-border bg-surface-elevated p-6 text-ink shadow-[var(--shadow-overlay)]',
            'focus:outline-none',
            maxWidthClass,
          )}
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <RadixDialog.Title className="m-0 text-[18px] font-semibold tracking-[-0.01em] text-ink">
                {title}
              </RadixDialog.Title>
              {description ? (
                <RadixDialog.Description className="mt-1 mb-0 text-[13.5px] leading-relaxed text-ink-muted">
                  {description}
                </RadixDialog.Description>
              ) : (
                <RadixDialog.Description className="sr-only">{title}</RadixDialog.Description>
              )}
            </div>
            <RadixDialog.Close
              type="button"
              aria-label="Close"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-surface hover:text-ink cursor-pointer"
            >
              <X className="size-4" aria-hidden="true" />
            </RadixDialog.Close>
          </div>
          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
