import type { ReactNode } from 'react'
import * as RadixDialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  side?: 'right' | 'left'
  footer?: ReactNode
  children: ReactNode
}

export function Drawer({ open, onClose, title, subtitle, side = 'right', footer, children }: DrawerProps) {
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
          className={cn(
            'fixed top-0 bottom-0 z-50 flex h-full w-full max-w-[440px] flex-col bg-surface-elevated text-ink shadow-[var(--shadow-overlay)] focus:outline-none',
            side === 'right'
              ? 'radix-drawer-right right-0 border-l border-border'
              : 'radix-drawer-left left-0 border-r border-border',
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
            <div className="min-w-0">
              <RadixDialog.Title className="m-0 text-[18px] font-semibold tracking-[-0.01em] text-ink">
                {title}
              </RadixDialog.Title>
              {subtitle ? (
                <RadixDialog.Description className="mt-0.5 mb-0 text-[13px] text-ink-muted">
                  {subtitle}
                </RadixDialog.Description>
              ) : (
                <RadixDialog.Description className="sr-only">{title}</RadixDialog.Description>
              )}
            </div>
            <RadixDialog.Close
              type="button"
              aria-label="Close"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-surface hover:text-ink cursor-pointer"
            >
              <X className="size-4" aria-hidden="true" />
            </RadixDialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-2">{children}</div>

          {footer && <div className="border-t border-border bg-surface-elevated px-6 py-5">{footer}</div>}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  )
}
