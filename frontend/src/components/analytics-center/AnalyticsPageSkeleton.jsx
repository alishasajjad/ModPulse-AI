import { CardSkeleton } from '@/components/ui/LoadingSkeleton'

export function AnalyticsPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <CardSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <CardSkeleton />
      <div className="grid gap-6 lg:grid-cols-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  )
}
