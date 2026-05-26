import { useEffect, useState } from 'react'
import { UserX, Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { osApi } from '@/services/api/osApi'
import { subscribeSocket } from '@/services/socketService'
import { MiniSparkline } from '@/components/dashboard/MiniSparkline'

export function ReputationPanel({ subreddit = 'all' }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  const refresh = () => {
    osApi
      .getHighRisk(subreddit)
      .then((res) => setUsers(Array.isArray(res?.data) ? res.data : []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    refresh()
    return subscribeSocket('user:reputation-updated', refresh)
  }, [subreddit])

  return (
    <GlassCard>
      <SectionHeader
        title="User Reputation & Risk"
        subtitle="Trust scores, ban risk & toxicity history"
        badge={<UserX className="h-4 w-4 text-danger" />}
      />
      {loading ? (
        <Loader2 className="mx-auto mt-6 h-6 w-6 animate-spin text-reddit" />
      ) : users.length === 0 ? (
        <p className="mt-4 text-sm text-pulse-gray">No high-risk users flagged yet.</p>
      ) : (
        <div className="mt-4 space-y-2 max-h-56 overflow-y-auto scrollbar-thin">
          {users.map((u) => (
            <div key={u.username} className="flex items-center justify-between rounded-xl border border-pulse-border p-2 text-sm">
              <div>
                <p className="font-medium">{u.username}</p>
                <p className="text-xs text-pulse-gray">Trust {u.trustScore}% · Ban risk {u.banRisk}%</p>
              </div>
              <div className="flex items-center gap-2">
                {u.riskTrend?.length > 1 && (
                  <div className="w-16">
                    <MiniSparkline
                      data={u.riskTrend.map((t) => ({ v: t.score ?? 0 }))}
                      color="#ef4444"
                      positive={false}
                    />
                  </div>
                )}
                {u.isHighRisk && <StatusBadge variant="danger">High risk</StatusBadge>}
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  )
}
