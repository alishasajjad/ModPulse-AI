import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bell, Key, Shield, Sliders } from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { apiGet, apiPatch, apiPost } from '@/services/axiosClient'
import { authApi } from '@/services/api/authApi'
import { safeApiCall, getApiErrorMessage } from '@/services/apiHelpers'
import { useSoundAlerts } from '@/hooks/useSoundAlerts'

export function SettingsPage() {
  const { user, effectiveRole, refreshProfile } = useAuth()
  const { addToast } = useToast()
  const [params] = useSearchParams()
  const [settings, setSettings] = useState(null)
  const [subreddits, setSubreddits] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [pushAlerts, setPushAlerts] = useState(true)
  const { enabled: soundAlerts, setEnabled: setSoundAlerts, playAlert } = useSoundAlerts()

  useEffect(() => {
    if (params.get('reddit') === 'connected' || params.get('demo') === '1') {
      addToast({ type: 'success', title: 'Reddit connected', message: 'Subreddits synced' })
      refreshProfile()
    }
    if (params.get('reddit') === 'error') {
      addToast({ type: 'warning', title: 'Reddit OAuth', message: 'Connection cancelled or failed' })
    }
  }, [params, addToast, refreshProfile])

  useEffect(() => {
    setLoading(true)
    Promise.all([
      apiGet('/api/settings').catch(() => ({ data: { ai: { autoRemoveEnabled: false, toxicityThreshold: 0.85 } } })),
      apiGet('/api/reddit/subreddits').catch(() => ({ data: [] })),
    ])
      .then(([s, r]) => {
        setSettings(s.data)
        setSubreddits(r.data || [])
        if (user?.preferences) {
          setEmailAlerts(user.preferences.emailNotifications !== false)
          setPushAlerts(user.preferences.pushNotifications !== false)
        }
      })
      .finally(() => setLoading(false))
  }, [user?.id])

  const saveAi = async () => {
    setSaving(true)
    try {
      const res = await safeApiCall(() => apiPatch('/api/settings', { ai: settings?.ai }), {
        fallback: () => ({ success: true, data: settings, simulated: true }),
      })
      if (res?.data) setSettings(res.data)
      addToast({
        type: 'success',
        title: res?.simulated ? 'Settings saved (demo)' : 'Settings saved',
        message: 'AI automation rules updated',
      })
    } catch (e) {
      addToast({ type: 'error', title: 'Save failed', message: getApiErrorMessage(e) })
    } finally {
      setSaving(false)
    }
  }

  const connectReddit = async () => {
    try {
      const res = await safeApiCall(() => authApi.redditAuthUrl(), {
        fallback: () => ({
          data: { url: `${window.location.origin}/settings?reddit=connected&demo=1` },
          simulated: true,
        }),
      })
      if (res?.data?.url) window.location.href = res.data.url
    } catch (e) {
      addToast({ type: 'error', title: 'Reddit OAuth', message: getApiErrorMessage(e) })
    }
  }

  const syncAll = async () => {
    setSyncing(true)
    try {
      const res = await safeApiCall(() => apiPost('/api/reddit/sync', {}), {
        fallback: () => ({
          data: [{ subreddit: 'r/technology', synced: 12 }],
          simulated: true,
        }),
      })
      addToast({
        type: 'success',
        title: res?.simulated ? 'Sync simulated' : 'Sync complete',
        message: `Processed ${Array.isArray(res.data) ? res.data.length : 0} communities`,
      })
      const r = await apiGet('/api/reddit/subreddits').catch(() => ({ data: subreddits }))
      setSubreddits(r.data || [])
    } catch (e) {
      addToast({ type: 'error', title: 'Sync failed', message: getApiErrorMessage(e) })
    } finally {
      setSyncing(false)
    }
  }

  const runAiScan = async () => {
    setScanning(true)
    try {
      const res = await safeApiCall(() => apiPost('/api/automation/scan', {}), {
        fallback: () => ({ data: { autoExecuted: 4, scanned: 28, simulated: true } }),
      })
      addToast({
        type: 'success',
        title: res?.simulated ? 'AI scan simulated' : 'AI scan done',
        message: `Auto actions: ${res?.data?.autoExecuted ?? 0}`,
      })
    } catch (e) {
      addToast({ type: 'error', title: 'Scan failed', message: getApiErrorMessage(e) })
    } finally {
      setScanning(false)
    }
  }

  const saveNotificationPrefs = async () => {
    try {
      await safeApiCall(
        () =>
          apiPatch('/api/auth/me', {
            preferences: { emailNotifications: emailAlerts, pushNotifications: pushAlerts },
          }),
        {
          fallback: () => ({ success: true, simulated: true }),
        },
      )
      addToast({ type: 'success', title: 'Notification preferences saved' })
      refreshProfile()
    } catch (e) {
      addToast({ type: 'error', title: 'Save failed', message: getApiErrorMessage(e) })
    }
  }

  if (loading) {
    return (
      <PageContainer title="Settings" description="Loading platform configuration…">
        <div className="animate-pulse space-y-4">
          <div className="h-24 rounded-2xl bg-pulse-elevated" />
          <div className="h-48 rounded-2xl bg-pulse-elevated" />
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer title="Settings" description="Authentication, Reddit integrations, AI automation, and alerts.">
      <GlassCard className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-pulse-white">{user?.email}</p>
          <p className="mt-1 text-xs text-pulse-gray capitalize">{effectiveRole?.replace('_', ' ')}</p>
        </div>
        <StatusBadge variant="success" dot>
          {user?.reddit?.username ? `Reddit: u/${user.reddit.username}` : 'Reddit not linked'}
        </StatusBadge>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2">
        <GlassCard>
          <SectionHeader title="Account" subtitle="Profile & Reddit OAuth" badge={<Key className="h-4 w-4 text-reddit" />} />
          <p className="mt-4 text-sm text-pulse-silver">Display name: {user?.displayName}</p>
          <button
            type="button"
            onClick={connectReddit}
            className="mt-4 rounded-xl gradient-reddit px-4 py-2 text-sm font-semibold text-white"
          >
            {user?.reddit ? 'Reconnect Reddit' : 'Connect Reddit'}
          </button>
          <button
            type="button"
            onClick={syncAll}
            disabled={syncing}
            className="mt-2 rounded-xl border border-pulse-border px-4 py-2 text-sm text-pulse-silver hover:text-pulse-white disabled:opacity-50"
          >
            {syncing ? 'Syncing…' : 'Sync all subreddits'}
          </button>
          {subreddits.length > 0 && (
            <ul className="mt-4 space-y-1 text-xs text-pulse-gray">
              {subreddits.map((s) => (
                <li key={s.subreddit}>{s.subreddit} · sync {s.syncEnabled ? 'on' : 'off'}</li>
              ))}
            </ul>
          )}
        </GlassCard>

        <GlassCard>
          <SectionHeader title="AI automation" subtitle="Thresholds & scheduled scans" badge={<Sliders className="h-4 w-4 text-reddit" />} />
          <div className="mt-4 space-y-3">
            <label className="flex items-center justify-between text-sm">
              <span className="text-pulse-silver">Auto-remove high toxicity</span>
              <input
                type="checkbox"
                checked={settings?.ai?.autoRemoveEnabled ?? false}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    ai: { ...s?.ai, autoRemoveEnabled: e.target.checked },
                  }))
                }
              />
            </label>
            <label className="block text-sm text-pulse-silver">
              Toxicity threshold ({Math.round((settings?.ai?.toxicityThreshold ?? 0.85) * 100)}%)
              <input
                type="range"
                min="0.5"
                max="1"
                step="0.05"
                value={settings?.ai?.toxicityThreshold ?? 0.85}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    ai: { ...s?.ai, toxicityThreshold: parseFloat(e.target.value) },
                  }))
                }
                className="mt-1 w-full"
              />
            </label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={saveAi}
              disabled={saving}
              className="rounded-xl gradient-reddit px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save AI rules'}
            </button>
            <button
              type="button"
              onClick={runAiScan}
              disabled={scanning}
              className="rounded-xl border border-pulse-border px-4 py-2 text-sm text-pulse-silver disabled:opacity-50"
            >
              {scanning ? 'Scanning…' : 'Run scan now'}
            </button>
          </div>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Moderation rules" subtitle="Role & permissions" badge={<Shield className="h-4 w-4 text-reddit" />} />
          <p className="mt-4 text-xs text-pulse-silver">
            Your role ({effectiveRole}) controls sidebar access and API permissions. Super admins manage
            platform settings; moderators execute actions; analysts view intelligence.
          </p>
        </GlassCard>

        <GlassCard>
          <SectionHeader title="Notifications" subtitle="In-app & email preferences" badge={<Bell className="h-4 w-4 text-reddit" />} />
          <div className="mt-4 space-y-3">
            <label className="flex items-center justify-between text-sm">
              <span className="text-pulse-silver">Email notifications</span>
              <input type="checkbox" checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              <span className="text-pulse-silver">Push / in-app alerts</span>
              <input type="checkbox" checked={pushAlerts} onChange={(e) => setPushAlerts(e.target.checked)} />
            </label>
            <label className="flex items-center justify-between text-sm">
              <span className="text-pulse-silver">Sound alerts (critical threats)</span>
              <input type="checkbox" checked={soundAlerts} onChange={(e) => setSoundAlerts(e.target.checked)} />
            </label>
          </div>
          <button
            type="button"
            onClick={() => playAlert('critical')}
            className="mt-2 rounded-xl border border-pulse-border px-4 py-2 text-xs text-pulse-silver"
          >
            Test alert sound
          </button>
          <button
            type="button"
            onClick={saveNotificationPrefs}
            className="mt-4 rounded-xl border border-pulse-border px-4 py-2 text-sm text-pulse-silver hover:text-reddit"
          >
            Save notification preferences
          </button>
        </GlassCard>
      </div>
    </PageContainer>
  )
}
