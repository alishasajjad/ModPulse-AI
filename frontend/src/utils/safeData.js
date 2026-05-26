/** Coerce API values to safe chart/list shapes. */
export function ensureArray(value, fallback = []) {
  return Array.isArray(value) ? value : fallback
}

export function ensureObject(value, fallback = {}) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : fallback
}

export function hasInsightSections(value) {
  return (
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    (value.improved || value.highRisk || value.mostPositive || value.trending)
  )
}
