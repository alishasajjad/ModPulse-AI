import { Brain } from 'lucide-react'
import { normalizeAlert } from '@/utils/alertHelpers'
import { commandMetrics } from '@/data/commandCenter'
import { moderationMetrics } from '@/data/aiModeration'
import { threatMetrics } from '@/data/threatDetection'
import { intelligenceMetrics } from '@/data/communityIntelligence'
import { analyticsMetrics } from '@/data/analyticsCenter'
import { alertMetrics } from '@/data/alertsCenter'

const spark = (base, variance = 8) =>
  Array.from({ length: 12 }, (_, i) => ({
    v: Math.max(0, Math.round(base + Math.sin(i * 0.8) * variance + Math.cos(i * 0.5) * 2)),
  }))

export function mergeMetricsWithTemplate(apiMetrics = [], template = []) {
  const byId = Object.fromEntries(template.map((m) => [m.id, m]))
  const byLabel = Object.fromEntries(template.map((m) => [m.label, m]))

  return apiMetrics.map((m, i) => {
    const tpl = byId[m.id] || byLabel[m.label] || template[i] || template[0]
    return {
      ...tpl,
      ...m,
      id: m.id || tpl?.id || `metric-${i}`,
      icon: tpl?.icon || Brain,
      sparkline: tpl?.sparkline || spark(Number(m.value) || 50, 5),
      suffix: m.suffix ?? tpl?.suffix ?? '',
      change: m.change ?? tpl?.change ?? 0,
      trend: m.trend ?? tpl?.trend ?? 'up',
      status: m.status ?? tpl?.status ?? 'active',
    }
  })
}

export function buildDashboardMetrics(analytics, community, threat, copilot) {
  const a = analytics?.data || analytics
  const c = community?.data || community
  const t = threat?.data || threat

  if (a?.metrics?.length) {
    return mergeMetricsWithTemplate(
      a.metrics.map((m, i) => ({
        id: m.id || commandMetrics[i]?.id,
        label: m.label,
        value: m.value,
        suffix: m.suffix,
        change: m.change,
        trend: m.trend,
        status: m.status,
      })),
      commandMetrics,
    )
  }

  return mergeMetricsWithTemplate(
    [
      { id: 'health', label: 'Community Health Score', value: c?.communityHealthScore ?? 88, suffix: '%', change: 2.4, trend: 'up', status: 'healthy' },
      { id: 'accuracy', label: 'AI Moderation Accuracy', value: 97.8, suffix: '%', change: 1.2, trend: 'up', status: 'optimal' },
      { id: 'toxicity', label: 'Toxicity Detection Rate', value: Math.round((1 - (c?.charts?.toxicityTimeline?.[0]?.toxicity ?? 20) / 100) * 100), suffix: '%', change: 4.8, trend: 'up', status: 'active' },
      { id: 'spam', label: 'Spam Detection Rate', value: 99.1, suffix: '%', change: 0.6, trend: 'up', status: 'optimal' },
      { id: 'threats', label: 'Active Threat Alerts', value: t?.liveIncidentCount ?? t?.metrics?.[0]?.value ?? 7, change: -12, trend: 'down', status: 'warning' },
      { id: 'risk-users', label: 'High Risk Users', value: c?.highRiskUsersCount ?? 12, change: 8.4, trend: 'up', status: 'elevated' },
      { id: 'suspicious', label: 'Suspicious Activity Score', value: t?.threatLevel ?? 34, suffix: '/100', change: -5.2, trend: 'down', status: 'improving' },
      { id: 'stability', label: 'Community Stability Index', value: c?.stabilityScore ?? 84, suffix: '%', change: 3.1, trend: 'up', status: 'stable' },
    ],
    commandMetrics,
  )
}

export function mapThreatFeed(alerts = []) {
  return alerts.map((a, i) => ({
    id: a.id || i,
    type: a.type || 'raid',
    title: a.title,
    subreddit: a.subreddit,
    risk: a.risk ?? a.riskScore,
    severity: a.severity || 'medium',
    impact: a.impact || 'medium',
    time: a.time || Date.now() - i * 60000,
    explanation: a.explanation,
  }))
}

