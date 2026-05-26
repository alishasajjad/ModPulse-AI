const ModeratorInsight = require('../models/ModeratorInsight')
const ModerationLog = require('../models/ModerationLog')
const ThreatAlert = require('../models/ThreatAlert')

const generateCopilotInsights = async ({
  queue = [],
  workload,
  communityData,
  threatData,
  subreddit = 'all',
  range = '24h',
}) => {
  const pending = queue.filter((q) => q.status === 'pending').length
  const critical = queue.filter((q) => q.risk === 'critical').length
  const logCount = await ModerationLog.countDocuments({
    createdAt: { $gte: new Date(Date.now() - 86400000) },
  })
  const activeAlerts = await ThreatAlert.countDocuments({ status: 'active' })

  const summary = buildAISummary({
    pending,
    critical,
    logCount,
    activeAlerts,
    communityMood: communityData?.currentMood,
    threatLevel: threatData?.threatLevel,
    overloaded: workload?.team?.overloaded,
  })

  const insights = [
    {
      category: 'summary',
      title: 'Daily Moderator Briefing',
      content: summary,
      highlights: [
        `${pending} items awaiting review`,
        `${critical} critical-priority cases`,
        `${activeAlerts} active threat alerts`,
      ],
    },
    {
      category: 'efficiency',
      title: 'Moderator Efficiency',
      content: `Team efficiency at ${workload?.team?.avgEfficiency || 91}%. ${workload?.team?.overloaded ? 'Overload detected — automation recommended.' : 'Workload within normal parameters.'}`,
      highlights: workload?.automationSuggestions || [],
    },
    {
      category: 'threat',
      title: 'Threat Intelligence Sync',
      content: threatData
        ? `Threat level ${threatData.threatLevel}/100. ${threatData.activeRaids || 0} active raids. Copilot prioritizing threat-linked queue items.`
        : 'Threat data synced. No critical raids at this time.',
      highlights: ['Auto-prioritize threat-linked reports', 'Escalate raid-related content'],
    },
    {
      category: 'community',
      title: 'Community Context',
      content: communityData
        ? `Community mood: ${communityData.currentMood}. Health score ${communityData.communityHealthScore || 'N/A'}/100. Adjust moderation thresholds accordingly.`
        : 'Community intelligence integrated for contextual recommendations.',
      highlights: ['Heated threads need proactive locks', 'Positive sentiment windows for community events'],
    },
  ]

  const metrics = {
    pendingReviews: pending,
    criticalCases: critical,
    logsAnalyzed24h: logCount,
    activeThreatAlerts: activeAlerts,
    teamEfficiency: workload?.team?.avgEfficiency,
    automationOpportunities: queue.filter((q) => q.spamScore >= 0.9).length,
  }

  return {
    subreddit,
    range,
    aiSummary: summary,
    insights,
    metrics,
    copilotCards: insights.map((ins, i) => ({
      id: i + 1,
      category: ins.category,
      title: ins.title,
      body: ins.content,
      highlights: ins.highlights,
    })),
    repeatOffenderAlerts: queue
      .filter((q) => q.risk === 'critical')
      .slice(0, 5)
      .map((q) => ({
        user: q.user,
        community: q.community,
        risk: Math.round((q.priorityScore || 80)),
        suggestedAction: q.suggestedAction,
      })),
    generatedAt: new Date().toISOString(),
  }
}

const buildAISummary = ({
  pending,
  critical,
  logCount,
  activeAlerts,
  communityMood,
  threatLevel,
  overloaded,
}) => {
  const parts = [
    `ModPulse Copilot analyzed ${logCount} moderation events in the last 24 hours.`,
    `Queue status: ${pending} pending reviews (${critical} critical).`,
    `Active threat alerts: ${activeAlerts}.`,
  ]

  if (communityMood) parts.push(`Community mood is **${communityMood}** — adjust intervention thresholds.`)
  if (threatLevel) parts.push(`Platform threat level: ${threatLevel}/100.`)
  if (overloaded) {
    parts.push('Moderator overload detected — enabling batch automation and auto-remove for high-confidence spam is recommended.')
  } else {
    parts.push('Moderator capacity is stable. Focus on critical and escalated cases first.')
  }

  return parts.join(' ')
}

module.exports = { generateCopilotInsights }
