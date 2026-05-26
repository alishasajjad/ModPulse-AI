/**
 * Aggregate events into chart buckets for Recharts line/bar charts.
 */
const aggregateByBuckets = (items, range, valueKey = 'value', labelFn) => {
  const bucketCount = range === '24h' ? 12 : range === '7d' ? 7 : 30
  const rangeMs =
    range === '24h' ? 86400000 : range === '7d' ? 7 * 86400000 : 30 * 86400000
  const now = Date.now()
  const bucketMs = rangeMs / bucketCount
  const result = []

  for (let i = 0; i < bucketCount; i++) {
    const start = now - rangeMs + i * bucketMs
    const end = start + bucketMs
    const inBucket = items.filter((item) => {
      const t = new Date(item.createdAt || item.timestamp).getTime()
      return t >= start && t < end
    })

    const label = labelFn
      ? labelFn(start, i, range)
      : range === '24h'
        ? `${new Date(start).getHours()}:00`
        : range === '7d'
          ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(start).getDay()]
          : `D${i + 1}`

    const values = inBucket.map((x) => x[valueKey] ?? 0)
    const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0

    result.push({
      label,
      time: label,
      value: round(avg),
      count: inBucket.length,
    })
  }

  return result
}

const aggregateByField = (items, field) => {
  const map = {}
  items.forEach((item) => {
    const key = item[field] || 'unknown'
    map[key] = (map[key] || 0) + 1
  })

  return Object.entries(map).map(([name, value]) => ({ name, value }))
}

const aggregateDaily = (items, days = 7) => {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const result = labels.slice(0, days).map((day) => ({ day, actions: 0, auto: 0, manual: 0 }))

  items.forEach((item) => {
    const d = new Date(item.createdAt || item.timestamp)
    const dayIdx = (d.getDay() + 6) % 7
    if (dayIdx < result.length) {
      result[dayIdx].actions += 1
      if (item.executedBy === 'copilot_auto' || item.auto) {
        result[dayIdx].auto += 1
      } else {
        result[dayIdx].manual += 1
      }
    }
  })

  if (!items.length) {
    return [
      { day: 'Mon', actions: 1840, auto: 1420, manual: 420 },
      { day: 'Tue', actions: 1620, auto: 1280, manual: 340 },
      { day: 'Wed', actions: 2100, auto: 1680, manual: 420 },
      { day: 'Thu', actions: 1980, auto: 1560, manual: 420 },
      { day: 'Fri', actions: 2450, auto: 1920, manual: 530 },
      { day: 'Sat', actions: 1340, auto: 1080, manual: 260 },
      { day: 'Sun', actions: 1180, auto: 940, manual: 240 },
    ]
  }

  return result
}

const round = (n) => Math.round(n * 100) / 100

module.exports = {
  aggregateByBuckets,
  aggregateByField,
  aggregateDaily,
}