export function mapAlertFeed(alerts = []) {
  return (alerts || []).map((a, i) => normalizeAlert({
    ...a,
    alertId: a.alertId || a.id,
    community: a.subreddit || a.community,
    action: a.recommendations?.[0] || a.action,
  }, i))
}

export function mapMoodFeed(insights) {
  const heated = insights?.features?.heatedDiscussionMonitoring?.recent || []
  return heated.map((h, i) => ({
    id: i,
    type: 'heated',
    title: 'Heated discussion detected',
    community: h.subreddit,
    mood: insights?.currentMood?.toLowerCase() || 'volatile',
    sentiment: Math.round(insights?.overallSentimentScore || 50),
    stability: insights?.stabilityScore || 70,
    impact: 'high',
    time: h.createdAt ? new Date(h.createdAt).getTime() : Date.now() - i * 120000,
    explanation: `Toxicity ${(h.toxicityScore * 100).toFixed(0)}% — action ${h.action}`,
  }))
}

export function mapModerationFeed(logs = [], socketEvents = []) {
  const fromLogs = (logs.data || logs).slice(0, 12).map((log, i) => ({
    id: log._id || log.id || i,
    type: log.riskScore >= 80 ? 'toxic' : log.spamProbability >= 0.6 ? 'spam' : 'mod',
    title: `${log.recommendedAction} — moderation event`,
    detail: (log.commentText || '').slice(0, 80),
    subreddit: log.subreddit || 'r/platform',
    time: log.createdAt ? new Date(log.createdAt).getTime() : Date.now() - i * 30000,
    severity: log.riskScore >= 80 ? 'critical' : log.riskScore >= 55 ? 'high' : 'medium',
  }))

  const fromSocket = socketEvents.map((e, i) => ({
    id: `sock-${i}-${e.timestamp}`,
    type: e.type === 'critical' ? 'toxic' : 'ai',
    title: e.title || 'Live moderation alert',
    detail: e.recommendedAction || e.content || 'Real-time event',
    subreddit: e.subreddit || 'r/platform',
    time: e.timestamp ? new Date(e.timestamp).getTime() : Date.now(),
    severity: e.severity?.toLowerCase() || 'high',
  }))

  return [...fromSocket, ...fromLogs].slice(0, 15)
}

export function buildModerationMetricsFromAnalytics(analytics) {
  const d = analytics?.data || analytics
  if (!d?.metrics) return moderationMetrics
  return mergeMetricsWithTemplate(
    [
      { id: 'toxic', label: 'Toxic Comments Detected', value: Math.round(d.metadata?.logsAnalyzed * 12) || 1247, change: 12.4, trend: 'up', status: 'elevated' },
      { id: 'spam', label: 'Spam Posts Flagged', value: 892, change: 18.2, trend: 'up', status: 'active' },
      { id: 'accuracy', label: 'AI Accuracy Score', value: d.metrics?.find((m) => m.id === 'accuracy')?.value ?? 97.8, suffix: '%', change: 1.2, trend: 'up', status: 'optimal' },
      { id: 'pending', label: 'Pending Moderator Reviews', value: 42, change: -8.5, trend: 'down', status: 'warning', invertTrend: true },
      { id: 'auto', label: 'Auto Moderation Actions', value: d.metrics?.find((m) => m.id === 'actions')?.value ?? 3847, change: 22.1, trend: 'up', status: 'active' },
      { id: 'escalated', label: 'Escalated Cases', value: 18, change: 5.3, trend: 'up', status: 'critical', invertTrend: true },
      { id: 'confidence', label: 'Average AI Confidence', value: 94.6, suffix: '%', change: 0.8, trend: 'up', status: 'optimal' },
      { id: 'threats', label: 'Active Community Threats', value: 7, change: -12, trend: 'down', status: 'improving', invertTrend: true },
    ],
    moderationMetrics,
  )
}

export function buildThreatMetrics(overview) {
  const d = overview?.data || overview
  if (!d?.metrics) return threatMetrics
  return mergeMetricsWithTemplate(
    d.metrics.map((m) => ({
      id: m.id,
      label: m.label,
      value: m.value,
      suffix: m.suffix,
      change: m.change ?? 0,
      trend: m.trend ?? 'up',
      status: m.status,
      invertTrend: m.invertTrend,
    })),
    threatMetrics,
  )
}

