const CopilotRecommendation = require('../models/CopilotRecommendation')
const { prioritizeQueueItems } = require('../utils/moderationPrioritization')

const formatRecommendation = (r) => ({
  id: r.recommendationId || r._id,
  type: r.type,
  title: r.title,
  body: r.body,
  action: r.action,
  risk: r.risk,
  subreddit: r.subreddit,
  priorityScore: r.priorityScore,
  confidence: r.confidence,
  status: r.status,
  autoEligible: r.autoEligible,
  createdAt: r.createdAt,
})

const getActiveRecommendations = async ({ subreddit = 'all', limit = 20 } = {}) => {
  const query = { status: 'active' }
  if (subreddit && subreddit !== 'all') {
    query.$or = [{ subreddit }, { subreddit: { $exists: false } }]
  }

  const recs = await CopilotRecommendation.find(query)
    .sort({ priorityScore: -1 })
    .limit(limit)
    .lean()

  return recs.map(formatRecommendation)
}

const generateDynamicRecommendations = ({ queue, threatData, communityMood }) => {
  const recs = []
  const criticalItems = queue.filter((q) => q.risk === 'critical')

  if (criticalItems.length) {
    const item = criticalItems[0]
    recs.push({
      type: 'escalation',
      title: `Escalate ${item.community} incident`,
      body: `${item.user} shows elevated toxicity velocity. ${Math.min(95, item.priorityScore)}% probability of thread brigading within 2 hours.`,
      action: 'Escalate to senior mod',
      risk: 'critical',
      subreddit: item.community,
      priorityScore: 95,
      confidence: 0.92,
    })
  }

  const spamItems = queue.filter((q) => (q.spamScore || 0) >= 0.8)
  if (spamItems.length >= 2) {
    recs.push({
      type: 'automation',
      title: 'Enable auto-remove for spam campaigns',
      body: `Detected ${spamItems.length} high-confidence spam items. Matches coordinated campaign patterns.`,
      action: 'Enable auto-remove',
      risk: 'high',
      priorityScore: 88,
      confidence: 0.96,
      autoEligible: true,
    })
  }

  if (communityMood === 'Heated' || communityMood === 'Toxic') {
    recs.push({
      type: 'warning',
      title: 'Community safety alert',
      body: `Community mood is ${communityMood}. Recommend thread lock before escalation spreads.`,
      action: 'Lock thread',
      risk: 'high',
      priorityScore: 82,
      confidence: 0.85,
    })
  }

  if (threatData?.activeRaids > 0) {
    recs.push({
      type: 'intervention',
      title: 'Raid defense active',
      body: `${threatData.activeRaids} raid(s) detected. Enable slow mode and alert all moderators.`,
      action: 'Enable Slow Mode',
      risk: 'critical',
      priorityScore: 98,
      confidence: 0.94,
      autoEligible: true,
    })
  }

  const pendingCount = queue.filter((q) => q.status === 'pending').length
  if (pendingCount > 30) {
    recs.push({
      type: 'workload',
      title: 'Batch process low-risk queue',
      body: `${pendingCount} items pending. Auto-handle ${Math.floor(pendingCount * 0.4)} low-risk spam items to reduce backlog.`,
      action: 'Batch process',
      risk: 'medium',
      priorityScore: 70,
      confidence: 0.8,
    })
  }

  return recs
}

module.exports = {
  getActiveRecommendations,
  generateDynamicRecommendations,
  formatRecommendation,
}
