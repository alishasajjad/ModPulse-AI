const ThreatAlert = require('../models/ThreatAlert')
const { detectRaidsFromLogs } = require('./raidDetectionService')
const { emitThreatAlert, emitThreatMetrics } = require('./threatRealtimeService')
const { generateAlertExplanation } = require('./threatSummaryService')
const { getModeratorRecommendation } = require('../utils/threatRecommendations')
const { newId } = require('../utils/ids')

let monitorInterval = null

const startThreatMonitor = (getLogsFn, intervalMs = 45000) => {
  if (monitorInterval) return

  monitorInterval = setInterval(async () => {
    try {
      const logs = await getLogsFn()
      const raids = detectRaidsFromLogs(logs)

      for (const raid of raids.slice(0, 1)) {
        const existing = await ThreatAlert.findOne({
          subreddit: raid.subreddit,
          type: 'raid',
          status: 'active',
          detectedAt: { $gte: new Date(Date.now() - 300000) },
        })

        if (existing) continue

        const alert = await ThreatAlert.create({
          alertId: newId('ALERT-LIVE'),
          type: 'raid',
          title: 'Coordinated raid inbound',
          subreddit: raid.subreddit,
          riskScore: raid.score,
          severity: raid.severity,
          impact: raid.emergency ? 'severe' : 'high',
          explanation: generateAlertExplanation({
            type: 'raid',
            metadata: { participantCount: raid.participantCount, patternTemplate: raid.patternTemplate },
          }),
          recommendations: getModeratorRecommendation({
            severity: raid.severity,
            threatType: 'raid',
            raidActive: true,
            coordinated: raid.coordinated,
          }),
          status: 'active',
          isEmergency: raid.emergency,
          metadata: raid,
          detectedAt: new Date(),
        })

        emitThreatAlert(alert.toObject ? alert.toObject() : alert)
      }

      emitThreatMetrics({
        liveIncidents: await ThreatAlert.countDocuments({ status: 'active' }),
        lastScan: new Date().toISOString(),
      })
    } catch (err) {
      console.warn('[ThreatMonitor]', err.message)
    }
  }, intervalMs)
}

const stopThreatMonitor = () => {
  if (monitorInterval) {
    clearInterval(monitorInterval)
    monitorInterval = null
  }
}

module.exports = { startThreatMonitor, stopThreatMonitor }
