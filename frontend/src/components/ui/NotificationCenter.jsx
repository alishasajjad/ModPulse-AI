import { useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { apiGet, apiPatch } from '@/services/axiosClient'
import { subscribeSocket } from '@/services/socketService'
import { cn } from '@/utils/cn'
import { formatRelativeTime } from '@/utils/formatters'

export function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])

  const load = async () => {
    try {
      const res = await apiGet('/api/notifications?limit=15')
      setItems(res.data || [])
    } catch {
      setItems([])
    }
  }

  useEffect(() => {
    load()
    return subscribeSocket('notification:new', (n) => {
      setItems((prev) => [n, ...prev].slice(0, 20))
    })
  }, [])

  const unread = items.filter((n) => !n.read).length

  const markRead = async (id) => {
    await apiPatch(`/api/notifications/${id}/read`, {})
    setItems((prev) => prev.map((n) => (n._id === id || n.id === id ? { ...n, read: true } : n)))
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o)
          if (!open) load()
        }}
        className="relative rounded-xl border border-pulse-border p-2 text-pulse-silver hover:text-reddit"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[9px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-pulse-border bg-pulse-card shadow-2xl">
          <div className="border-b border-pulse-border px-4 py-3">
            <p className="text-sm font-semibold text-pulse-white">Notifications</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {!items.length ? (
              <p className="p-4 text-xs text-pulse-gray">No notifications</p>
            ) : (
              items.map((n) => (
                <button
                  key={n.id || n._id}
                  type="button"
                  onClick={() => markRead(n.id || n._id)}
                  className={cn(
                    'block w-full border-b border-pulse-border/50 px-4 py-3 text-left hover:bg-pulse-elevated/50',
                    !n.read && 'bg-reddit/5',
                  )}
                >
                  <p className="text-xs font-semibold text-pulse-white">{n.title}</p>
                  {n.message && <p className="mt-1 text-[11px] text-pulse-silver">{n.message}</p>}
                  <p className="mt-1 text-[10px] text-pulse-gray">
                    {formatRelativeTime(new Date(n.createdAt))}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
