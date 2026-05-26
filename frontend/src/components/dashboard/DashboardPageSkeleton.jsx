export function DashboardPageSkeleton() {
  return (
    <div className="animate-pulse space-y-6 pb-8">
      <div className="h-40 rounded-2xl bg-pulse-elevated" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-36 rounded-xl bg-pulse-elevated" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="h-96 rounded-xl bg-pulse-elevated xl:col-span-2" />
        <div className="h-96 rounded-xl bg-pulse-elevated" />
      </div>
    </div>
  )
}
