import { useEffect, useMemo, useRef, useState } from 'react'

type QueueRisk = 'Low' | 'Moderate' | 'High' | 'Critical'
type QueueItem = {
  id: string
  username: string
  subreddit: string
  riskScore: number
  risk: QueueRisk
  createdAt: number
  suggestedAction: 'Remove' | 'Warn' | 'Mute' | 'Ignore' | 'Safe'
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function labelFromRisk(riskScore: number): QueueRisk {
  if (riskScore >= 90) return 'Critical'
  if (riskScore >= 75) return 'High'
  if (riskScore >= 55) return 'Moderate'
  return 'Low'
}

function suggestedActionFromRisk(riskScore: number): QueueItem['suggestedAction'] {
  if (riskScore >= 88) return 'Remove'
  if (riskScore >= 72) return 'Mute'
  if (riskScore >= 60) return 'Warn'
  if (riskScore >= 40) return 'Ignore'
  return 'Safe'
}

function humanTime(ts: number) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000))
  if (s < 60) return `${s}s ago`
  const m = Math.round(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  return `${h}h ago`
}

const brand = {
  bg: '#070A12',
  card: 'rgba(255,255,255,0.04)',
  cardBorder: 'rgba(255,255,255,0.08)',
  muted: 'rgba(229,231,235,0.78)',
  faint: 'rgba(229,231,235,0.62)',
  danger: '#EF4444',
  reddit: '#FF4500',
  reddit2: '#FF5722',
  success: '#22C55E',
  info: '#3B82F6',
}

function MetricCard(props: { title: string; value: string; subtitle: string; tone?: 'danger' | 'success' | 'info' }) {
  const toneColor =
    props.tone === 'danger' ? brand.danger : props.tone === 'success' ? brand.success : props.tone === 'info' ? brand.info : brand.reddit
  return (
    <div
      style={{
        borderRadius: 14,
        border: `1px solid ${brand.cardBorder}`,
        background: brand.card,
        padding: 14,
        minWidth: 140,
        flex: '1 1 200px',
      }}
    >
      <div style={{ fontSize: 12.5, color: brand.faint, marginBottom: 6 }}>{props.title}</div>
      <div style={{ fontSize: 26, fontWeight: 900, color: '#FFFFFF', letterSpacing: 0.2, marginBottom: 6 }}>
        <span style={{ color: toneColor }}>{props.value}</span>
      </div>
      <div style={{ fontSize: 12.5, color: brand.muted }}>{props.subtitle}</div>
    </div>
  )
}

