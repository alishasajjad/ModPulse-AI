const generateAIInsights = async ({
  metrics,
  trends,
  heatmaps,
  activity,
  subreddit,
  range,
}) => {
  const insights = []

  if (trends?.toxicitySpike?.detected) {
    insights.push({
      category: 'toxicity',
      title: 'Toxicity Surge Detected',
      summary: trends.toxicitySpike.message,
      severity: 'high',
      highlights: [`Peak value: ${trends.toxicitySpike.peakValue}%`, `${trends.toxicitySpike.ratio}x baseline`],
    })
  }

  insights.push({
    category: 'moderation',
    title: 'Moderation Volume Summary',
    summary: `Platform processed ${metrics.totalModerationActions} moderation actions with ${metrics.aiAccuracy}% AI accuracy. Spam prevention at ${metrics.spamPreventionRate}%.`,
    severity: 'info',
    highlights: [`${metrics.logsAnalyzed} logs analyzed`, `${metrics.activeThreats} active threats`],
  })

  if (activity?.velocitySpike?.isSpike) {
    insights.push({
      category: 'threat',
      title: 'Activity Velocity Spike',
      summary: 'Real-time activity exceeded normal velocity thresholds — correlate with threat detection feeds.',
      severity: 'medium',
      highlights: ['Review raid monitoring', 'Enable auto-slow mode on hot threads'],
    })
  }

  insights.push({
    category: 'engagement',
    title: 'Engagement Quality',
    summary: `Engagement quality index at ${metrics.engagementQualityIndex}/100. Healthy participation ${metrics.engagementQualityIndex >= 70 ? 'stable' : 'needs attention'}.`,
    severity: metrics.engagementQualityIndex >= 70 ? 'low' : 'medium',
    highlights: [`Toxicity reduction: ${metrics.toxicityReductionRate}%`],
  })

  insights.push({
    category: 'workload',
    title: 'Moderator Workload Patterns',
    summary: `Moderator efficiency at ${metrics.moderatorEfficiencyScore}%. Peak activity during ${activity?.peakActivity?.[4]?.hour || '12p'}–${activity?.peakActivity?.[6]?.hour || '6p'} window.`,
    severity: 'info',
    highlights: ['Consider shift alignment for peak hours'],
  })

  const aiSummary = insights.map((i) => i.summary).join(' ')

  return {
    subreddit,
    range,
    aiSummary,
    insights,
    insightCards: insights.map((ins, i) => ({
      id: i + 1,
      ...ins,
      body: ins.summary,
    })),
    charts: {
      insightCategories: insights.map((i) => ({
        category: i.category,
        count: 1,
        severity: i.severity,
      })),
    },
  }
}

module.exports = { generateAIInsights }
