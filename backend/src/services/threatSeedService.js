const ThreatAlert = require('../models/ThreatAlert')
const RaidDetectionLog = require('../models/RaidDetectionLog')
const SuspiciousUser = require('../models/SuspiciousUser')
const ThreatActivityTimeline = require('../models/ThreatActivityTimeline')
const { getModeratorRecommendation } = require('../utils/threatRecommendations')

const SUBREDDITS = ['r/gaming', 'r/technology', 'r/worldnews', 'r/AskReddit', 'r/politics', 'r/science']

const SEED_ALERTS = [
  { type: 'raid', title: 'Coordinated raid inbound', subreddit: 'r/gaming', risk: 94, severity: 'Critical', impact: 'severe' },
  { type: 'spam', title: 'Spam campaign detected', subreddit: 'r/technology', risk: 88, severity: 'Severe', impact: 'high' },
  { type: 'bot', title: 'Bot activity spike', subreddit: 'r/AskReddit', risk: 76, severity: 'High', impact: 'medium' },
  { type: 'harassment', title: 'Harassment campaign active', subreddit: 'r/worldnews', risk: 91, severity: 'Critical', impact: 'severe' },
  { type: 'mass-report', title: 'Mass reporting attack', subreddit: 'r/politics', risk: 72, severity: 'Moderate', impact: 'medium' },
  { type: 'instability', title: 'Community instability event', subreddit: 'r/science', risk: 65, severity: 'Moderate', impact: 'medium' },
  { type: 'suspicious', title: 'Suspicious user cluster', subreddit: 'r/gaming', risk: 58, severity: 'Low', impact: 'low' },
]

const SEED_USERS = [
  { userId: 'threat_u1', username: 'u/raid_coordinator_x', classification: 'Raid Organizer', risk: 97, communities: ['r/gaming', 'r/technology', 'r/worldnews', 'r/AskReddit', 'r/politics'], pattern: 'Mass account creation', action: 'Permanent ban' },
  { userId: 'threat_u2', username: 'u/spam_network_47', classification: 'Spam Bot', risk: 94, communities: ['r/technology', 'r/gaming', 'r/AskReddit', 'r/worldnews', 'r/politics', 'r/science', 'r/memes', 'r/crypto'], pattern: 'Duplicate content', action: 'Network ban' },
  { userId: 'threat_u3', username: 'u/harassment_ring_12', classification: 'Harassment Actor', risk: 91, communities: ['r/worldnews', 'r/politics', 'r/gaming'], pattern: 'Targeted attacks', action: 'Escalate' },
  { userId: 'threat_u4', username: 'u/vote_manip_bot', classification: 'Vote Manipulator', risk: 86, communities: ['r/gaming', 'r/technology', 'r/politics', 'r/science'], pattern: 'Coordinated voting', action: 'Shadowban' },
  { userId: 'threat_u5', username: 'u/throwaway_raid_99', classification: 'Raid Participant', risk: 82, communities: ['r/gaming', 'r/AskReddit'], pattern: 'Inflammatory posting', action: 'Ban' },
]

