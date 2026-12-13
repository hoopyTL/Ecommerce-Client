export function ProductGridSkeleton({ count = 6, columns = 3 }: { count?: number; columns?: 3 | 4 }) {
  return (
    <div
      className={
        columns === 4
          ? 'grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4'
          : 'grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3'
      }
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex flex-col">
          <div className="skeleton-pulse aspect-[4/5] rounded-[var(--radius-xs)] bg-surface mb-3" />
          <div className="skeleton-pulse h-3.5 w-4/5 rounded-[var(--radius-xs)] bg-surface mb-2" />
          <div className="skeleton-pulse h-3 w-1/2 rounded-[var(--radius-xs)] bg-surface mb-2" />
          <div className="skeleton-pulse h-4 w-2/5 rounded-[var(--radius-xs)] bg-surface" />
        </div>
      ))}
    </div>
  )
}

export function PdpSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.16fr_0.84fr]">
      <div className="grid grid-cols-[68px_1fr] gap-3.5">
        <div className="flex flex-col gap-2.5">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="skeleton-pulse size-[68px] rounded-[var(--radius-sm)] bg-surface" />
          ))}
        </div>
        <div className="skeleton-pulse aspect-[4/4.3] rounded-[var(--radius-md)] bg-surface" />
      </div>
      <div className="flex flex-col gap-5">
        <div className="skeleton-pulse h-4 w-28 rounded-[var(--radius-xs)] bg-surface" />
        <div className="skeleton-pulse h-9 w-4/5 rounded-[var(--radius-xs)] bg-surface" />
        <div className="skeleton-pulse h-7 w-40 rounded-[var(--radius-xs)] bg-surface" />
        <div className="flex gap-2.5">
          <div className="skeleton-pulse size-[68px] rounded-[var(--radius-sm)] bg-surface" />
          <div className="skeleton-pulse size-[68px] rounded-[var(--radius-sm)] bg-surface" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="skeleton-pulse h-12 rounded-[var(--radius-sm)] bg-surface" />
          <div className="skeleton-pulse h-12 rounded-[var(--radius-sm)] bg-surface" />
        </div>
        <div className="skeleton-pulse h-12 rounded-full bg-surface" />
      </div>
    </div>
  )
}

export function CartSkeleton() {
  return (
    <div className="flex flex-col gap-5 py-4">
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className="flex gap-3.5 border-b border-border pb-4">
          <div className="skeleton-pulse h-[86px] w-[72px] shrink-0 rounded-[var(--radius-xs)] bg-surface" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="skeleton-pulse h-4 w-3/4 rounded-[var(--radius-xs)] bg-surface" />
            <div className="skeleton-pulse h-3 w-1/3 rounded-[var(--radius-xs)] bg-surface" />
            <div className="skeleton-pulse h-8 w-28 rounded-full bg-surface mt-1" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
      <div className="skeleton-pulse mb-4 h-8 w-56 rounded-[var(--radius-xs)] bg-surface" />
      <div className="skeleton-pulse mb-8 h-4 w-80 max-w-full rounded-[var(--radius-xs)] bg-surface" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="flex flex-col gap-3">
            <div className="skeleton-pulse h-36 rounded-[var(--radius-md)] bg-surface" />
            <div className="skeleton-pulse h-4 w-3/4 rounded-[var(--radius-xs)] bg-surface" />
            <div className="skeleton-pulse h-3.5 w-1/2 rounded-[var(--radius-xs)] bg-surface" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col border-t border-border">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center justify-between gap-4 border-b border-border py-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="skeleton-pulse size-11 shrink-0 rounded-[var(--radius-xs)] bg-surface" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="skeleton-pulse h-4 w-48 max-w-full rounded-[var(--radius-xs)] bg-surface" />
              <div className="skeleton-pulse h-3 w-32 rounded-[var(--radius-xs)] bg-surface" />
            </div>
          </div>
          <div className="skeleton-pulse hidden h-4 w-24 rounded-[var(--radius-xs)] bg-surface sm:block" />
          <div className="skeleton-pulse h-8 w-20 rounded-full bg-surface" />
        </div>
      ))}
    </div>
  )
}
