import { cn } from '@/utils/cn'

export function LoadingSkeleton({ className, variant = 'rect' }) {
  const variants = {
    rect: 'rounded-lg',
    circle: 'rounded-full',
    text: 'rounded h-4',
  }

  return (
    <div
      className={cn('skeleton-shimmer', variants[variant], className)}
      aria-hidden="true"
    />
  )
}

export function CardSkeleton() {
  return (
    <div className="glass-card space-y-4 p-6">
      <LoadingSkeleton className="h-4 w-1/3" />
      <LoadingSkeleton className="h-8 w-1/2" />
      <LoadingSkeleton className="h-3 w-2/3" />
    </div>
  )
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <LoadingSkeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  )
}
