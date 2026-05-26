const store = new Map()

const get = (key) => {
  const entry = store.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    store.delete(key)
    return null
  }
  return entry.value
}

const set = (key, value, ttlMs = 60_000) => {
  store.set(key, { value, expiresAt: Date.now() + ttlMs })
}

const del = (prefix) => {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key)
  }
}

const wrap = async (key, ttlMs, fn) => {
  const cached = get(key)
  if (cached) return cached
  const value = await fn()
  set(key, value, ttlMs)
  return value
}

module.exports = { get, set, del, wrap }
