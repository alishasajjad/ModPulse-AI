/**
 * Trend calculations for time-series moderation data.
 */

const getRangeMs = (range) => {
  const map = { '24h': 86400000, '7d': 7 * 86400000, '30d': 30 * 86400000 }
  return map[range] || map['7d']
}

const splitLogsByPeriod = (logs, range) => {
  const now = Date.now()
  const rangeMs = getRangeMs(range)
  const midpoint = now - rangeMs / 2
  const start = now - rangeMs

  const current = []
  const previous = []

  logs.forEach((log) => {
    const t = new Date(log.createdAt).getTime()
    if (t >= midpoint && t <= now) current.push(log)
    else if (t >= start && t < midpoint) previous.push(log)
  })

  return { current, previous, start, now, midpoint }
}

const avg = (arr, key) => {
  if (!arr.length) return 0
  return arr.reduce((s, x) => s + (x[key] || 0), 0) / arr.length
}

const calculateTrend = (currentAvg, previousAvg) => {
  if (previousAvg === 0) {
    return {
      direction: currentAvg > 0.05 ? 'up' : 'stable',
      changePercent: currentAvg > 0 ? 100 : 0,
      currentAvg: round(currentAvg),
      previousAvg: round(previousAvg),
    }
  }

  const change = ((currentAvg - previousAvg) / previousAvg) * 100
  let direction = 'stable'
  if (change > 5) direction = 'up'
  else if (change < -5) direction = 'down'

  return {
    direction,
    changePercent: round(change),
    currentAvg: round(currentAvg),
    previousAvg: round(previousAvg),
  }
}

const buildTimeline = (logs, range, valueKey = 'toxicityScore') => {
  const buckets = range === '24h' ? 12 : range === '7d' ? 7 : 30
  const rangeMs = getRangeMs(range)
  const now = Date.now()
  const bucketMs = rangeMs / buckets
  const result = []

  for (let i = 0; i < buckets; i++) {
    const bucketStart = now - rangeMs + i * bucketMs
    const bucketEnd = bucketStart + bucketMs
    const inBucket = logs.filter((l) => {
      const t = new Date(l.createdAt).getTime()
      return t >= bucketStart && t < bucketEnd
    })

    const label =
      range === '24h'
        ? `${new Date(bucketStart).getHours()}:00`
        : range === '7d'
          ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(bucketStart).getDay()]
          : `D${i + 1}`

    result.push({
      label,
      value: round(avg(inBucket, valueKey)),
      count: inBucket.length,
      positive: round(
        inBucket.filter((l) => l.sentiment === 'positive').length / Math.max(1, inBucket.length),
      ),
      toxic: round(avg(inBucket, 'toxicityScore')),
      spam: round(avg(inBucket, 'spamProbability')),
      engagement: inBucket.length,
    })
  }

  return result
}

const calculateVolatility = (values) => {
  if (values.length < 2) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance =
    values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length
  return round(Math.sqrt(variance))
}

const round = (n) => Math.round(n * 1000) / 1000

module.exports = {
  getRangeMs,
  splitLogsByPeriod,
  calculateTrend,
  buildTimeline,
  calculateVolatility,
  avg,
}
