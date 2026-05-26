const store = new Map()
const DEFAULT_TTL = 30_000

export function getCached(key) {
  const entry = store.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    store.delete(key)
    return null
  }
  return entry.value
}

export function setCached(key, value, ttlMs = DEFAULT_TTL) {
  store.set(key, { value, expiresAt: Date.now() + ttlMs })
}

export function invalidateCache(prefix = '') {
  for (const key of store.keys()) {
    if (!prefix || key.startsWith(prefix)) store.delete(key)
  }
}

export async function cachedFetch(key, ttlMs, fetcher) {
  const hit = getCached(key)
  if (hit) return hit
  const value = await fetcher()
  setCached(key, value, ttlMs)
  return value
}
