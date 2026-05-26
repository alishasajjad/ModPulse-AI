import { apiGet, apiPost, apiPatch } from '../axiosClient'

const enc = (v) => encodeURIComponent(v)

export const moderationApi = {
  getHealth: (config) => apiGet('/health', config),
  analyze: (body, config) => apiPost('/api/moderation/analyze', body, config),
  getLogs: (limit = 20, config) => apiGet(`/api/moderation/logs?limit=${limit}`, config),
  getLog: (id, config) => apiGet(`/api/moderation/logs/${id}`, config),
  patchLog: (id, body, config) => apiPatch(`/api/moderation/logs/${id}`, body, config),
  rerunLog: (id, body, config) => apiPost(`/api/moderation/logs/${id}/rerun`, body, config),
  addNote: (body, config) => apiPost('/api/moderation/notes', body, config),
  getHistory: (subreddit, limit = 50, config) =>
    apiGet(`/api/moderation/history?subreddit=${enc(subreddit || 'all')}&limit=${limit}`, config),
  getAiConnectivity: (config) => apiGet('/api/moderation/ai/connectivity', config),
  getAiHealth: (config) => apiGet('/api/moderation/ai/health', config),
}

export const communityApi = {
  getInsights: (subreddit = 'all', range = '7d', config) =>
    apiGet(`/api/community/insights?subreddit=${enc(subreddit)}&range=${range}`, config),
  getMood: (subreddit = 'all', range = '24h', config) =>
    apiGet(`/api/community/mood?subreddit=${enc(subreddit)}&range=${range}`, config),
  refresh: (body, config) => apiPost('/api/community/refresh', body, config),
  snapshot: (body, config) => apiPost('/api/community/snapshot', body, config),
  compare: (body, config) => apiPost('/api/community/compare', body, config),
  recalculate: (body, config) => apiPost('/api/community/recalculate', body, config),
  exportReport: (subreddit = 'all', range = '7d', format = 'json', config) =>
    apiGet(`/api/community/export?subreddit=${enc(subreddit)}&range=${range}&format=${format}`, config),
}

export const threatApi = {
  getOverview: (subreddit = 'all', range = '24h', config) =>
    apiGet(`/api/threats/overview?subreddit=${enc(subreddit)}&range=${range}`, config),
  getRaids: (subreddit = 'all', config) =>
    apiGet(`/api/threats/raids?subreddit=${enc(subreddit)}`, config),
  getHighRiskUsers: (subreddit = 'all', limit = 20, config) =>
    apiGet(`/api/threats/high-risk-users?subreddit=${enc(subreddit)}&limit=${limit}`, config),
  getSuspiciousActivity: (subreddit = 'all', range = '24h', config) =>
    apiGet(`/api/threats/suspicious-activity?subreddit=${enc(subreddit)}&range=${range}`, config),
  getLiveAlerts: (subreddit = 'all', limit = 30, config) =>
    apiGet(`/api/threats/live-alerts?subreddit=${enc(subreddit)}&limit=${limit}`, config),
  listAlerts: (subreddit = 'all', filters = {}, config) => {
    const params = new URLSearchParams({ subreddit, ...filters })
    return apiGet(`/api/threats/alerts?${params}`, config)
  },
  updateAlert: (alertId, body, config) => apiPatch(`/api/threats/alerts/${enc(alertId)}`, body, config),
  getIncident: (alertId, config) => apiGet(`/api/threats/alerts/${enc(alertId)}/incident`, config),
  resolveRaid: (raidId, body, config) => apiPost(`/api/threats/raids/${enc(raidId)}/resolve`, body, config),
  investigateUser: (body, config) => apiPost('/api/threats/investigations', body, config),
  blockSpam: (body, config) => apiPost('/api/threats/spam/block', body, config),
  addNote: (body, config) => apiPost('/api/threats/notes', body, config),
  lockdown: (body, config) => apiPost('/api/threats/lockdown', body, config),
  updateSeverity: (alertId, body, config) =>
    apiPatch(`/api/threats/alerts/${enc(alertId)}/severity`, body, config),
}

export const copilotApi = {
  getQueue: (subreddit = 'all', limit = 50, config) =>
    apiGet(`/api/copilot/queue?subreddit=${enc(subreddit)}&limit=${limit}`, config),
  getReports: (subreddit = 'all', range = '24h', config) =>
    apiGet(`/api/copilot/reports?subreddit=${enc(subreddit)}&range=${range}`, config),
  getRecommendations: (subreddit = 'all', config) =>
    apiGet(`/api/copilot/recommendations?subreddit=${enc(subreddit)}`, config),
  getActions: (limit = 30, config) => apiGet(`/api/copilot/actions?limit=${limit}`, config),
  executeAction: (body, config) => apiPost('/api/copilot/actions', body, config),
  getWorkload: (config) => apiGet('/api/copilot/workload', config),
  getInsights: (subreddit = 'all', range = '24h', config) =>
    apiGet(`/api/copilot/insights?subreddit=${enc(subreddit)}&range=${range}`, config),
}

export { osApi } from './osApi'

export const analyticsApi = {
  getDashboard: (subreddit = 'all', range = '7d', config) =>
    apiGet(`/api/analytics/dashboard?subreddit=${enc(subreddit)}&range=${range}`, config),
  getSummary: (subreddit = 'all', range = '7d', config) =>
    apiGet(`/api/analytics/summary?subreddit=${enc(subreddit)}&range=${range}`, config),
  getHeatmaps: (subreddit = 'all', range = '7d', config) =>
    apiGet(`/api/analytics/heatmaps?subreddit=${enc(subreddit)}&range=${range}`, config),
  getTrends: (subreddit = 'all', range = '7d', config) =>
    apiGet(`/api/analytics/trends?subreddit=${enc(subreddit)}&range=${range}`, config),
  getModerators: (subreddit = 'all', range = '7d', config) =>
    apiGet(`/api/analytics/moderators?subreddit=${enc(subreddit)}&range=${range}`, config),
  getCommunityGrowth: (subreddit = 'all', config) =>
    apiGet(`/api/analytics/community-growth?subreddit=${enc(subreddit)}`, config),
  getActivity: (subreddit = 'all', range = '24h', config) =>
    apiGet(`/api/analytics/activity?subreddit=${enc(subreddit)}&range=${range}`, config),
  getAIInsights: (subreddit = 'all', range = '7d', config) =>
    apiGet(`/api/analytics/ai-insights?subreddit=${enc(subreddit)}&range=${range}`, config),
  getPerformance: (subreddit = 'all', range = '7d', config) =>
    apiGet(`/api/analytics/performance?subreddit=${enc(subreddit)}&range=${range}`, config),
  snapshot: (body, config) => apiPost('/api/analytics/snapshot', body, config),
  refresh: (subreddit = 'all', range = '7d', config) =>
    apiPost(`/api/analytics/refresh?subreddit=${enc(subreddit)}&range=${range}`, {}, config),
  exportReport: (subreddit = 'all', range = '7d', format = 'csv', config) =>
    apiGet(`/api/analytics/export?subreddit=${enc(subreddit)}&range=${range}&format=${format}`, config),
}
