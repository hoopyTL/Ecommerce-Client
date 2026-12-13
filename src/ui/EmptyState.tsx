import type { ReactNode } from 'react'

export interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center border-t border-b border-border px-6 py-16 text-center">
      <h3 className="m-0 text-[18px] font-semibold text-ink">{title}</h3>
      {description && <p className="mt-2 mb-0 max-w-[46ch] text-[14.5px] text-ink-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
