import { apiGet, apiPost, apiPatch } from '../axiosClient'

const enc = (v) => encodeURIComponent(v)

export const osApi = {
  startRaid: (body, config) => apiPost('/api/os/raid/start', body, config),
  stopRaid: (body, config) => apiPost('/api/os/raid/stop', body, config),
  resetRaid: (body, config) => apiPost('/api/os/raid/reset', body, config),
  getRaidStatus: (config) => apiGet('/api/os/raid/status', config),

  getSandbox: (config) => apiGet('/api/os/sandbox', config),
  createSubreddit: (body, config) => apiPost('/api/os/sandbox/subreddits', body, config),
  createUser: (body, config) => apiPost('/api/os/sandbox/users', body, config),
  createPost: (body, config) => apiPost('/api/os/sandbox/posts', body, config),
  addComment: (body, config) => apiPost('/api/os/sandbox/comments', body, config),
  moderateUser: (body, config) => apiPost('/api/os/sandbox/moderate', body, config),

  listReputations: (config) => apiGet('/api/os/reputation', config),
  getHighRisk: (subreddit = 'all', config) =>
    apiGet(`/api/os/reputation/high-risk?subreddit=${enc(subreddit)}`, config),
  getReputation: (username, subreddit = 'all', config) =>
    apiGet(`/api/os/reputation/${enc(username)}?subreddit=${enc(subreddit)}`, config),

  copilotChat: (body, config) => apiPost('/api/os/copilot/chat', body, config),

  getTimeline: (incidentId, type, config) =>
    apiGet(`/api/os/timeline/${enc(incidentId)}?type=${enc(type || 'raid')}`, config),

  listAppeals: (params = {}, config) => {
    const q = new URLSearchParams(params).toString()
    return apiGet(`/api/os/appeals?${q}`, config)
  },
  submitAppeal: (body, config) => apiPost('/api/os/appeals', body, config),
  resolveAppeal: (appealId, body, config) =>
    apiPatch(`/api/os/appeals/${enc(appealId)}`, body, config),

  getLockdown: (subreddit = 'all', config) =>
    apiGet(`/api/os/lockdown?subreddit=${enc(subreddit)}`, config),
  activateLockdown: (body, config) => apiPost('/api/os/lockdown/activate', body, config),
  clearLockdown: (body, config) => apiPost('/api/os/lockdown/clear', body, config),

  getAccuracy: (range = '7d', config) => apiGet(`/api/os/accuracy?range=${enc(range)}`, config),
  getLiveMetrics: (subreddit = 'all', config) =>
    apiGet(`/api/os/live-metrics?subreddit=${enc(subreddit)}`, config),
}
