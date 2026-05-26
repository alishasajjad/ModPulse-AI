import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocation } from 'react-router-dom'
import {
  analyticsApi,
  communityApi,
  copilotApi,
  moderationApi,
  threatApi,
} from '@/services/api'
import { connectSocket, subscribeAllChannels, subscribeSocket } from '@/services/socketService'
import { getAccessToken } from '@/services/authStorage'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { getApiErrorMessage } from '@/services/axiosClient'
import { isAppRoute } from '@/utils/appRoutes'
import { ensureArray, ensureObject } from '@/utils/safeData'
import { cachedFetch } from '@/services/requestCache'
import {
  moodBreakdown as defaultMoodBreakdown,
  moodTimeline as defaultMoodTimeline,
  engagementQuality as defaultEngagementQuality,
  stabilityForecast as defaultStabilityForecast,
  topInsights as defaultTopInsights,
} from '@/data/communityIntelligence'
import {
  dailyModeration as defaultDailyModeration,
  decisionBreakdown as defaultDecisionBreakdown,
  peakActivity as defaultPeakActivity,
} from '@/data/analyticsCenter'
import { mapActionIdToType } from '@/utils/moderationActions'

const readSoundEnabled = () => {
  try {
    return localStorage.getItem('modpulse-sound-alerts') !== 'false'
  } catch {
    return true
  }
}

const playCriticalSound = () => {
  if (!readSoundEnabled()) return
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = 880
    gain.gain.value = 0.08
    osc.start()
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
    osc.stop(ctx.currentTime + 0.35)
  } catch {
    /* ignore */
  }
}
import {
  buildAlertMetrics,
  buildAnalyticsMetrics,
  buildDashboardMetrics,
  buildIntelligenceMetrics,
  buildModerationMetricsFromAnalytics,
  buildThreatMetrics,
  mapAlertFeed,
  mapModerationFeed,
  mapMoodFeed,
  mapThreatFeed,
} from '@/utils/apiMappers'

const ModPulseContext = createContext(null)
const POLL_MS = 120_000
const CACHE_TTL = 45_000
const SOCKET_REFETCH_MS = 4000

const defaultLoading = {
  dashboard: false,
  moderation: false,
  threat: false,
  community: false,
  analytics: false,
  copilot: false,
  alerts: false,
}

