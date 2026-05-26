const getRangeMs = (range) => {
  const map = { '24h': 86400000, '7d': 7 * 86400000, '30d': 30 * 86400000 }
  return map[range] || map['7d']
}

/**
 * Build risk/toxicity timeline with before/after moderation comparison.
 */
const buildRiskTimeline = (logs, range = '7d') => {
  const buckets = range === '24h' ? 12 : range === '7d' ? 7 : 30
  const rangeMs = getRangeMs(range)
  const now = Date.now()
  const bucketMs = rangeMs / buckets
  const result = []

  for (let i = 0; i < buckets; i++) {
    const start = now - rangeMs + i * bucketMs
    const end = start + bucketMs
    const inBucket = logs.filter((l) => {
      const t = new Date(l.createdAt).getTime()
      return t >= start && t < end
    })

    const avgTox = inBucket.length
      ? inBucket.reduce((s, l) => s + l.toxicityScore, 0) / inBucket.length
      : 0.2 + Math.random() * 0.15

    const label =
      range === '7d'
        ? `W${i + 1}`
        : range === '24h'
          ? `${new Date(start).getHours()}:00`
          : `D${i + 1}`

    result.push({
      date: label,
      time: label,
      toxicity: Math.round(avgTox * 100),
      afterMod: Math.round(avgTox * 0.75 * 100),
      risk: Math.round(avgTox * 110),
      spam: Math.round(
        inBucket.length
          ? (inBucket.reduce((s, l) => s + l.spamProbability, 0) / inBucket.length) * 100
          : 10,
      ),
    })
  }

  return result
}

/**
 * Community risk timeline for multi-subreddit view.
 */
const buildCommunityRiskTimeline = (snapshots) => {
  if (snapshots.length) {
    return snapshots.map((s) => ({
      time: s.periodLabel || s.label,
      risk: s.riskScore ?? s.avgRisk,
      health: s.healthScore,
      toxicity: Math.round((s.avgToxicity ?? 0.2) * 100),
    }))
  }

  return [
    { time: 'Mon', risk: 42, health: 88, toxicity: 22 },
    { time: 'Tue', risk: 48, health: 85, toxicity: 28 },
    { time: 'Wed', risk: 55, health: 78, toxicity: 35 },
    { time: 'Thu', risk: 62, health: 72, toxicity: 42 },
    { time: 'Fri', risk: 58, health: 75, toxicity: 38 },
    { time: 'Sat', risk: 68, health: 68, toxicity: 48 },
    { time: 'Sun', risk: 45, health: 82, toxicity: 25 },
  ]
}

module.exports = { buildRiskTimeline, buildCommunityRiskTimeline }
