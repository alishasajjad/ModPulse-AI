/**
 * Simple linear trend forecast for analytics charts.
 */
const forecastNext = (values, steps = 3) => {
  if (values.length < 2) {
    return Array(steps).fill(values[0] || 0)
  }

  const n = values.length
  const recent = values.slice(-Math.min(5, n))
  const avgDelta =
    recent.slice(1).reduce((s, v, i) => s + (v - recent[i]), 0) / (recent.length - 1)

  const last = values[n - 1]
  return Array.from({ length: steps }, (_, i) =>
    Math.max(0, Math.round((last + avgDelta * (i + 1)) * 10) / 10),
  )
}

const buildForecastSeries = (historical, key = 'value', steps = 2) => {
  const values = historical.map((h) => h[key] ?? 0)
  const forecast = forecastNext(values, steps)

  return [
    ...historical.map((h) => ({ ...h, forecast: false })),
    ...forecast.map((v, i) => ({
      label: `F${i + 1}`,
      time: `Forecast +${i + 1}`,
      [key]: v,
      forecast: true,
    })),
  ]
}

module.exports = { forecastNext, buildForecastSeries }
