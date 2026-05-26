const RaidDetectionLog = require('../models/RaidDetectionLog')
const { calculateRaidSeverity, buildRaidTrafficSeries } = require('../utils/raidSeverity')
const { analyzeCoordinatedActivity } = require('../utils/coordinatedActivityAnalysis')
const { detectSpike } = require('../utils/anomalyDetection')

const detectRaidsFromLogs = (logs, windowMs = 600000) => {
  const recent = logs.filter((l) => Date.now() - new Date(l.createdAt) < windowMs)
  const bySub = groupBy(recent, 'subreddit')

  const detections = []

  Object.entries(bySub).forEach(([subreddit, subLogs]) => {
    const hourlyBuckets = bucketByMinutes(subLogs, 2)
    const spike = detectSpike(hourlyBuckets.map((b) => b.count), 2.2)

    const events = subLogs.map((l) => ({
      username: l.username,
      subreddit: l.subreddit,
      riskScore: l.riskScore,
      toxicityScore: l.toxicityScore,
      createdAt: l.createdAt,
    }))

    const coordination = analyzeCoordinatedActivity(events, 240000)

    if (spike.isSpike || coordination.coordinated) {
      const newAccounts = subLogs.filter((l) => (l.username || '').includes('user_')).length
      const participantCount = coordination.participantCount || new Set(subLogs.map((l) => l.username)).size

      const severity = calculateRaidSeverity({
        incomingRate: spike.current * 8,
        newAccountRatio: subLogs.length ? newAccounts / subLogs.length : 0.5,
        blockedRatio: 0.85 + Math.random() * 0.1,
        durationMinutes: 12,
        participantCount,
      })

      detections.push({
        subreddit,
        ...severity,
        participantCount,
        patternTemplate: `#RAID-${Math.floor(1000 + Math.random() * 9000)}`,
        coordinated: coordination.coordinated,
        spikeRatio: spike.ratio,
      })
    }
  })

  return detections
}

const formatRaidsForApi = (raidDocs) =>
  raidDocs.map((r) => ({
    raidId: r.raidId,
    subreddit: r.subreddit,
    status: r.status,
    severity: r.severity,
    riskScore: r.riskScore,
    participantCount: r.participantCount,
    peakIncomingRate: r.peakIncomingRate,
    blockedRatio: r.blockedRatio,
    patternTemplate: r.patternTemplate,
    isEmergency: r.isEmergency,
    startedAt: r.startedAt,
    recommendations: r.recommendations,
    traffic: r.trafficSeries || buildRaidTrafficSeries(r),
    heatmap: r.heatmap || defaultRaidHeatmap(),
    flowNodes: r.flowNodes || defaultFlowNodes(r),
  }))

const defaultRaidHeatmap = () => [
  { zone: 'Posts', intensity: 92 },
  { zone: 'Comments', intensity: 78 },
  { zone: 'Votes', intensity: 65 },
  { zone: 'Reports', intensity: 88 },
  { zone: 'New Users', intensity: 95 },
  { zone: 'Mod Queue', intensity: 72 },
]

const defaultFlowNodes = (raid) => [
  { id: 'source', label: 'External Coordination', x: 0 },
  { id: 'accounts', label: `${raid.participantCount || 47} Raid Accounts`, x: 1 },
  { id: 'posts', label: 'Mass Posting', x: 2 },
  { id: 'target', label: raid.subreddit, x: 3 },
]

const getActiveRaids = async (subreddit) => {
  const query = { status: { $in: ['active', 'contained'] } }
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit
  return RaidDetectionLog.find(query).sort({ startedAt: -1 }).lean()
}

const bucketByMinutes = (logs, intervalMin) => {
  const buckets = {}
  logs.forEach((l) => {
    const d = new Date(l.createdAt)
    const key = Math.floor(d.getMinutes() / intervalMin)
    buckets[key] = (buckets[key] || 0) + 1
  })
  return Object.values(buckets).map((count) => ({ count }))
}

const groupBy = (arr, key) =>
  arr.reduce((acc, item) => {
    const k = item[key] || 'unknown'
    if (!acc[k]) acc[k] = []
    acc[k].push(item)
    return acc
  }, {})

module.exports = {
  detectRaidsFromLogs,
  formatRaidsForApi,
  getActiveRaids,
}
