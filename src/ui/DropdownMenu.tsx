import type { ComponentPropsWithoutRef } from 'react'
import * as RadixDropdownMenu from '@radix-ui/react-dropdown-menu'
import { cn } from '@/lib/cn'

export const DropdownMenu = RadixDropdownMenu.Root
export const DropdownMenuTrigger = RadixDropdownMenu.Trigger

export function DropdownMenuContent({
  className,
  sideOffset = 6,
  align = 'end',
  ...props
}: ComponentPropsWithoutRef<typeof RadixDropdownMenu.Content>) {
  return (
    <RadixDropdownMenu.Portal>
      <RadixDropdownMenu.Content
        sideOffset={sideOffset}
        align={align}
        style={{ transformOrigin: 'var(--radix-dropdown-menu-content-transform-origin)' }}
        className={cn(
          'radix-popover-content z-50 min-w-[200px] overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface-elevated p-1.5 text-ink shadow-[var(--shadow-overlay)]',
          className,
        )}
        {...props}
      />
    </RadixDropdownMenu.Portal>
  )
}

export function DropdownMenuLabel({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof RadixDropdownMenu.Label>) {
  return (
    <RadixDropdownMenu.Label
      className={cn('px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted', className)}
      {...props}
    />
  )
}

export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof RadixDropdownMenu.Separator>) {
  return <RadixDropdownMenu.Separator className={cn('my-1 h-px bg-border', className)} {...props} />
}

export function DropdownMenuItem({
  className,
  destructive = false,
  ...props
}: ComponentPropsWithoutRef<typeof RadixDropdownMenu.Item> & { destructive?: boolean }) {
  return (
    <RadixDropdownMenu.Item
      className={cn(
        'relative flex min-h-[36px] select-none items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-[13.5px] font-medium outline-none cursor-pointer',
        'transition-colors duration-100 data-[disabled]:pointer-events-none data-[disabled]:opacity-40',
        destructive
          ? 'text-danger data-[highlighted]:bg-surface'
          : 'text-ink data-[highlighted]:bg-surface',
        className,
      )}
      {...props}
    />
  )
}
