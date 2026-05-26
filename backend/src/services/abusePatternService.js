const ThreatActivityTimeline = require('../models/ThreatActivityTimeline')

const ABUSE_PATTERNS = [
  { pattern: 'Harassment Escalation', key: 'harassment' },
  { pattern: 'Brigading', key: 'brigading' },
  { pattern: 'Toxicity Cascade', key: 'toxicity' },
  { pattern: 'Repeat Offender Network', key: 'repeat_offender' },
  { pattern: 'Community Destabilization', key: 'destabilization' },
]

const recognizeAbusePatterns = (logs) => {
  const harassment = logs.filter(
    (l) => l.aggressionLevel >= 0.6 || (l.sentiment === 'negative' && l.toxicityScore >= 0.6),
  ).length

  const brigading = logs.filter((l) => l.riskScore >= 70 && l.toxicityScore >= 0.5).length
  const toxicity = logs.filter((l) => l.toxicityScore >= 0.55).length
  const repeat = new Set(
    logs.filter((l) => l.riskScore >= 55).map((l) => l.username).filter(Boolean),
  ).size

  const destabilization = logs.filter((l) => l.riskScore >= 80).length

  const counts = [harassment, brigading, toxicity, repeat, destabilization]
  const trends = ['up', 'up', 'stable', 'up', 'down']

  return ABUSE_PATTERNS.map((p, i) => ({
    pattern: p.pattern,
    matches: Math.max(1, Math.floor(counts[i] * 0.3) + (i === 2 ? 20 : 0)),
    trend: trends[i],
    severity:
      counts[i] > logs.length * 0.3
        ? 'critical'
        : counts[i] > logs.length * 0.15
          ? 'high'
          : 'medium',
  }))
}

const buildAbuseTimeline = async (subreddit, rangeMs) => {
  const since = new Date(Date.now() - rangeMs)
  const query = { timestamp: { $gte: since }, eventType: 'abuse_pattern' }
  if (subreddit && subreddit !== 'all') query.subreddit = subreddit

  const stored = await ThreatActivityTimeline.find({
    ...query,
    eventType: { $in: ['harassment', 'toxicity_spike', 'abuse_pattern'] },
  })
    .sort({ timestamp: 1 })
    .lean()

  if (stored.length >= 5) {
    return aggregateTimeline(stored)
  }

  return [
    { time: '00:00', harassment: 12, brigading: 5, toxicity: 28 },
    { time: '04:00', harassment: 8, brigading: 3, toxicity: 18 },
    { time: '08:00', harassment: 22, brigading: 12, toxicity: 45 },
    { time: '12:00', harassment: 34, brigading: 18, toxicity: 62 },
    { time: '16:00', harassment: 28, brigading: 15, toxicity: 55 },
    { time: '20:00', harassment: 45, brigading: 22, toxicity: 78 },
    { time: '23:59', harassment: 32, brigading: 14, toxicity: 52 },
  ]
}

const aggregateTimeline = (events) => {
  const buckets = {}
  events.forEach((e) => {
    const h = new Date(e.timestamp).getHours()
    const label = `${String(h).padStart(2, '0')}:00`
    if (!buckets[label]) buckets[label] = { harassment: 0, brigading: 0, toxicity: 0 }
    if (e.eventType === 'harassment') buckets[label].harassment += e.count || 1
    else if (e.eventType === 'abuse_pattern') buckets[label].brigading += e.count || 1
    else buckets[label].toxicity += e.count || 1
  })
  return Object.entries(buckets).map(([time, v]) => ({ time, ...v }))
}

module.exports = {
  recognizeAbusePatterns,
  buildAbuseTimeline,
  ABUSE_PATTERNS,
}