export function ModPulseProvider({ children, subreddit = 'all' }) {
  const { pathname } = useLocation()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const shouldFetch = isAuthenticated && !authLoading && isAppRoute(pathname)
  const { addToast } = useToast()
  const [range, setRange] = useState('7d')
  const [actionLoading, setActionLoading] = useState(null)

  const moderatorMeta = useMemo(
    () => ({
      moderatorId: user?.id || user?._id || 'mod_1',
      moderatorName: user?.displayName || 'Moderator',
    }),
    [user],
  )
  const [loading, setLoading] = useState(defaultLoading)
  const [errors, setErrors] = useState({})
  const [socketConnected, setSocketConnected] = useState(false)
  const [liveEvents, setLiveEvents] = useState([])

  const [dashboard, setDashboard] = useState(null)
  const [moderation, setModeration] = useState(null)
  const [threat, setThreat] = useState(null)
  const [community, setCommunity] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [copilot, setCopilot] = useState(null)
  const [alerts, setAlerts] = useState(null)

  const abortControllers = useRef({})
  const refreshDebounceRef = useRef(null)
  const socketRefetchRef = useRef(null)
  const liveEventsRef = useRef([])

  const setLoad = (key, val) => setLoading((p) => ({ ...p, [key]: val }))
  const setErr = (key, msg) => setErrors((p) => ({ ...p, [key]: msg }))

  const signalFor = useCallback((key) => {
    abortControllers.current[key]?.abort()
    abortControllers.current[key] = new AbortController()
    return abortControllers.current[key].signal
  }, [])

  const scheduleSocketRefetch = useCallback((fn) => {
    if (socketRefetchRef.current) clearTimeout(socketRefetchRef.current)
    socketRefetchRef.current = setTimeout(() => {
      if (shouldFetch) fn()
    }, SOCKET_REFETCH_MS)
  }, [shouldFetch])

  const pushLiveEvent = useCallback((event) => {
    setLiveEvents((prev) => {
      const next = [event, ...prev].slice(0, 40)
      liveEventsRef.current = next
      return next
    })
  }, [])

  const fetchDashboard = useCallback(async () => {
    if (!shouldFetch) return
    setLoad('dashboard', true)
    const signal = signalFor('dashboard')
    try {
      const [analyticsRes, communityRes, threatRes, copilotRes, logsRes] = await Promise.all([
        cachedFetch(`dash:analytics:${subreddit}:${range}`, CACHE_TTL, () =>
          analyticsApi.getDashboard(subreddit, range, { signal }),
        ),
        cachedFetch(`dash:community:${subreddit}:${range}`, CACHE_TTL, () =>
          communityApi.getInsights(subreddit, range, { signal }),
        ),
        cachedFetch(`dash:threat:${subreddit}`, CACHE_TTL, () =>
          threatApi.getOverview(subreddit, '24h', { signal }),
        ),
        cachedFetch(`dash:copilot:${subreddit}`, CACHE_TTL, () =>
          copilotApi.getInsights(subreddit, '24h', { signal }),
        ),
        moderationApi.getLogs(12, { signal }),
      ])

      setDashboard({
        raw: { analytics: analyticsRes, community: communityRes, threat: threatRes, copilot: copilotRes },
        metrics: buildDashboardMetrics(analyticsRes, communityRes, threatRes, copilotRes),
        feed: mapModerationFeed(logsRes, liveEventsRef.current),
        sentimentTimeline: communityRes?.data?.charts?.sentimentTimeline,
        toxicityHeatmap: analyticsRes?.data?.charts?.workloadHeatmap,
        threatRadar: threatRes?.data?.threatRadarData,
        aiInsights: [
          { id: 1, title: 'Community Health', body: communityRes?.data?.aiSummary, type: 'health' },
          { id: 2, title: 'Threat Posture', body: threatRes?.data?.aiSummary, type: 'threat' },
          { id: 3, title: 'Copilot Brief', body: copilotRes?.data?.aiSummary, type: 'copilot' },
        ],
        toxicComments: (logsRes?.data || []).slice(0, 6).map((l, i) => ({
          id: l._id || i,
          user: l.username || 'u/unknown',
          subreddit: l.subreddit,
          content: (l.commentText || '').slice(0, 120),
          toxicity: Math.round((l.toxicityScore || 0) * 100),
          action: l.recommendedAction,
          time: l.createdAt,
        })),
        engagementData: analyticsRes?.data?.charts?.engagementRatio,
        moderatorStats: analyticsRes?.data?.charts?.moderatorPerformance,
      })
      setErr('dashboard', null)
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') setErr('dashboard', e.message)
    } finally {
      setLoad('dashboard', false)
    }
  }, [subreddit, range, shouldFetch, signalFor])

  const fetchModeration = useCallback(async () => {
    if (!shouldFetch) return
    setLoad('moderation', true)
    const signal = signalFor('moderation')
    try {
      const [logsRes, queueRes, recsRes, summaryRes] = await Promise.all([
        moderationApi.getLogs(20, { signal }),
        copilotApi.getQueue(subreddit, 20, { signal }),
        copilotApi.getRecommendations(subreddit, { signal }),
        analyticsApi.getSummary(subreddit, range, { signal }),
      ])
      setModeration((prev) => ({
        logs: logsRes,
        queue: queueRes?.data?.queue || queueRes?.data?.items || [],
        recommendations: recsRes?.data?.recommendations || recsRes?.data?.aiRecommendations || [],
        metrics: buildModerationMetricsFromAnalytics(summaryRes),
        lastAnalysis: prev?.lastAnalysis ?? null,
      }))
      setErr('moderation', null)
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') setErr('moderation', e.message)
    } finally {
      setLoad('moderation', false)
    }
  }, [subreddit, range, shouldFetch, signalFor])

  const fetchThreat = useCallback(async () => {
    if (!shouldFetch) return
    setLoad('threat', true)
    const signal = signalFor('threat')
    try {
      const [overview, raids, alertsRes, users] = await Promise.all([
        cachedFetch(`threat:overview:${subreddit}`, CACHE_TTL, () =>
          threatApi.getOverview(subreddit, '24h', { signal }),
        ),
        threatApi.getRaids(subreddit, { signal }),
        threatApi.getLiveAlerts(subreddit, 20, { signal }),
        threatApi.getHighRiskUsers(subreddit, 8, { signal }),
      ])
      const feed = mapThreatFeed(alertsRes?.data?.feed || [])
      setThreat({
        overview,
        raids,
        alerts: alertsRes,
        feed,
        suspicious: overview?.data?.suspiciousActivity || [],
        spamClusters: overview?.data?.spam?.clusters || [],
        spamPropagation: overview?.data?.spam?.propagation || [],
        abusePatterns: overview?.data?.abusePatterns || [],
        abuseTimeline: overview?.data?.charts?.abuseTimeline,
        threatRadar: overview?.data?.threatRadarData,
        threatMap: overview?.data?.threatMapZones,
        stability: overview?.data?.stabilityData,
        highRiskUsers: (users?.data?.users || []).map((u) => ({
          user: u.user || u.username,
          classification: u.classification,
          risk: u.risk ?? u.riskScore,
          communities: u.communities ?? u.communityList?.length,
          pattern: u.pattern,
          lastActivity: u.lastActivity,
          action: u.action,
        })),
        metrics: buildThreatMetrics(overview),
        raidTraffic: raids?.data?.raids?.[0]?.traffic,
        raidHeatmap: raids?.data?.raids?.[0]?.heatmap,
        raidFlowNodes: raids?.data?.raids?.[0]?.flowNodes,
      })
      setErr('threat', null)
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') setErr('threat', e.message)
    } finally {
      setLoad('threat', false)
    }
  }, [subreddit, shouldFetch, signalFor])

  const fetchCommunity = useCallback(async () => {
    if (!shouldFetch) return
    setLoad('community', true)
    const signal = signalFor('community')
    try {
      const [insights, mood] = await Promise.all([
        cachedFetch(`community:${subreddit}:${range}`, CACHE_TTL, () =>
          communityApi.getInsights(subreddit, range, { signal }),
        ),
        communityApi.getMood(subreddit, '24h', { signal }),
      ])
      const d = insights?.data
      const timeline = ensureArray(d?.charts?.sentimentTimeline, defaultMoodTimeline)
      const moodBreakdown = ensureObject(d?.charts?.moodBreakdown, defaultMoodBreakdown)
      const engagementQuality = ensureObject(d?.engagementQuality, defaultEngagementQuality)
      const stabilityInsights = ensureObject(d?.stabilityInsights, defaultStabilityForecast)
      const heatedRaw = ensureArray(d?.features?.heatedDiscussionMonitoring?.recent)

      setCommunity({
        insights,
        mood,
        metrics: buildIntelligenceMetrics(insights),
        moodBreakdown,
        moodTimeline: timeline.map((s) => ({
          hour: s.time ?? s.hour ?? '—',
          positive: Number(s.positive) || 0,
          neutral: Number(s.neutral) || 0,
          toxic: Number(s.toxic) || 0,
        })),
        sentimentHourly: timeline,
        heatedDiscussions: heatedRaw.length
          ? heatedRaw.map((h, i) => ({
              id: h.id ?? i,
              thread: h.thread || 'Moderation flagged thread',
              community: h.subreddit || subreddit,
              controversy: Math.round((h.toxicityScore || 0) * 100),
              escalation: h.escalation ?? 80,
              comments: h.comments ?? 100,
              score: Math.round((h.toxicityScore || 0) * 100),
            }))
          : null,
        engagementQuality,
        moodFeed: mapMoodFeed(d).length ? mapMoodFeed(d) : buildMoodFeedFromMood(mood?.data),
        stabilityInsights,
        topInsights: defaultTopInsights,
        sentimentHeatmap: ensureArray(d?.charts?.activityHeatmap),
      })
      setErr('community', null)
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') {
        setErr('community', e.message)
        setCommunity({
          metrics: buildIntelligenceMetrics(null),
          moodBreakdown: defaultMoodBreakdown,
          moodTimeline: defaultMoodTimeline,
          engagementQuality: defaultEngagementQuality,
          stabilityInsights: defaultStabilityForecast,
          topInsights: defaultTopInsights,
        })
      }
    } finally {
      setLoad('community', false)
    }
  }, [subreddit, range, shouldFetch, signalFor])

  const fetchAnalytics = useCallback(async () => {
    if (!shouldFetch) return
    setLoad('analytics', true)
    const signal = signalFor('analytics')
    try {
      const dash = await cachedFetch(`analytics:dash:${subreddit}:${range}`, CACHE_TTL, () =>
        analyticsApi.getDashboard(subreddit, range, { signal }),
      )

      const charts = dash?.data?.charts || {}
      setAnalytics({
        dashboard: dash,
        metrics: buildAnalyticsMetrics(dash),
        dailyModeration: ensureArray(charts.dailyModeration, defaultDailyModeration),
        decisionBreakdown: ensureArray(charts.decisionBreakdown, defaultDecisionBreakdown),
        toxicityTrend: ensureArray(charts.toxicityTrend),
        communityGrowth: ensureArray(charts.communityGrowth),
        engagementRatio: ensureArray(charts.engagementRatio),
        moderatorPerformance: ensureArray(charts.moderatorPerformance),
        workloadHeatmap: ensureArray(charts.workloadHeatmap),
        comparativeInsights: dash?.data?.comparativeInsights,
        peakActivity: ensureArray(charts.peakActivity, defaultPeakActivity),
        realTime: dash?.data?.realTime,
      })
      setErr('analytics', null)

      try {
        const [trends, heatmaps, performance, moderators, growth, activity, aiInsights] =
          await Promise.all([
            analyticsApi.getTrends(subreddit, range, { signal }),
            analyticsApi.getHeatmaps(subreddit, range, { signal }),
            analyticsApi.getPerformance(subreddit, range, { signal }),
            analyticsApi.getModerators(subreddit, range, { signal }),
            analyticsApi.getCommunityGrowth(subreddit, { signal }),
            analyticsApi.getActivity(subreddit, '24h', { signal }),
            analyticsApi.getAIInsights(subreddit, range, { signal }),
          ])

        setAnalytics((prev) =>
          prev
            ? {
                ...prev,
                trends: trends?.data,
                heatmaps: heatmaps?.data,
                performance: performance?.data,
                moderators: moderators?.data,
                growth: growth?.data,
                activity: activity?.data,
                aiInsights: aiInsights?.data,
                toxicityByCommunity: growth?.data?.toxicityByCommunity,
                aiPerformance: performance?.data?.aiPerformance,
                modelConfidence: performance?.data?.modelConfidence,
                participationFunnel: growth?.data?.participationFunnel,
                systemPerformance: activity?.data?.systemPerformance,
                loadDistribution: performance?.data?.loadDistribution,
                comparativeRadar: performance?.data?.comparativeRadar,
              }
            : prev,
        )
      } catch (secondaryErr) {
        if (secondaryErr.code !== 'ERR_CANCELED') {
          console.warn('[ModPulse] Analytics secondary load:', secondaryErr.message)
        }
      }
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') {
        setErr('analytics', e.message)
        setAnalytics({
          metrics: buildAnalyticsMetrics(null),
          dailyModeration: defaultDailyModeration,
          decisionBreakdown: defaultDecisionBreakdown,
          peakActivity: defaultPeakActivity,
        })
      }
    } finally {
      setLoad('analytics', false)
    }
  }, [subreddit, range, shouldFetch, signalFor])

  const fetchCopilot = useCallback(async () => {
    if (!shouldFetch) return
    setLoad('copilot', true)
    const signal = signalFor('copilot')
    try {
      const [queue, recommendations, workload, insights, reports] = await Promise.all([
        copilotApi.getQueue(subreddit, 30, { signal }),
        copilotApi.getRecommendations(subreddit, { signal }),
        copilotApi.getWorkload({ signal }),
        copilotApi.getInsights(subreddit, '24h', { signal }),
        copilotApi.getReports(subreddit, '24h', { signal }),
      ])
      setCopilot({ queue, recommendations, workload, insights, reports })
      setErr('copilot', null)
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') setErr('copilot', e.message)
    } finally {
      setLoad('copilot', false)
    }
  }, [subreddit, shouldFetch, signalFor])

  const fetchAlerts = useCallback(async () => {
    if (!shouldFetch) return
    setLoad('alerts', true)
    const signal = signalFor('alerts')
    try {
      const [threatAlerts, overview, raids, users] = await Promise.all([
        threatApi.getLiveAlerts(subreddit, 20, { signal }),
        cachedFetch(`alerts:overview:${subreddit}`, CACHE_TTL, () =>
          threatApi.getOverview(subreddit, '24h', { signal }),
        ),
        threatApi.getRaids(subreddit, { signal }),
        threatApi.getHighRiskUsers(subreddit, 5, { signal }),
      ])
      setAlerts({
        feed: mapAlertFeed(threatAlerts?.data?.feed || []),
        metrics: buildAlertMetrics(threatAlerts, overview),
        raidTimeline: raids?.data?.raids?.[0]?.traffic,
        highRiskUsers: (users?.data?.users || []).map((u) => ({
          user: u.user || u.username,
          classification: u.classification,
          risk: u.risk ?? u.riskScore,
          anomaly: u.pattern,
          action: u.action,
          severity: (u.risk ?? u.riskScore) >= 90 ? 'critical' : 'high',
        })),
        overview,
      })
      setErr('alerts', null)
    } catch (e) {
      if (e.code !== 'ERR_CANCELED') setErr('alerts', e.message)
    } finally {
      setLoad('alerts', false)
    }
  }, [subreddit, shouldFetch, signalFor])

  const scheduleDashboardRefresh = useCallback(() => {
    if (refreshDebounceRef.current) clearTimeout(refreshDebounceRef.current)
    refreshDebounceRef.current = setTimeout(() => {
      if (pathname === '/dashboard') fetchDashboard()
    }, 5000)
  }, [pathname, fetchDashboard])

  const analyzeComment = useCallback(
    async (commentText, extra = {}) => {
      const res = await moderationApi.analyze({ commentText, ...extra })
      addToast({
        type: res?.data?.recommendedAction === 'Safe' ? 'success' : 'warning',
        title: `Analysis: ${res?.data?.recommendedAction}`,
        message: `Risk ${res?.data?.riskScore}`,
      })
      setModeration((prev) => ({ ...prev, lastAnalysis: res?.data }))
      return res
    },
    [addToast],
  )

  const executeCopilotAction = useCallback(
    async (body) => {
      try {
        const res = await copilotApi.executeAction(body)
        addToast({ type: 'success', title: `Action: ${body.actionType}`, message: res?.message || 'Recorded' })
        setCopilot((prev) => {
          if (!prev?.queue?.data?.queue) return prev
          const queue = prev.queue.data.queue.filter((q) => q.queueId !== body.queueId)
          return { ...prev, queue: { ...prev.queue, data: { ...prev.queue.data, queue } } }
        })
        setModeration((prev) => {
          if (!prev?.queue) return prev
          return { ...prev, queue: prev.queue.filter((q) => (q.queueId || q.id) !== body.queueId) }
        })
        fetchCopilot()
        fetchModeration()
        return res
      } catch (e) {
        addToast({ type: 'error', title: 'Action failed', message: getApiErrorMessage(e) })
        throw e
      }
    },
    [addToast, fetchCopilot, fetchModeration],
  )

  const runQueueAction = useCallback(
    async (queueId, actionId, notes) => {
      setActionLoading(queueId)
      try {
        return await executeCopilotAction({
          queueId,
          actionType: mapActionIdToType(actionId),
          ...moderatorMeta,
          notes,
        })
      } finally {
        setActionLoading(null)
      }
    },
    [executeCopilotAction, moderatorMeta],
  )

  const patchLogAction = useCallback(
    async (logId, actionId, notes = '') => {
      setActionLoading(logId)
      try {
        const res = await moderationApi.patchLog(logId, {
          finalDecision: mapActionIdToType(actionId),
          notes,
          ...moderatorMeta,
        })
        addToast({ type: 'success', title: mapActionIdToType(actionId), message: 'Decision saved' })
        fetchDashboard()
        fetchModeration()
        return res
      } catch (e) {
        addToast({ type: 'error', title: 'Action failed', message: getApiErrorMessage(e) })
        throw e
      } finally {
        setActionLoading(null)
      }
    },
    [moderatorMeta, addToast, fetchDashboard, fetchModeration],
  )

  const updateAlertAction = useCallback(
    async (alertId, action, extra = {}) => {
      try {
        const res = await threatApi.updateAlert(alertId, {
          action,
          ...moderatorMeta,
          ...extra,
        })
        addToast({ type: 'success', title: 'Alert updated', message: res?.message })
        setAlerts((prev) => {
          if (!prev?.feed) return prev
          const feed = prev.feed.map((a) => {
            if ((a.alertId || a.id) !== alertId) return a
            const status = action === 'resolve' || action === 'suppress' ? 'resolved' : action
            return { ...a, status, read: action === 'resolve' }
          })
          return { ...prev, feed }
        })
        return res
      } catch (e) {
        addToast({ type: 'error', title: 'Alert update failed', message: e.message })
        throw e
      }
    },
    [addToast, moderatorMeta],
  )

  const resolveRaidAction = useCallback(
    async (raidId) => {
      try {
        const res = await threatApi.resolveRaid(raidId, { ...moderatorMeta })
        addToast({ type: 'success', title: 'Raid resolved', message: res?.message })
        fetchThreat()
        return res
      } catch (e) {
        addToast({ type: 'error', title: 'Failed to resolve raid', message: e.message })
        throw e
      }
    },
    [addToast, fetchThreat, moderatorMeta],
  )

  const investigateUserAction = useCallback(
    async (username, subreddit) => {
      try {
        const res = await threatApi.investigateUser({ username, subreddit, ...moderatorMeta })
        addToast({ type: 'success', title: 'Investigation opened', message: `Tracking ${username}` })
        fetchThreat()
        return res
      } catch (e) {
        addToast({ type: 'error', title: 'Investigation failed', message: e.message })
        throw e
      }
    },
    [addToast, fetchThreat, moderatorMeta],
  )

  const triggerLockdownAction = useCallback(
    async (subreddit) => {
      try {
        const res = await threatApi.lockdown({ subreddit, simulation: true, ...moderatorMeta })
        addToast({ type: 'warning', title: 'Lockdown simulation', message: res?.message, duration: 6000 })
        fetchThreat()
        fetchAlerts()
        return res
      } catch (e) {
        addToast({ type: 'error', title: 'Lockdown failed', message: e.message })
        throw e
      }
    },
    [addToast, fetchThreat, fetchAlerts, moderatorMeta],
  )

  const refreshAnalyticsAction = useCallback(async () => {
    try {
      await analyticsApi.refresh(subreddit, range)
      addToast({ type: 'success', title: 'Analytics refreshed', message: 'Live data updated' })
      fetchAnalytics()
    } catch (e) {
      addToast({ type: 'error', title: 'Refresh failed', message: e.message })
    }
  }, [subreddit, range, addToast, fetchAnalytics])

  const exportAnalyticsAction = useCallback(async () => {
    try {
      const res = await analyticsApi.exportReport(subreddit, range, 'csv')
      const payload = res?.data || res
      if (payload?.content) {
        const blob = new Blob([payload.content], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = payload.filename || 'analytics.csv'
        a.click()
        URL.revokeObjectURL(url)
      }
      addToast({ type: 'success', title: 'Export ready', message: 'CSV downloaded' })
    } catch (e) {
      addToast({ type: 'error', title: 'Export failed', message: e.message })
    }
  }, [subreddit, range, addToast])

  const refreshCommunityAction = useCallback(async () => {
    try {
      await communityApi.refresh({ subreddit, range })
      addToast({ type: 'success', title: 'Sentiment refreshed', message: 'Community data recalculated' })
      fetchCommunity()
    } catch (e) {
      addToast({ type: 'error', title: 'Refresh failed', message: e.message })
    }
  }, [subreddit, range, addToast, fetchCommunity])

  const routeFetchers = useMemo(
    () => ({
      '/dashboard': fetchDashboard,
      '/ai-moderation': fetchModeration,
      '/threat-detection': fetchThreat,
      '/community-intelligence': fetchCommunity,
      '/analytics': fetchAnalytics,
      '/alerts': fetchAlerts,
      '/copilot': fetchCopilot,
      '/reports': fetchCopilot,
      '/reddit-sandbox': () => Promise.resolve(),
    }),
    [
      fetchDashboard,
      fetchModeration,
      fetchThreat,
      fetchCommunity,
      fetchAnalytics,
      fetchAlerts,
      fetchCopilot,
    ],
  )

  useEffect(() => {
    if (!shouldFetch) {
      setSocketConnected(false)
      return undefined
    }

    const token = getAccessToken()
    const socket = connectSocket(token)
    if (!socket) return undefined

    subscribeAllChannels(subreddit)

    const onConnect = () => {
      setSocketConnected(true)
      subscribeAllChannels(subreddit)
    }
    const onDisconnect = () => setSocketConnected(false)

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    if (socket.connected) setSocketConnected(true)

    const unsubs = [
      subscribeSocket('threat:alert', (payload) => {
        pushLiveEvent({ ...payload, source: 'threat' })
        const mapped = mapAlertFeed([payload])[0]
        setAlerts((prev) =>
          prev ? { ...prev, feed: [mapped, ...(prev.feed || [])].slice(0, 20) } : prev,
        )
        setThreat((prev) =>
          prev
            ? { ...prev, feed: [mapThreatFeed([payload])[0], ...(prev.feed || [])].slice(0, 15) }
            : prev,
        )
      }),
      subscribeSocket('threat:emergency', (payload) => {
        playCriticalSound()
        addToast({
          type: 'error',
          title: 'EMERGENCY',
          message: payload.message || payload.title,
          duration: 6000,
        })
      }),
      subscribeSocket('moderation:alert', (payload) => {
        pushLiveEvent({ ...payload, source: 'moderation' })
      }),
      subscribeSocket('copilot:action', () => {
        if (pathname === '/copilot') scheduleSocketRefetch(fetchCopilot)
        if (pathname === '/ai-moderation') scheduleSocketRefetch(fetchModeration)
      }),
      subscribeSocket('copilot:queue', () => {
        if (pathname === '/copilot') scheduleSocketRefetch(fetchCopilot)
        if (pathname === '/ai-moderation') scheduleSocketRefetch(fetchModeration)
      }),
      subscribeSocket('alert:updated', (payload) => {
        setAlerts((prev) => {
          if (!prev?.feed) return prev
          const feed = prev.feed.map((a) =>
            (a.alertId || a.id) === payload.alertId
              ? { ...a, status: payload.status, severity: payload.severity, risk: payload.risk }
              : a,
          )
          return { ...prev, feed }
        })
      }),
      subscribeSocket('analytics:live-metrics', (payload) => {
        setAnalytics((prev) =>
          prev ? { ...prev, realTime: { ...prev.realTime, ...payload } } : prev,
        )
      }),
      subscribeSocket('analytics:dashboard-refresh', () => {
        scheduleDashboardRefresh()
      }),
      subscribeSocket('raid:threat-level', (payload) => {
        if (payload.threatLevel >= 85) {
          playCriticalSound()
          addToast({
            type: 'error',
            title: 'Raid escalation',
            message: `Threat level ${payload.threatLevel}%`,
            duration: 5000,
          })
        }
        if (pathname === '/threat-detection') scheduleSocketRefetch(fetchThreat)
      }),
      subscribeSocket('raid:ended', () => {
        if (pathname === '/threat-detection') scheduleSocketRefetch(fetchThreat)
      }),
      subscribeSocket('lockdown:updated', (payload) => {
        if (payload.active) {
          playCriticalSound()
          addToast({
            type: 'error',
            title: 'LOCKDOWN',
            message: payload.message || 'Emergency controls active',
            duration: 8000,
          })
        }
      }),
      subscribeSocket('appeal:created', () => {
        if (pathname === '/ai-moderation') scheduleSocketRefetch(fetchModeration)
      }),
      subscribeSocket('user:reputation-updated', (payload) => {
        if (payload.isHighRisk) {
          addToast({
            type: 'warning',
            title: 'High-risk user',
            message: `${payload.username} ban risk ${payload.banRisk}%`,
          })
        }
      }),
    ]

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      unsubs.forEach((u) => u())
      if (socketRefetchRef.current) clearTimeout(socketRefetchRef.current)
    }
  }, [
    shouldFetch,
    subreddit,
    pathname,
    addToast,
    pushLiveEvent,
    fetchCopilot,
    fetchModeration,
    scheduleDashboardRefresh,
    scheduleSocketRefetch,
  ])

  useEffect(() => {
    if (!shouldFetch) return undefined

    const fn = routeFetchers[pathname] || fetchDashboard
    fn()
    const interval = setInterval(fn, POLL_MS)
    return () => {
      clearInterval(interval)
      Object.values(abortControllers.current).forEach((c) => c?.abort())
    }
  }, [shouldFetch, pathname, subreddit, range, routeFetchers, fetchDashboard])

  const value = useMemo(
    () => ({
      subreddit,
      range,
      setRange,
      actionLoading,
      moderatorMeta,
      loading,
      errors,
      socketConnected,
      liveEvents,
      dashboard,
      moderation,
      threat,
      community,
      analytics,
      copilot,
      alerts,
      refetch: {
        dashboard: fetchDashboard,
        moderation: fetchModeration,
        threat: fetchThreat,
        community: fetchCommunity,
        analytics: fetchAnalytics,
        copilot: fetchCopilot,
        alerts: fetchAlerts,
      },
      analyzeComment,
      executeCopilotAction,
      runQueueAction,
      patchLogAction,
      updateAlertAction,
      resolveRaidAction,
      investigateUserAction,
      triggerLockdownAction,
      refreshAnalyticsAction,
      exportAnalyticsAction,
      refreshCommunityAction,
    }),
    [
      subreddit,
      range,
      actionLoading,
      moderatorMeta,
      loading,
      errors,
      socketConnected,
      liveEvents,
      dashboard,
      moderation,
      threat,
      community,
      analytics,
      copilot,
      alerts,
      fetchDashboard,
      fetchModeration,
      fetchThreat,
      fetchCommunity,
      fetchAnalytics,
      fetchCopilot,
      fetchAlerts,
      analyzeComment,
      executeCopilotAction,
      runQueueAction,
      patchLogAction,
      updateAlertAction,
      resolveRaidAction,
      investigateUserAction,
      triggerLockdownAction,
      refreshAnalyticsAction,
      exportAnalyticsAction,
      refreshCommunityAction,
    ],
  )

  return <ModPulseContext.Provider value={value}>{children}</ModPulseContext.Provider>
}

function buildMoodFeedFromMood(mood) {
  if (!mood) return []
  return [
    {
      id: 0,
      type: 'trend',
      title: `Community mood: ${mood.mood}`,
      community: mood.subreddit,
      mood: mood.mood?.toLowerCase(),
      sentiment: mood.indicators?.sentimentScore ?? 50,
      stability: 75,
      impact: 'medium',
      time: Date.now(),
      explanation: mood.description,
    },
  ]
}

export function useModPulse() {
  const ctx = useContext(ModPulseContext)
  if (!ctx) throw new Error('useModPulse must be used within ModPulseProvider')
  return ctx
}
