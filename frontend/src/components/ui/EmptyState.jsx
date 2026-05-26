import { Inbox } from 'lucide-react'

export function EmptyState({ title = 'No data', message = 'Waiting for live data from the API.' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-pulse-border py-12 text-center">
      <Inbox className="mb-3 h-10 w-10 text-pulse-gray" />
      <p className="text-sm font-medium text-pulse-silver">{title}</p>
      <p className="mt-1 max-w-xs text-xs text-pulse-gray">{message}</p>
    </div>
  )
}
