import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, ChevronUp, Eye, UserPlus } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Modal } from '@/components/ui/Modal'
import { useModPulse } from '@/hooks/useModPulse'
import { threatApi } from '@/services/api'
import { liveAlerts as staticAlerts, severityGlow } from '@/data/alertsCenter'
import { formatRelativeTime } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { getAlertTypeConfig, normalizeAlert, normalizeSeverity } from '@/utils/alertHelpers'

export function LiveAlertFeed() {
  const { alerts, loading, updateAlertAction } = useModPulse()
  const [filter, setFilter] = useState('all')
  const [detail, setDetail] = useState(null)
  const [incident, setIncident] = useState(null)
  const [busy, setBusy] = useState(null)

  const raw = alerts?.feed?.length ? alerts.feed : staticAlerts
  const data = raw
    .map((a, i) => normalizeAlert(a, i))
    .filter((a) => {
      if (filter === 'all') return true
      if (filter === 'active') return a.status !== 'resolved'
      return normalizeSeverity(a.severity) === filter
    })

  const runAction = async (alertId, action, extra) => {
    setBusy(`${alertId}-${action}`)
    try {
      await updateAlertAction(alertId, action, extra)
    } finally {
      setBusy(null)
    }
  }

  const openDetail = async (alert) => {
    setDetail(alert)
    if (alert.alertId && !String(alert.alertId).startsWith('alert-')) {
      try {
        const res = await threatApi.getIncident(alert.alertId)
        setIncident(res?.data)
      } catch {
        setIncident(null)
      }
    }
  }

  if (loading?.alerts && !data.length) {
    return (
      <GlassCard className="flex max-h-[calc(100vh-8rem)] flex-col border-danger/10 lg:sticky lg:top-20" padding="default">
        <SectionHeader title="Live Alert Feed" subtitle="Loading incidents…" />
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="mt-4 space-y-3"
        >
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-xl bg-pulse-muted/50" />
          ))}
        </motion.div>
      </GlassCard>
    )
  }

  return (
    <>
      <GlassCard
        className="flex max-h-[calc(100vh-8rem)] flex-col border-danger/10 lg:sticky lg:top-20"
        padding="default"
      >
        <SectionHeader
          title="Live Alert Feed"
          subtitle="Real-time incident stream"
          badge={
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-danger" />
            </span>
          }
        />

        <div className="mt-3 flex flex-wrap gap-1">
          {['all', 'active', 'critical', 'high'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-lg px-2 py-1 text-[10px] font-semibold uppercase',
                filter === f ? 'bg-reddit/20 text-reddit' : 'text-pulse-gray hover:text-pulse-white',
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 scrollbar-thin">
          {!data.length ? (
            <p className="text-sm text-pulse-silver">No alerts match this filter.</p>
          ) : (
            data.map((alert, i) => {
              const config = getAlertTypeConfig(alert.type)
              const Icon = config?.icon
              const severity = normalizeSeverity(alert.severity)
              const glow = severityGlow[severity] || severityGlow.medium
              const alertKey = alert.alertId || alert.id

              return (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={cn(
                    'rounded-xl border bg-pulse-elevated/50 p-4 transition-all duration-300',
                    glow,
                    alert.status !== 'resolved' && 'border-l-2 border-l-danger',
                  )}
                >
                  <div className="flex gap-3">
                    <motion.div
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                        config?.bg,
                        config?.color,
                      )}
                    >
                      {Icon ? <Icon className="h-5 w-5" /> : null}
                    </motion.div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openDetail(alert)}
                          className="text-left font-medium text-pulse-white hover:text-reddit"
                        >
                          {alert.title}
                        </button>
                        <StatusBadge variant={severity} dot>
                          {severity}
                        </StatusBadge>
                      </div>
                      <p className="mt-0.5 text-sm text-reddit">{alert.community}</p>
                      <p className="mt-2 text-xs leading-relaxed text-pulse-silver line-clamp-2">
                        {alert.explanation}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        <button
                          type="button"
                          disabled={busy === `${alertKey}-resolve`}
                          onClick={() => runAction(alertKey, 'resolve')}
                          className="flex items-center gap-1 rounded-md border border-success/30 bg-success/10 px-2 py-1 text-[10px] font-semibold text-success disabled:opacity-40"
                        >
                          <Check className="h-3 w-3" /> Resolve
                        </button>
                        <button
                          type="button"
                          disabled={busy === `${alertKey}-escalate`}
                          onClick={() => runAction(alertKey, 'escalate')}
                          className="flex items-center gap-1 rounded-md border border-reddit/30 bg-reddit/10 px-2 py-1 text-[10px] font-semibold text-reddit disabled:opacity-40"
                        >
                          <ChevronUp className="h-3 w-3" /> Escalate
                        </button>
                        <button
                          type="button"
                          disabled={busy === `${alertKey}-assign`}
                          onClick={() => runAction(alertKey, 'assign', { assignedModerator: 'mod_1' })}
                          className="flex items-center gap-1 rounded-md border border-info/30 bg-info/10 px-2 py-1 text-[10px] font-semibold text-info disabled:opacity-40"
                        >
                          <UserPlus className="h-3 w-3" /> Assign
                        </button>
                        <button
                          type="button"
                          disabled={busy === `${alertKey}-suppress`}
                          onClick={() => runAction(alertKey, 'suppress')}
                          className="flex items-center gap-1 rounded-md border border-pulse-border px-2 py-1 text-[10px] font-semibold text-pulse-gray disabled:opacity-40"
                        >
                          <Eye className="h-3 w-3" /> False +
                        </button>
                      </div>
                      <p className="mt-2 text-[10px] text-pulse-gray">
                        {formatRelativeTime(new Date(alert.time))}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )
            })
          )}
        </div>
      </GlassCard>

      <Modal open={!!detail} onClose={() => { setDetail(null); setIncident(null) }} title="Incident details" size="lg">
        {detail && (
          <div className="space-y-4 text-sm">
            <p className="font-semibold text-pulse-white">{detail.title}</p>
            <p className="text-pulse-silver">{detail.explanation}</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded bg-danger/15 px-2 py-1 text-danger">Risk {detail.risk}%</span>
              <span className="rounded bg-pulse-muted px-2 py-1 text-pulse-gray">{detail.community}</span>
            </div>
            {incident?.timeline?.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase text-pulse-gray">Timeline</p>
                <ul className="space-y-2">
                  {incident.timeline.map((t, idx) => (
                    <li key={idx} className="rounded-lg border border-pulse-border bg-pulse-elevated/40 p-2 text-xs">
                      <span className="font-medium text-reddit">{t.action}</span> — {t.detail}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  )
}
