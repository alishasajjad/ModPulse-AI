const clamp = (v, min = 0, max = 100) => Math.min(max, Math.max(min, v))

/**
 * Normalize value to 0–100 scale for charts.
 */
const normalizeTo100 = (value, min = 0, max = 1) => {
  if (max === min) return 0
  return clamp(((value - min) / (max - min)) * 100)
}

/**
 * Normalize array of chart points for consistent Y-axis.
 */
const normalizeSeries = (series, key = 'value') => {
  const values = series.map((p) => p[key] ?? 0)
  const max = Math.max(...values, 1)
  return series.map((p) => ({
    ...p,
    [key]: round((p[key] ?? 0) / max * 100),
    rawValue: p[key],
  }))
}

const percentChange = (current, previous) => {
  if (!previous) return current > 0 ? 100 : 0
  return round(((current - previous) / previous) * 100)
}

const round = (n) => Math.round(n * 10) / 10

module.exports = { normalizeTo100, normalizeSeries, percentChange, clamp }
