// Grey placeholders shaped like the content that is loading.

export function SkeletonLines({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-3 py-2">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-1.5">
          <div className="skeleton h-3.5" style={{ width: `${55 + ((i * 17) % 35)}%` }} />
          <div className="skeleton h-3 w-4/5" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonCards({ count = 6, className = '' }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={`grid gap-3 sm:grid-cols-2 ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-2 rounded-2xl border border-line bg-surface p-4">
          <div className="skeleton h-5 w-1/3" />
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-2/3" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonTiles({ count = 8 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="skeleton aspect-square rounded-none" />
          <div className="space-y-2 p-3">
            <div className="skeleton h-3 w-1/2" />
            <div className="skeleton h-4 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  )
}