const seedThreatData = async ({ force = false } = {}) => {
  const alertCount = await ThreatAlert.countDocuments()
  if (alertCount >= 5 && !force) {
    return { seeded: false, message: 'Threat data already exists', alertCount }
  }

  if (force) {
    await Promise.all([
      ThreatAlert.deleteMany({}),
      RaidDetectionLog.deleteMany({}),
      SuspiciousUser.deleteMany({}),
      ThreatActivityTimeline.deleteMany({}),
    ])
  }

  const now = Date.now()

  for (let i = 0; i < SEED_ALERTS.length; i++) {
    const a = SEED_ALERTS[i]
    const severity = a.severity
    await ThreatAlert.findOneAndUpdate(
      { alertId: `ALERT-SEED-${1000 + i}` },
      {
      alertId: `ALERT-SEED-${1000 + i}`,
      type: a.type,
      title: a.title,
      subreddit: a.subreddit,
      riskScore: a.risk,
      severity,
      impact: a.impact,
      explanation: `Seeded threat alert for ${a.subreddit}`,
      aiSummary: `AI threat analysis: ${a.title} on ${a.subreddit}`,
      recommendations: getModeratorRecommendation({
        severity,
        threatType: a.type,
        raidActive: a.type === 'raid',
        coordinated: true,
      }),
      status: i < 3 ? 'active' : 'monitoring',
      isEmergency: severity === 'Critical',
      detectedAt: new Date(now - (i + 1) * 45000),
      metadata: {
        participantCount: 47,
        patternTemplate: '#RAID-2847',
        accountCount: 23,
        postCount: 156,
        velocityPercent: 340,
      },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
  }

  await RaidDetectionLog.findOneAndUpdate(
    { raidId: 'RAID-SEED-2847' },
    {
    raidId: 'RAID-SEED-2847',
    subreddit: 'r/gaming',
    status: 'active',
    severity: 'Critical',
    riskScore: 94,
    participantCount: 47,
    newAccountRatio: 0.82,
    peakIncomingRate: 124,
    blockedRatio: 0.87,
    durationMinutes: 12,
    patternTemplate: '#RAID-2847',
    isEmergency: true,
    trafficSeries: [
      { time: '0m', incoming: 12, blocked: 10 },
      { time: '2m', incoming: 28, blocked: 24 },
      { time: '4m', incoming: 67, blocked: 58 },
      { time: '6m', incoming: 124, blocked: 108 },
      { time: '8m', incoming: 89, blocked: 82 },
      { time: '10m', incoming: 45, blocked: 44 },
      { time: '12m', incoming: 23, blocked: 23 },
    ],
    heatmap: [
      { zone: 'Posts', intensity: 92 },
      { zone: 'Comments', intensity: 78 },
      { zone: 'Votes', intensity: 65 },
      { zone: 'Reports', intensity: 88 },
      { zone: 'New Users', intensity: 95 },
      { zone: 'Mod Queue', intensity: 72 },
    ],
    flowNodes: [
      { id: 'source', label: 'External Coordination', x: 0 },
      { id: 'accounts', label: '47 Raid Accounts', x: 1 },
      { id: 'posts', label: 'Mass Posting', x: 2 },
      { id: 'target', label: 'r/gaming', x: 3 },
    ],
    recommendations: ['Lock Thread', 'Enable Slow Mode', 'Alert Moderators'],
    startedAt: new Date(now - 720000),
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  )

  await RaidDetectionLog.findOneAndUpdate(
    { raidId: 'RAID-SEED-2912' },
    {
      raidId: 'RAID-SEED-2912',
      subreddit: 'r/worldnews',
      status: 'contained',
      severity: 'Severe',
      riskScore: 81,
      participantCount: 28,
      peakIncomingRate: 78,
      blockedRatio: 0.91,
      durationMinutes: 8,
      patternTemplate: '#RAID-2912',
      startedAt: new Date(now - 3600000),
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  )

  for (const u of SEED_USERS) {
    await SuspiciousUser.findOneAndUpdate(
      { userId: u.userId },
      {
        ...u,
        riskScore: u.risk,
        severity: u.risk >= 90 ? 'Critical' : u.risk >= 80 ? 'Severe' : 'High',
        behaviorFlags: ['velocity_anomaly', 'pattern_match'],
        activityCount: 50 + Math.floor(Math.random() * 100),
        avgToxicity: 0.5 + Math.random() * 0.4,
        avgSpam: Math.random() * 0.6,
        recommendedAction: u.action,
        lastActivityAt: new Date(now - Math.random() * 3600000),
        isActive: true,
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    )
  }

  const timelineEvents = [
    { eventType: 'raid', label: 'Raid spike', value: 94 },
    { eventType: 'spam', label: 'Spam wave', value: 78 },
    { eventType: 'toxicity_spike', label: 'Toxicity surge', value: 85 },
    { eventType: 'harassment', label: 'Harassment cluster', value: 72 },
  ]

  for (let h = 0; h < 24; h += 4) {
    for (const ev of timelineEvents) {
      const ts = new Date()
      ts.setHours(h, 0, 0, 0)
      await ThreatActivityTimeline.create({
        subreddit: SUBREDDITS[h % SUBREDDITS.length],
        eventType: ev.eventType,
        label: ev.label,
        timestamp: ts,
        value: ev.value + Math.floor(Math.random() * 15),
        severity: ev.value >= 85 ? 'Critical' : 'High',
        count: 5 + Math.floor(Math.random() * 30),
      })
    }
  }

  return { seeded: true, alerts: SEED_ALERTS.length, users: SEED_USERS.length }
}

module.exports = { seedThreatData, SUBREDDITS }
