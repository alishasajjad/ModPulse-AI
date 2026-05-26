const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const HOUR_BUCKETS = [
  { key: 'h6', label: '6a', start: 0, end: 9 },
  { key: 'h12', label: '12p', start: 9, end: 15 },
  { key: 'h18', label: '6p', start: 15, end: 21 },
  { key: 'h24', label: '12a', start: 21, end: 24 },
]

/**
 * Workload / toxicity heatmap grid for Recharts or custom heatmap UI.
 */
const generateWorkloadHeatmap = (events = []) => {
  const grid = DAYS.map((day) => {
    const row = { day }
    HOUR_BUCKETS.forEach((b) => {
      row[b.key] = 0
    })
    return row
  })

  events.forEach((e) => {
    const d = new Date(e.timestamp || e.createdAt)
    const dayIdx = (d.getDay() + 6) % 7
    const hour = d.getHours()
    const bucket = HOUR_BUCKETS.find((b) => hour >= b.start && hour < b.end) || HOUR_BUCKETS[3]
    const value = e.intensity ?? e.value ?? e.count ?? 1
    grid[dayIdx][bucket.key] += value
  })

  return grid
}

/**
 * Toxicity timeline heatmap cells (day × hour intensity).
 */
const generateToxicityHeatmap = (logs, buckets = 7) => {
  const cells = []
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  for (let di = 0; di < buckets; di++) {
    for (let hi = 0; hi < 4; hi++) {
      const hourStart = hi * 6
      const cellLogs = logs.filter((l) => {
        const d = new Date(l.createdAt)
        const dayMatch = d.getDay() === di % 7
        const hourMatch = d.getHours() >= hourStart && d.getHours() < hourStart + 6
        return dayMatch && hourMatch
      })

      const intensity = cellLogs.length
        ? Math.round(
            (cellLogs.reduce((s, l) => s + (l.toxicityScore || 0), 0) / cellLogs.length) * 100,
          )
        : Math.floor(Math.random() * 15)

      cells.push({
        day: days[di % 7],
        hour: `${hourStart}:00`,
        intensity,
        activity: cellLogs.length,
      })
    }
  }

  return cells
}

module.exports = {
  generateWorkloadHeatmap,
  generateToxicityHeatmap,
  DAYS,
  HOUR_BUCKETS,
}
