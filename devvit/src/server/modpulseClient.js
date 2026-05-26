/**
 * HTTP client for ModPulse AI backend (runs outside Reddit sandbox).
 */

const getConfig = () => ({
  baseUrl: process.env.MODPULSE_API_URL || 'http://localhost:5000',
  apiKey: process.env.DEVVIT_API_KEY || process.env.MODPULSE_DEVVIT_API_KEY || '',
  dashboardUrl: process.env.MODPULSE_DASHBOARD_URL || 'http://localhost:5173',
  timeoutMs: parseInt(process.env.MODPULSE_TIMEOUT_MS || '15000', 10),
  maxRetries: parseInt(process.env.MODPULSE_MAX_RETRIES || '3', 10),
})

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const request = async (path, { method = 'GET', body } = {}, attempt = 1) => {
  const { baseUrl, apiKey, timeoutMs, maxRetries } = getConfig()
  const url = `${baseUrl.replace(/\/$/, '')}${path}`

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-ModPulse-Devvit-Key': apiKey,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })

    const text = await res.text()
    let data
    try {
      data = text ? JSON.parse(text) : {}
    } catch {
      data = { raw: text }
    }

    if (!res.ok) {
      const err = new Error(data.message || `ModPulse API ${res.status}`)
      err.status = res.status
      err.data = data
      throw err
    }

    return data
  } catch (err) {
    if (attempt < maxRetries && (err.name === 'AbortError' || err.status >= 500)) {
      await sleep(500 * attempt)
      return request(path, { method, body }, attempt + 1)
    }
    throw err
  } finally {
    clearTimeout(timer)
  }
}

const installSubreddit = (payload) =>
  request('/api/devvit/install', { method: 'POST', body: payload })

const uninstallSubreddit = (subreddit) =>
  request(`/api/devvit/install/${encodeURIComponent(subreddit)}`, { method: 'DELETE' })

const ingestEvent = (payload) =>
  request('/api/devvit/events', { method: 'POST', body: { payload } })

const syncModAction = (payload) =>
  request('/api/devvit/actions/sync', { method: 'POST', body: payload })

const getStatus = () => request('/api/devvit/status')

module.exports = {
  getConfig,
  installSubreddit,
  uninstallSubreddit,
  ingestEvent,
  syncModAction,
  getStatus,
}
