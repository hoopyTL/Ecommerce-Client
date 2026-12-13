import type { ComponentPropsWithoutRef } from 'react'
import * as RadixTabs from '@radix-ui/react-tabs'
import { cn } from '@/lib/cn'

export const Tabs = RadixTabs.Root

export function TabsList({ className, ...props }: ComponentPropsWithoutRef<typeof RadixTabs.List>) {
  return (
    <RadixTabs.List
      className={cn(
        'flex items-center gap-6 overflow-x-auto border-b border-border',
        className,
      )}
      {...props}
    />
  )
}

export function TabsTrigger({ className, ...props }: ComponentPropsWithoutRef<typeof RadixTabs.Trigger>) {
  return (
    <RadixTabs.Trigger
      className={cn(
        'relative -mb-px min-h-[42px] whitespace-nowrap border-b-[1.5px] border-transparent py-2.5 text-[14px] font-medium text-ink-muted',
        'transition-[color,border-color] duration-150 hover:text-ink cursor-pointer focus-visible:outline-none',
        'data-[state=active]:border-ink data-[state=active]:font-semibold data-[state=active]:text-ink',
        'disabled:pointer-events-none disabled:opacity-40',
        className,
      )}
      {...props}
    />
  )
}

export function TabsContent({ className, ...props }: ComponentPropsWithoutRef<typeof RadixTabs.Content>) {
  return (
    <RadixTabs.Content
      className={cn('pt-6 focus-visible:outline-none', className)}
      {...props}
    />
  )
}
