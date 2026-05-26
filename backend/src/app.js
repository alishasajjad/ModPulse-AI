const express = require('express')
const cors = require('cors')
const compression = require('compression')
const cookieParser = require('cookie-parser')
const env = require('./config/env')
const { queryLogger } = require('./middleware/queryLogger')
const { securityHeaders, apiLimiter, sanitizeBody } = require('./middleware/security')
const { mongoSanitizeMiddleware } = require('./middleware/mongoSanitize')
const { requestMetrics } = require('./middleware/metrics')
const demoRoutes = require('./routes/demoRoutes')
const apiRoutes = require('./routes')
const healthController = require('./controllers/healthController')
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler')
const asyncHandler = require('./utils/asyncHandler')
const { productionLogger } = require('./middleware/productionLogger')

const app = express()

const corsOptions = {
  origin:
    env.corsOrigin === '*'
      ? true
      : env.corsOrigin.split(',').map((o) => o.trim()),
  credentials: true,
}

app.set('trust proxy', 1)
app.use(securityHeaders)
app.use(cors(corsOptions))
app.use(compression())
app.use(cookieParser())
app.use(productionLogger)
app.use(queryLogger)
app.use(express.json({ limit: '512kb' }))
app.use(express.urlencoded({ extended: true }))
app.use(sanitizeBody)
app.use(mongoSanitizeMiddleware)
app.use(requestMetrics)
app.use('/api', apiLimiter)

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'ModPulse AI — Backend API',
    version: '2.0.0',
    modules: [
      'AI Moderation Engine',
      'Community Intelligence System',
      'Threat Detection System',
      'Moderator Copilot System',
      'Analytics & Visualization System',
    ],
    endpoints: {
      health: 'GET /health',
      analyze: 'POST /api/moderation/analyze',
      logs: 'GET /api/moderation/logs',
      communityInsights: 'GET /api/community/insights',
      communityMood: 'GET /api/community/mood',
      threatOverview: 'GET /api/threats/overview',
      threatRaids: 'GET /api/threats/raids',
      threatHighRiskUsers: 'GET /api/threats/high-risk-users',
      threatSuspiciousActivity: 'GET /api/threats/suspicious-activity',
      threatLiveAlerts: 'GET /api/threats/live-alerts',
      copilotQueue: 'GET /api/copilot/queue',
      copilotReports: 'GET /api/copilot/reports',
      copilotRecommendations: 'GET /api/copilot/recommendations',
      copilotActions: 'GET|POST /api/copilot/actions',
      copilotWorkload: 'GET /api/copilot/workload',
      copilotInsights: 'GET /api/copilot/insights',
      analyticsDashboard: 'GET /api/analytics/dashboard',
      analyticsHeatmaps: 'GET /api/analytics/heatmaps',
      analyticsTrends: 'GET /api/analytics/trends',
      analyticsModerators: 'GET /api/analytics/moderators',
      analyticsCommunityGrowth: 'GET /api/analytics/community-growth',
      analyticsActivity: 'GET /api/analytics/activity',
      analyticsAIInsights: 'GET /api/analytics/ai-insights',
      analyticsPerformance: 'GET /api/analytics/performance',
      websocket: 'WS /socket.io',
      devvitEvents: 'POST /api/devvit/events',
      devvitInstall: 'POST /api/devvit/install',
      devvitStatus: 'GET /api/devvit/status',
      devvitMock: 'POST /api/devvit/mock/simulate',
    },
  })
})

app.get('/health', asyncHandler(healthController.getHealth))
app.get('/metrics', asyncHandler(healthController.getMetrics))
app.use('/api/demo', demoRoutes)
app.use('/api', apiRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

module.exports = app
