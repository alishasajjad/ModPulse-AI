import { useCallback, useEffect, useState } from 'react'
import { Scale, Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { osApi } from '@/services/api/osApi'
import { useToast } from '@/context/ToastContext'
import { getApiErrorMessage } from '@/services/axiosClient'
import { subscribeSocket } from '@/services/socketService'

export function AppealsDashboard() {
  const { addToast } = useToast()
  const [data, setData] = useState({ appeals: [], stats: {} })
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ username: '', appealReason: '', commentText: '' })

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const res = await osApi.listAppeals()
      setData(res?.data || { appeals: [], stats: {} })
    } catch {
      setData({ appeals: [], stats: {} })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsubs = [
      subscribeSocket('appeal:created', refresh),
      subscribeSocket('appeal:updated', refresh),
    ]
    return () => unsubs.forEach((u) => u())
  }, [refresh])

  const submit = async () => {
    try {
      await osApi.submitAppeal(form)
      addToast({ type: 'success', title: 'Appeal submitted' })
      setForm({ username: '', appealReason: '', commentText: '' })
      refresh()
    } catch (e) {
      addToast({ type: 'error', title: 'Submit failed', message: getApiErrorMessage(e) })
    }
  }

  const resolve = async (appealId, decision) => {
    try {
      await osApi.resolveAppeal(appealId, { decision })
      addToast({ type: 'success', title: `Appeal ${decision}d` })
      refresh()
    } catch (e) {
      addToast({ type: 'error', title: 'Failed', message: getApiErrorMessage(e) })
    }
  }

  const stats = data.stats || {}

  return (
    <GlassCard>
      <SectionHeader title="AI Appeal System" subtitle="Submit & review moderation appeals" badge={<Scale className="h-4 w-4 text-reddit" />} />

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {['pending', 'ai_reviewed', 'approved', 'rejected'].map((k) => (
          <div key={k} className="rounded-xl border border-pulse-border p-2 text-center">
            <p className="text-lg font-bold">{stats[k] ?? 0}</p>
            <p className="text-xs capitalize text-pulse-gray">{k.replace('_', ' ')}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
          className="rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm"
        />
        <input
          placeholder="Appeal reason"
          value={form.appealReason}
          onChange={(e) => setForm((f) => ({ ...f, appealReason: e.target.value }))}
          className="rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm sm:col-span-2"
        />
        <textarea
          placeholder="Comment text to re-analyze"
          value={form.commentText}
          onChange={(e) => setForm((f) => ({ ...f, commentText: e.target.value }))}
          className="rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm sm:col-span-3"
          rows={2}
        />
        <button
          type="button"
          onClick={submit}
          className="rounded-xl gradient-reddit py-2 text-sm font-semibold text-white sm:col-span-3"
        >
          Submit Appeal
        </button>
      </div>

      {loading ? (
        <div className="mt-6 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-reddit" /></div>
      ) : (
        <div className="mt-4 max-h-64 overflow-y-auto scrollbar-thin space-y-2">
          {(data.appeals || []).map((a) => (
            <div key={a.appeId || a.appealId} className="rounded-xl border border-pulse-border p-3 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">{a.username}</span>
                <StatusBadge variant={a.status === 'approved' ? 'success' : a.status === 'rejected' ? 'danger' : 'warning'}>
                  {a.status}
                </StatusBadge>
              </div>
              <p className="mt-1 text-xs text-pulse-gray">{a.appealReason}</p>
              {a.status === 'ai_reviewed' || a.status === 'pending' ? (
                <div className="mt-2 flex gap-2">
                  <button type="button" className="text-xs text-success" onClick={() => resolve(a.appealId, 'approve')}>
                    Approve
                  </button>
                  <button type="button" className="text-xs text-danger" onClick={() => resolve(a.appealId, 'reject')}>
                    Reject
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  )
}
