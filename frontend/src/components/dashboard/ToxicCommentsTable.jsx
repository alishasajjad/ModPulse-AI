import { useState } from 'react'
import { motion } from 'framer-motion'
import { Ban, EyeOff, Loader2, MessageSquareWarning, Trash2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useModPulse } from '@/hooks/useModPulse'
import { toxicComments as staticComments } from '@/data/commandCenter'
import { cn } from '@/utils/cn'

function ToxicityBar({ value }) {
  const pct = Math.round(value * 100)
  const color = value >= 0.9 ? 'bg-danger' : value >= 0.7 ? 'bg-reddit' : 'bg-warning'

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-pulse-muted">
        <div className={cn('h-full rounded-full', color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-pulse-silver">{pct}%</span>
    </div>
  )
}

const actions = [
  { id: 'remove', label: 'Remove', icon: Trash2, className: 'hover:bg-danger/20 hover:text-danger hover:border-danger/30' },
  { id: 'warn', label: 'Warn', icon: MessageSquareWarning, className: 'hover:bg-warning/20 hover:text-warning hover:border-warning/30' },
  { id: 'mute', label: 'Mute', icon: EyeOff, className: 'hover:bg-info/20 hover:text-info hover:border-info/30' },
  { id: 'ignore', label: 'Ignore', icon: Ban, className: 'hover:bg-pulse-muted hover:text-pulse-silver' },
]

export function ToxicCommentsTable() {
  const { dashboard, patchLogAction, actionLoading } = useModPulse()
  const [pendingRow, setPendingRow] = useState(null)
  const raw = dashboard?.toxicComments?.length ? dashboard.toxicComments : staticComments
  const data = raw.map((row) => ({
    ...row,
    logId: row.logId || row._id || row.id,
    snippet: row.snippet ?? row.content?.slice(0, 80) ?? '',
    toxicity: row.toxicity > 1 ? row.toxicity / 100 : row.toxicity,
    aiRisk: row.aiRisk ?? (row.toxicity > 1 ? row.toxicity / 100 : row.toxicity),
    community: row.community ?? row.subreddit,
  }))

  const handleAction = async (row, actionId) => {
    setPendingRow(`${row.logId}-${actionId}`)
    try {
      await patchLogAction(row.logId, actionId)
    } finally {
      setPendingRow(null)
    }
  }

  return (
    <GlassCard padding="none">
      <div className="p-6 pb-0">
        <SectionHeader title="Recent Toxic Comments" subtitle="AI-flagged content awaiting moderator review" />
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead>
            <tr className="border-y border-pulse-border bg-pulse-elevated/50 text-xs uppercase tracking-wider text-pulse-gray">
              <th className="px-6 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Content</th>
              <th className="px-4 py-3 font-medium">Toxicity</th>
              <th className="px-4 py-3 font-medium">AI Risk</th>
              <th className="px-4 py-3 font-medium">Community</th>
              <th className="px-4 py-3 font-medium">Suggested</th>
              <th className="px-6 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <motion.tr
                key={row.logId || row.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="border-b border-pulse-border/50 transition-colors hover:bg-pulse-elevated/30"
              >
                <td className="px-6 py-4 font-medium text-reddit">{row.user}</td>
                <td className="max-w-[200px] truncate px-4 py-4 text-pulse-silver" title={row.snippet}>
                  {row.snippet}
                </td>
                <td className="px-4 py-4">
                  <ToxicityBar value={row.toxicity} />
                </td>
                <td className="px-4 py-4">
                  <ToxicityBar value={row.aiRisk} />
                </td>
                <td className="px-4 py-4 text-pulse-silver">{row.community}</td>
                <td className="px-4 py-4">
                  <span className="rounded-md bg-reddit-soft px-2 py-0.5 text-xs font-medium text-reddit">
                    {row.action}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1">
                    {actions.map((action) => {
                      const busy =
                        pendingRow === `${row.logId}-${action.id}` || actionLoading === row.logId
                      return (
                        <button
                          key={action.id}
                          type="button"
                          title={action.label}
                          disabled={busy}
                          onClick={() => handleAction(row, action.id)}
                          className={cn(
                            'flex items-center gap-1 rounded-lg border border-pulse-border px-2 py-1 text-[10px] font-medium text-pulse-gray transition-all disabled:opacity-50',
                            action.className,
                          )}
                        >
                          {busy ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <action.icon className="h-3 w-3" />
                          )}
                          <span className="hidden xl:inline">{action.label}</span>
                        </button>
                      )
                    })}
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
