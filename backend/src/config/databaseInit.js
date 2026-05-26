const mongoose = require('mongoose')

const MODELS = [
  require('../models/ModerationLog'),
  require('../models/CommunityStats'),
  require('../models/CommunityInsights'),
  require('../models/UserBehaviorAnalytics'),
  require('../models/ThreatAlert'),
  require('../models/RaidDetectionLog'),
  require('../models/SuspiciousUser'),
  require('../models/ThreatAnalytics'),
  require('../models/ThreatActivityTimeline'),
  require('../models/ModerationQueue'),
  require('../models/ModeratorAction'),
  require('../models/AuditLog'),
  require('../models/ModeratorNote'),
  require('../models/ThreatInvestigation'),
  require('../models/IncidentLog'),
  require('../models/AlertUpdate'),
  require('../models/ModerationDecision'),
  require('../models/User'),
  require('../models/RefreshToken'),
  require('../models/Notification'),
  require('../models/PlatformSettings'),
  require('../models/ConnectedSubreddit'),
  require('../models/CopilotRecommendation'),
  require('../models/ModeratorInsight'),
  require('../models/ModeratorWorkload'),
  require('../models/AIInterventionLog'),
  require('../models/AnalyticsSnapshot'),
  require('../models/ToxicityTimeline'),
  require('../models/ActivityMetrics'),
  require('../models/ModeratorPerformance'),
  require('../models/CommunityGrowth'),
  require('../models/AIAnalyticsInsight'),
  require('../models/TrendAnalytics'),
  require('../models/SystemMeta'),
  require('../models/SubredditInstallation'),
  require('../models/RedditEvent'),
]

const initializeDatabase = async () => {
  for (const model of MODELS) {
    try {
      await model.init()
      await model.syncIndexes()
    } catch (err) {
      if (err.code === 11000 || err.codeName === 'IndexOptionsConflict') {
        console.warn(`[DB Init] Index sync skipped for ${model.modelName}:`, err.message)
      } else {
        console.warn(`[DB Init] ${model.modelName}:`, err.message)
      }
    }
  }

  const collections = await mongoose.connection.db.listCollections().toArray()
  console.log(`[DB Init] ${collections.length} collections in ${mongoose.connection.name}`)
}

module.exports = { initializeDatabase }
