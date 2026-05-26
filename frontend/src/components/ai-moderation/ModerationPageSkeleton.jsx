import { CardSkeleton } from '@/components/ui/LoadingSkeleton'
import { GlassCard } from '@/components/ui/GlassCard'

export function ModerationPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <CardSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <GlassCard className="min-h-[400px]" />
      </div>
    </div>
  )
}