export default function Game(props: { onBackToSplash?: () => void }) {
  const [lockdownActive, setLockdownActive] = useState(false)
  const [threatLevel, setThreatLevel] = useState(22)
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [raidRunning, setRaidRunning] = useState(false)
  const [raidTick, setRaidTick] = useState(0)
  const [raidLastEvent, setRaidLastEvent] = useState<string>('Idle monitoring')

  const raidTimerRef = useRef<number | null>(null)
  const queueTimerRef = useRef<number | null>(null)
  const lockdownActiveRef = useRef(lockdownActive)
  const raidRunningRef = useRef(raidRunning)
  const raidTickRef = useRef(raidTick)

  const subreddit = 'r/gaming'

  const analytics = useMemo(() => {
    const queueVolume = queue.filter((q) => q).length
    const toxPerMin = clamp(Math.round(threatLevel * 0.8 + queueVolume * 1.7), 0, 200)
    const communityHealth = clamp(Math.round(100 - threatLevel * 0.55 - queueVolume * 1.2), 0, 100)
    const moderatorLoad = clamp(Math.round(queueVolume * 7 + (raidRunning ? 22 : 10)), 0, 100)
    const accuracyEstimate = clamp(Math.round(86 - (threatLevel > 75 ? 10 : 0) - (queueVolume > 6 ? 6 : 0)), 60, 98)
    return { toxPerMin, communityHealth, moderatorLoad, accuracyEstimate }
  }, [queue, threatLevel, raidRunning])

  const makeId = () => `Q-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`

  const seedQueue = () => {
    const users = ['toxic_user_12', 'spam_network_bot', 'rage_poster', 'crypto_dropper', 'abuse_account', 'harass_agent']
    const pick = () => users[Math.floor(Math.random() * users.length)]!
    const newItems: QueueItem[] = Array.from({ length: 4 }).map((_, i) => {
      const riskScore = clamp(
        Math.round(20 + Math.random() * 65 + (raidRunning ? Math.random() * 20 : 0)),
        0,
        100,
      )
      const risk = labelFromRisk(riskScore)
      return {
        id: makeId() + `-${i}`,
        username: pick(),
        subreddit,
        riskScore,
        risk,
        createdAt: Date.now() - Math.round(Math.random() * 60_000),
        suggestedAction: suggestedActionFromRisk(riskScore),
      }
    })
    setQueue((prev) => {
      const merged = [...newItems, ...prev]
      return merged.slice(0, 10)
    })
  }

  useEffect(() => {
    lockdownActiveRef.current = lockdownActive
  }, [lockdownActive])

  useEffect(() => {
    raidRunningRef.current = raidRunning
  }, [raidRunning])

  useEffect(() => {
    raidTickRef.current = raidTick
  }, [raidTick])

  useEffect(() => {
    // Initial load with a fresh queue.
    seedQueue()
    // Queue updates even if raids are not running.
    queueTimerRef.current = window.setInterval(() => {
      setQueue((prev) => {
        if (lockdownActiveRef.current) return prev
        if (prev.length > 9 && Math.random() < 0.55) return prev
        const riskScore = clamp(
          Math.round(
            15 + Math.random() * 70 + (raidRunningRef.current ? Math.random() * 25 : 0),
          ),
          0,
          100,
        )
        const risk = labelFromRisk(riskScore)
        const suggestedAction = suggestedActionFromRisk(riskScore)
        const item: QueueItem = {
          id: makeId(),
          username: `user_${Math.random().toString(16).slice(2, 6)}`,
          subreddit,
          riskScore,
          risk,
          createdAt: Date.now(),
          suggestedAction,
        }
        const merged = [item, ...prev].slice(0, 12)
        return merged
      })

      setThreatLevel((t) => {
        const drift = raidRunningRef.current ? 6 + Math.random() * 8 : 2 + Math.random() * 5
        const next = clamp(Math.round(t + drift - Math.random() * 6), 0, 100)
        return next
      })
    }, 3200)

    return () => {
      if (raidTimerRef.current) window.clearInterval(raidTimerRef.current)
      if (queueTimerRef.current) window.clearInterval(queueTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startRaid = () => {
    if (lockdownActive) return
    if (raidRunning) return
    setRaidRunning(true)
    raidTickRef.current = 0
    setRaidTick(0)
    setRaidLastEvent('Raid simulation started')

    // Cleanly clear any existing timer.
    if (raidTimerRef.current) window.clearInterval(raidTimerRef.current)

    raidTimerRef.current = window.setInterval(() => {
      const nextTick = raidTickRef.current + 1
      raidTickRef.current = nextTick
      setRaidTick(nextTick)
      setThreatLevel((t) => clamp(Math.round(t + 10 + Math.random() * 14), 0, 100))

      const event =
        nextTick % 3 === 0
          ? 'Coordinated toxic burst escalating'
          : nextTick % 2 === 0
            ? 'Toxic activity detected across accounts'
            : 'Incoming raid traffic detected'
      setRaidLastEvent(event)

      // Push higher-risk queue items during raids.
      setQueue((prev) => {
        if (lockdownActiveRef.current) return prev
        const riskScore = clamp(Math.round(55 + Math.random() * 45), 0, 100)
        const item: QueueItem = {
          id: makeId(),
          username: `raid_user_${Math.random().toString(16).slice(2, 6)}`,
          subreddit,
          riskScore,
          risk: labelFromRisk(riskScore),
          createdAt: Date.now(),
          suggestedAction: suggestedActionFromRisk(riskScore),
        }
        return [item, ...prev].slice(0, 12)
      })
    }, 1700)
  }

  const stopRaid = () => {
    setRaidRunning(false)
    if (raidTimerRef.current) window.clearInterval(raidTimerRef.current)
    raidTimerRef.current = null
    setRaidLastEvent('Raid simulation stopped')
  }

  const resetAll = () => {
    setRaidRunning(false)
    setThreatLevel(22)
    setQueue([])
    setRaidTick(0)
    setRaidLastEvent('Idle monitoring')
    if (raidTimerRef.current) window.clearInterval(raidTimerRef.current)
    raidTimerRef.current = null
    // Re-seed quickly so the UI never appears empty.
    setTimeout(() => seedQueue(), 150)
  }

  const approve = (id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id))
    setThreatLevel((t) => clamp(Math.round(t - 5 - Math.random() * 6), 0, 100))
  }

  const remove = (id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id))
    setThreatLevel((t) => clamp(Math.round(t - 9 - Math.random() * 7), 0, 100))
  }

  const ignore = (id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id))
    setThreatLevel((t) => clamp(Math.round(t + 2 + Math.random() * 4), 0, 100))
  }

  const threatTone = threatLevel >= 85 ? 'danger' : threatLevel >= 65 ? 'info' : 'success'

  const threatColor = threatTone === 'danger' ? brand.danger : threatTone === 'info' ? brand.info : brand.success

  const highRiskCount = queue.filter((q) => q.risk === 'High' || q.risk === 'Critical').length

  return (
    <div
      style={{
        minHeight: '100%',
        padding: 16,
        boxSizing: 'border-box',
        background:
          'radial-gradient(900px circle at 15% 10%, rgba(255,69,0,0.16), transparent 55%), radial-gradient(800px circle at 85% 20%, rgba(255,87,34,0.10), transparent 45%), #070A12',
        color: '#E5E7EB',
        fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
      }}
    >
      <div style={{ maxWidth: 1180, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 999,
                background: lockdownActive ? brand.danger : brand.reddit,
                boxShadow: `0 0 0 6px rgba(255,69,0,0.08)`,
              }}
            />
            <div>
              <div style={{ fontSize: 13, color: brand.faint, marginBottom: 2 }}>ModPulse AI</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#FFFFFF' }}>Moderation Dashboard</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontSize: 12.5, color: brand.muted }}>
              Threat level: <span style={{ color: threatColor, fontWeight: 900 }}>{threatLevel}%</span>
            </div>
            <div style={{ fontSize: 12.5, color: brand.muted }}>
              High-risk queue: <span style={{ color: brand.reddit, fontWeight: 900 }}>{highRiskCount}</span>
            </div>
            <button
              type="button"
              onClick={() => props.onBackToSplash?.()}
              style={{
                borderRadius: 12,
                border: `1px solid ${brand.cardBorder}`,
                background: 'rgba(255,255,255,0.06)',
                color: '#FFFFFF',
                padding: '8px 10px',
                cursor: 'pointer',
                fontWeight: 900,
                fontSize: 12.5,
              }}
              title="Return to landing"
            >
              Home
            </button>
          </div>
        </div>

        {lockdownActive && (
          <div
            style={{
              marginTop: 12,
              marginBottom: 14,
              borderRadius: 14,
              border: `1px solid rgba(239,68,68,0.35)`,
              background: 'rgba(239,68,68,0.10)',
              padding: '10px 12px',
              color: '#FFB4B4',
              fontSize: 13.5,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span>Emergency Lockdown Active — Posting restricted & escalation prioritized</span>
            <button
              type="button"
              onClick={() => setLockdownActive(false)}
              style={{
                borderRadius: 12,
                border: `1px solid rgba(255,255,255,0.14)`,
                background: 'rgba(255,255,255,0.06)',
                color: '#FFFFFF',
                padding: '8px 10px',
                cursor: 'pointer',
                fontWeight: 800,
              }}
            >
              Clear Lockdown
            </button>
          </div>
        )}

        <div style={{ marginTop: 14, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {/* Left column cards */}
          <div style={{ flex: '1 1 640px', minWidth: 320 }}>
            {/* AI Threat Detection Panel */}
            <div style={{ borderRadius: 16, border: `1px solid ${brand.cardBorder}`, background: brand.card, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ fontWeight: 900, color: '#FFFFFF' }}>AI Threat Detection</div>
                <div style={{ fontSize: 12.5, color: brand.faint }}>Hugging Face Toxic-BERT + heuristics</div>
              </div>

              <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ fontSize: 12.5, color: brand.faint }}>Current threat</div>
                  <div style={{ fontSize: 18, fontWeight: 900, color: threatColor }}>{threatLevel}%</div>
                </div>
                <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.06)', marginTop: 8, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${threatLevel}%`,
                      borderRadius: 999,
                      background:
                        threatLevel >= 85
                          ? 'linear-gradient(90deg, rgba(239,68,68,0.95) 0%, rgba(255,69,0,0.85) 100%)'
                          : threatLevel >= 65
                            ? 'linear-gradient(90deg, rgba(59,130,246,0.95) 0%, rgba(255,69,0,0.72) 100%)'
                            : 'linear-gradient(90deg, rgba(34,197,94,0.95) 0%, rgba(255,69,0,0.62) 100%)',
                    }}
                  />
                </div>
              </div>

              <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 140px', borderRadius: 14, border: `1px solid ${brand.cardBorder}`, background: 'rgba(255,255,255,0.03)', padding: 10 }}>
                  <div style={{ fontSize: 12.5, color: brand.faint, marginBottom: 6 }}>Top signals</div>
                  <div style={{ fontSize: 13, color: brand.muted, lineHeight: 1.35 }}>
                    {threatLevel >= 85 ? 'Threat + toxicity escalation' : threatLevel >= 65 ? 'Coordinated spam & abuse' : 'Mixed toxicity indicators'}
                  </div>
                </div>
                <div style={{ flex: '1 1 140px', borderRadius: 14, border: `1px solid ${brand.cardBorder}`, background: 'rgba(255,255,255,0.03)', padding: 10 }}>
                  <div style={{ fontSize: 12.5, color: brand.faint, marginBottom: 6 }}>Recommendation</div>
                  <div style={{ fontSize: 13, color: brand.muted, lineHeight: 1.35, fontWeight: 800 }}>
                    {threatLevel >= 90 ? 'Lockdown + mass mute' : threatLevel >= 75 ? 'Escalate + remove toxic content' : threatLevel >= 60 ? 'Warn and reduce spread' : 'Monitor & triage queue'}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Moderation Queue */}
            <div style={{ marginTop: 12, borderRadius: 16, border: `1px solid ${brand.cardBorder}`, background: brand.card, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ fontWeight: 900, color: '#FFFFFF' }}>Live Moderation Queue</div>
                <div style={{ fontSize: 12.5, color: brand.faint }}>{lockdownActive ? 'Escalation only' : 'Triaging incoming signals'}</div>
              </div>

              <div style={{ marginTop: 10 }}>
                {queue.length === 0 ? (
                  <div style={{ color: brand.muted, fontSize: 13.5, padding: '10px 0' }}>
                    Queue is empty. Monitoring continues.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {queue.map((item) => {
                      const tone =
                        item.risk === 'Critical'
                          ? brand.danger
                          : item.risk === 'High'
                            ? brand.reddit
                            : item.risk === 'Moderate'
                              ? brand.info
                              : brand.success
                      return (
                        <div
                          key={item.id}
                          style={{
                            borderRadius: 14,
                            border: `1px solid ${brand.cardBorder}`,
                            background: 'rgba(255,255,255,0.03)',
                            padding: 12,
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                            <div>
                              <div style={{ fontWeight: 900, color: '#FFFFFF', fontSize: 13.5 }}>
                                {item.username}
                                <span style={{ marginLeft: 10, fontSize: 12, color: brand.faint, fontWeight: 700 }}>
                                  {item.subreddit}
                                </span>
                              </div>
                              <div style={{ marginTop: 6, fontSize: 12.5, color: brand.muted }}>
                                Risk: <span style={{ color: tone, fontWeight: 900 }}>{item.risk}</span> · {item.riskScore}% · Suggested: {item.suggestedAction}
                              </div>
                              <div style={{ marginTop: 4, fontSize: 12.5, color: brand.faint }}>
                                Arrived {humanTime(item.createdAt)}
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                onClick={() => approve(item.id)}
                                disabled={lockdownActive && item.risk !== 'Critical'}
                                style={{
                                  borderRadius: 12,
                                  padding: '8px 10px',
                                  border: `1px solid ${brand.cardBorder}`,
                                  background: 'rgba(34,197,94,0.10)',
                                  color: '#FFFFFF',
                                  fontWeight: 900,
                                  cursor: lockdownActive && item.risk !== 'Critical' ? 'not-allowed' : 'pointer',
                                  opacity: lockdownActive && item.risk !== 'Critical' ? 0.6 : 1,
                                }}
                                title={lockdownActive ? 'Lockdown prioritizes critical items' : 'Approve to clear from queue'}
                              >
                                Approve
                              </button>

                              <button
                                type="button"
                                onClick={() => remove(item.id)}
                                disabled={lockdownActive && item.risk === 'Low'}
                                style={{
                                  borderRadius: 12,
                                  padding: '8px 10px',
                                  border: `1px solid ${brand.cardBorder}`,
                                  background: 'rgba(255,69,0,0.10)',
                                  color: '#FFFFFF',
                                  fontWeight: 900,
                                  cursor: lockdownActive && item.risk === 'Low' ? 'not-allowed' : 'pointer',
                                  opacity: lockdownActive && item.risk === 'Low' ? 0.6 : 1,
                                }}
                                title={lockdownActive ? 'Lockdown prioritizes high severity removals' : 'Remove to reduce threat'}
                              >
                                Remove
                              </button>

                              <button
                                type="button"
                                onClick={() => ignore(item.id)}
                                style={{
                                  borderRadius: 12,
                                  padding: '8px 10px',
                                  border: `1px solid ${brand.cardBorder}`,
                                  background: 'rgba(255,255,255,0.06)',
                                  color: '#FFFFFF',
                                  fontWeight: 900,
                                  cursor: 'pointer',
                                }}
                                title="Ignore and clear from the queue"
                              >
                                Ignore
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right column cards */}
          <div style={{ flex: '1 1 420px', minWidth: 320, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Raid Simulation Status Card */}
            <div style={{ borderRadius: 16, border: `1px solid ${brand.cardBorder}`, background: brand.card, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ fontWeight: 900, color: '#FFFFFF' }}>Raid Simulation Status</div>
                <div style={{ fontSize: 12.5, color: brand.faint }}>{raidRunning ? 'Running' : 'Stopped'}</div>
              </div>

              <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 12.5, color: brand.muted }}>
                  <span>Threat impact</span>
                  <span style={{ fontWeight: 900, color: brand.reddit }}>{raidRunning ? 'Active' : 'Neutral'}</span>
                </div>
                <div style={{ marginTop: 10, borderRadius: 14, border: `1px solid ${brand.cardBorder}`, background: 'rgba(255,255,255,0.03)', padding: 10 }}>
                  <div style={{ fontSize: 12.5, color: brand.faint, marginBottom: 6 }}>Last event</div>
                  <div style={{ fontSize: 13.5, color: brand.muted, fontWeight: 800 }}>{raidLastEvent}</div>
                  <div style={{ marginTop: 6, fontSize: 12.5, color: brand.faint }}>Tick #{raidTick}</div>
                </div>
              </div>

              <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={startRaid}
                  disabled={lockdownActive || raidRunning}
                  style={{
                    flex: '1 1 160px',
                    borderRadius: 14,
                    border: 0,
                    padding: '10px 12px',
                    cursor: lockdownActive || raidRunning ? 'not-allowed' : 'pointer',
                    background: 'linear-gradient(90deg, #FF4500 0%, #FF5722 50%, #CC3700 100%)',
                    color: '#0B0F19',
                    fontWeight: 1000,
                  }}
                >
                  Start
                </button>
                <button
                  type="button"
                  onClick={stopRaid}
                  disabled={!raidRunning}
                  style={{
                    flex: '1 1 120px',
                    borderRadius: 14,
                    border: `1px solid ${brand.cardBorder}`,
                    padding: '10px 12px',
                    cursor: !raidRunning ? 'not-allowed' : 'pointer',
                    background: 'rgba(255,255,255,0.06)',
                    color: '#FFFFFF',
                    fontWeight: 900,
                    opacity: !raidRunning ? 0.7 : 1,
                  }}
                >
                  Stop
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  style={{
                    flex: '1 1 120px',
                    borderRadius: 14,
                    border: `1px solid ${brand.cardBorder}`,
                    padding: '10px 12px',
                    cursor: 'pointer',
                    background: 'rgba(255,255,255,0.06)',
                    color: '#FFFFFF',
                    fontWeight: 900,
                  }}
                  title="Reset raid simulation and moderation queue"
                >
                  Reset
                </button>
              </div>

              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setLockdownActive(true)}
                  disabled={lockdownActive}
                  style={{
                    width: '100%',
                    borderRadius: 14,
                    padding: '10px 12px',
                    cursor: lockdownActive ? 'not-allowed' : 'pointer',
                    background: 'rgba(239,68,68,0.14)',
                    color: '#FFFFFF',
                    fontWeight: 1000,
                    border: `1px solid rgba(239,68,68,0.35)`,
                    opacity: lockdownActive ? 0.7 : 1,
                  }}
                >
                  Activate Lockdown
                </button>
              </div>
            </div>

            {/* Analytics Overview Cards */}
            <div style={{ borderRadius: 16, border: `1px solid ${brand.cardBorder}`, background: brand.card, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ fontWeight: 900, color: '#FFFFFF' }}>Analytics Overview</div>
                <div style={{ fontSize: 12.5, color: brand.faint }}>Live indicators</div>
              </div>

              <div style={{ marginTop: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <MetricCard
                  title="Toxicity rate"
                  value={`${analytics.toxPerMin}`}
                  subtitle="toxic signals / min"
                  tone={threatLevel >= 75 ? 'danger' : threatLevel >= 60 ? 'info' : 'success'}
                />
                <MetricCard
                  title="Community health"
                  value={`${analytics.communityHealth}`}
                  subtitle="higher is safer"
                  tone={analytics.communityHealth >= 70 ? 'success' : analytics.communityHealth >= 45 ? 'info' : 'danger'}
                />
              </div>

              <div style={{ marginTop: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <MetricCard
                  title="Moderator load"
                  value={`${analytics.moderatorLoad}`}
                  subtitle="queue + escalation pressure"
                  tone={analytics.moderatorLoad >= 70 ? 'danger' : analytics.moderatorLoad >= 45 ? 'info' : 'success'}
                />
                <MetricCard
                  title="Accuracy estimate"
                  value={`${analytics.accuracyEstimate}%`}
                  subtitle="quality & override balance"
                  tone={analytics.accuracyEstimate >= 90 ? 'success' : analytics.accuracyEstimate >= 80 ? 'info' : 'danger'}
                />
              </div>

              <div style={{ marginTop: 12, color: brand.faint, fontSize: 12.5, lineHeight: 1.5 }}>
                {lockdownActive
                  ? 'Lockdown prioritizes high-severity decisions and reduces queue drift.'
                  : raidRunning
                    ? 'Raid simulation is active: threat signals intensify and the queue expands.'
                    : 'Monitoring is stable: queue updates gradually with mixed-risk entries.'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}