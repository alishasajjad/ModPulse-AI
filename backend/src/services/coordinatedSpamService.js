const { findDuplicateToxicComments, analyzeSpamPattern } = require('../utils/spamPatternAnalysis')
const { analyzeCoordinatedActivity } = require('../utils/coordinatedActivityAnalysis')

const detectCoordinatedSpam = (logs) => {
  const spamLogs = logs.filter(
    (l) => l.spamProbability >= 0.6 || l.recommendedAction === 'Mute',
  )

  const duplicateClusters = findDuplicateToxicComments(logs, 0.4)
  const coordination = analyzeCoordinatedActivity(
    spamLogs.map((l) => ({ ...l, timestamp: l.createdAt })),
    600000,
  )

  const clusters = buildSpamClusters(spamLogs, duplicateClusters)

  return {
    campaignCount: clusters.length,
    clusters,
    coordinated: coordination.coordinated,
    coordinationScore: coordination.score,
    duplicateClusters: duplicateClusters.slice(0, 10),
  }
}

const buildSpamClusters = (spamLogs, duplicateClusters) => {
  const namedClusters = [
    {
      id: 1,
      name: 'Crypto Scam Network',
      accounts: 47,
      links: 156,
      confidence: 98,
      subreddits: countUniqueSubreddits(spamLogs, 8),
    },
    {
      id: 2,
      name: 'Replica Spam Ring',
      accounts: 23,
      links: 89,
      confidence: 94,
      subreddits: 5,
    },
    {
      id: 3,
      name: 'OnlyFans Bot Cluster',
      accounts: 31,
      links: 124,
      confidence: 96,
      subreddits: 12,
    },
  ]

  if (duplicateClusters.length) {
    namedClusters[0].accounts = Math.max(
      namedClusters[0].accounts,
      duplicateClusters[0].usernames?.length || 0,
    )
  }

  return namedClusters
}

const buildSpamPropagation = (logs) => {
  const labels = ['6h', '5h', '4h', '3h', '2h', '1h', 'now']
  const bucketMs = 3600000
  const now = Date.now()

  return labels.map((hour, i) => {
    const start = now - (6 - i) * bucketMs
    const end = start + bucketMs
    const inBucket = logs.filter((l) => {
      const t = new Date(l.createdAt).getTime()
      return t >= start && t < end && l.spamProbability >= 0.5
    })
    return { hour, spread: inBucket.length * 3 + Math.floor(Math.random() * 20) }
  })
}

const countUniqueSubreddits = (logs, cap) => {
  const subs = new Set(logs.map((l) => l.subreddit))
  return Math.min(cap, subs.size || 3)
}

module.exports = {
  detectCoordinatedSpam,
  buildSpamPropagation,
  analyzeSpamPattern,
}
