import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { apiGet, apiPatch } from '@/services/axiosClient'
import { subscribeSocket } from '@/services/socketService'
import { PageContainer } from '@/components/layout/PageContainer'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn } from '@/utils/cn'
import { formatRelativeTime } from '@/utils/formatters'

export function NotificationsPage() {
  const [items, setItems] = useState([])

  const load = async () => {
    try {
      const res = await apiGet('/api/notifications?limit=50')
      setItems(res.data || [])
    } catch {
      setItems([])
    }
  }

  useEffect(() => {
    load()
    return subscribeSocket('notification:new', (n) => {
      setItems((prev) => [n, ...prev].slice(0, 50))
    })
  }, [])

  const markRead = async (id) => {
    await apiPatch(`/api/notifications/${id}/read`, {})
    setItems((prev) => prev.map((n) => (n._id === id || n.id === id ? { ...n, read: true } : n)))
  }

  return (
    <PageContainer>
      <SectionHeader
        title="Notifications"
        subtitle="Threat escalations, queue assignments, and AI engine events"
        icon={Bell}
      />
      <div className="mt-6 glass-card divide-y divide-pulse-border/50 overflow-hidden">
        {!items.length ? (
          <EmptyState title="No notifications" message="You're all caught up." />
        ) : (
          items.map((n) => (
            <button
              key={n.id || n._id}
              type="button"
              onClick={() => markRead(n.id || n._id)}
              className={cn(
                'block w-full px-5 py-4 text-left transition-colors hover:bg-pulse-elevated/40',
                !n.read && 'bg-reddit/5',
              )}
            >
              <p className="text-sm font-semibold text-pulse-white">{n.title}</p>
              {n.message && <p className="mt-1 text-sm text-pulse-silver">{n.message}</p>}
              <p className="mt-2 text-xs text-pulse-gray">
                {formatRelativeTime(new Date(n.createdAt))}
              </p>
            </button>
          ))
        )}
      </div>
    </PageContainer>
  )
}
