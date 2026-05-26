import { useEffect, useState } from 'react'
import { Shield } from 'lucide-react'
import { osApi } from '@/services/api/osApi'
import { subscribeSocket } from '@/services/socketService'

export function LockdownBanner({ subreddit = 'all' }) {
  const [active, setActive] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    osApi.getLockdown(subreddit).then((res) => {
      setActive(!!res?.data?.active)
      setMessage(res?.data?.message || '')
    }).catch(() => {})
    return subscribeSocket('lockdown:updated', (p) => {
      if (p.subreddit === subreddit || p.subreddit === 'all') {
        setActive(!!p.active)
        setMessage(p.message || '')
      }
    })
  }, [subreddit])

  if (!active) return null

  return (
    <div className="mb-4 flex items-center gap-2 rounded-xl border border-danger/50 bg-danger/15 px-4 py-3 text-sm font-semibold text-danger animate-pulse">
      <Shield className="h-5 w-5 shrink-0" />
      <span>EMERGENCY LOCKDOWN — {message || 'Posting restricted'}</span>
    </div>
  )
}