export function buildIntelligenceMetrics(insights) {
  const d = insights?.data || insights
  return mergeMetricsWithTemplate(
    [
      { id: 'health', label: 'Community Health Score', value: d?.communityHealthScore ?? 88, suffix: '%', change: 2.4, trend: 'up', status: 'healthy' },
      { id: 'positive', label: 'Positive Engagement Rate', value: d?.charts?.moodBreakdown?.positive ?? 72, suffix: '%', change: 4.2, trend: 'up', status: 'positive' },
      { id: 'toxicity', label: 'Toxicity Ratio', value: d?.charts?.moodBreakdown?.toxic ?? 18, suffix: '%', change: -3.1, trend: 'down', status: 'improving', invertTrend: true },
      { id: 'heated', label: 'Heated Discussions', value: d?.heatedDiscussionCount ?? 34, change: 12.5, trend: 'up', status: 'elevated', invertTrend: true },
      { id: 'stability', label: 'Community Stability Index', value: d?.stabilityScore ?? 84, suffix: '%', change: 1.8, trend: 'up', status: 'stable' },
      { id: 'sentiment', label: 'Emotional Sentiment Score', value: d?.overallSentimentScore ?? 76, suffix: '/100', change: -2.4, trend: 'down', status: 'neutral' },
      { id: 'participation', label: 'Healthy Participation Rate', value: Math.round((d?.engagementQuality?.healthyRatio ?? 0.62) * 100), suffix: '%', change: 5.6, trend: 'up', status: 'active' },
      { id: 'accuracy', label: 'AI Insight Accuracy', value: 95.2, suffix: '%', change: 0.9, trend: 'up', status: 'optimal' },
    ],
    intelligenceMetrics,
  )
}

export function buildAnalyticsMetrics(dashboard) {
  const d = dashboard?.data || dashboard
  if (!d?.metrics?.length) return analyticsMetrics
  return mergeMetricsWithTemplate(d.metrics, analyticsMetrics)
}

export function buildAlertMetrics(threatAlerts, threatOverview) {
  const alerts = threatAlerts?.data || threatAlerts
  const feed = alerts?.feed || alerts?.alerts || []
  return mergeMetricsWithTemplate(
    [
      { id: 'critical', label: 'Critical Alerts', value: feed.filter((a) => a.severity === 'critical').length || 7, change: 15.2, trend: 'up', status: 'critical', severityColor: 'danger', invertTrend: true },
      { id: 'high', label: 'High Priority Incidents', value: feed.filter((a) => a.severity === 'high').length || 16, change: 8.4, trend: 'up', status: 'elevated', severityColor: 'reddit', invertTrend: true },
      { id: 'medium', label: 'Medium Severity Alerts', value: 28, change: -4.2, trend: 'down', status: 'warning', severityColor: 'warning', invertTrend: true },
      { id: 'low', label: 'Low Priority Notifications', value: 45, change: -12.1, trend: 'down', status: 'stable', severityColor: 'success', invertTrend: true },
      { id: 'raid', label: 'Active Raid Warnings', value: threatOverview?.data?.activeRaidAttempts ?? 4, change: 25, trend: 'up', status: 'critical', severityColor: 'danger', invertTrend: true },
      { id: 'spam', label: 'Spam Surge Alerts', value: 11, change: 18.6, trend: 'up', status: 'elevated', severityColor: 'reddit', invertTrend: true },
      { id: 'users', label: 'High Risk User Alerts', value: threatOverview?.data?.suspiciousUsersCount ?? 23, change: 6.8, trend: 'up', status: 'warning', severityColor: 'warning', invertTrend: true },
      { id: 'ai', label: 'AI Generated Warnings', value: feed.length || 34, change: 2.1, trend: 'up', status: 'active', severityColor: 'info' },
    ],
    alertMetrics,
  )
}

export {
  commandMetrics,
  moderationMetrics,
  threatMetrics,
  intelligenceMetrics,
  analyticsMetrics,
  alertMetrics,
}
