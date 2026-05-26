const ToxicityTimeline = require('../models/ToxicityTimeline')
const ActivityMetrics = require('../models/ActivityMetrics')
const ModeratorPerformance = require('../models/ModeratorPerformance')
const CommunityGrowth = require('../models/CommunityGrowth')
const TrendAnalytics = require('../models/TrendAnalytics')
const AIAnalyticsInsight = require('../models/AIAnalyticsInsight')
const { SEED_MODERATORS } = require('./analyticsModeratorService')

const SUBREDDITS = ['r/gaming', 'r/technology', 'r/worldnews', 'r/AskReddit', 'r/politics', 'r/science']

const seedAnalyticsData = async ({ force = false } = {}) => {
  const count = await ToxicityTimeline.countDocuments()
  if (count >= 10 && !force) {
    return { seeded: false, message: 'Analytics data exists', count }
  }

  if (force) {
    await Promise.all([
      ToxicityTimeline.deleteMany({}),
      ActivityMetrics.deleteMany({}),
      ModeratorPerformance.deleteMany({}),
      CommunityGrowth.deleteMany({}),
      TrendAnalytics.deleteMany({}),
      AIAnalyticsInsight.deleteMany({}),
    ])
  }

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  for (let i = 0; i < days.length; i++) {
    await ToxicityTimeline.create({
      subreddit: SUBREDDITS[i % SUBREDDITS.length],
      periodLabel: days[i],
      timestamp: new Date(Date.now() - (6 - i) * 86400000),
      toxicity: 18 + i * 4 + Math.floor(Math.random() * 10),
      afterMod: 12 + i * 2,
      risk: 22 + i * 6,
      intensity: 30 + i * 8,
    })
  }

  const hours = ['12a', '3a', '6a', '9a', '12p', '3p', '6p', '9p']
  for (const h of hours) {
    await ActivityMetrics.create({
      subreddit: 'all',
      period: 'hourly',
      label: h,
      timestamp: new Date(),
      volume: 40 + Math.floor(Math.random() * 140),
      latency: 38 + Math.floor(Math.random() * 40),
      uptime: 99.8 + Math.random() * 0.2,
    })
  }

  for (let i = 0; i < SEED_MODERATORS.length; i++) {
    const m = SEED_MODERATORS[i]
    await ModeratorPerformance.create({
      moderatorId: `mod_analytics_${i}`,
      moderatorName: m.name,
      period: 'weekly',
      periodStart: new Date(),
      actions: m.actions,
      responseMin: m.responseMin,
      efficiency: m.efficiency,
      accuracyRate: 0.92 + i * 0.015,
      subreddits: SUBREDDITS.slice(0, 3),
    })
  }

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May']
  const users = [124000, 128000, 132000, 138000, 145000]
  for (let i = 0; i < months.length; i++) {
    await CommunityGrowth.create({
      subreddit: 'all',
      month: months[i],
      users: users[i],
      engagement: 4.2 + i * 0.15,
      growthRate: 3 + i * 0.5,
      timestamp: new Date(2026, i, 1),
    })
  }

  const metricTypes = ['toxicity', 'spam', 'threat', 'engagement', 'moderation']
  for (const mt of metricTypes) {
    await TrendAnalytics.create({
      subreddit: 'all',
      metricType: mt,
      range: '7d',
      periodLabel: 'W7',
      value: 20 + Math.random() * 60,
      previousValue: 25 + Math.random() * 50,
      changePercent: -5 + Math.random() * 20,
      direction: Math.random() > 0.5 ? 'down' : 'up',
      forecast: [22, 20, 18],
    })
  }

  await AIAnalyticsInsight.findOneAndUpdate(
    { insightId: 'AIN-SEED-1' },
    {
      insightId: 'AIN-SEED-1',
      category: 'toxicity',
      title: 'Weekly Toxicity Report',
      summary: 'Toxicity decreased 12% week-over-week after increased auto-moderation deployment.',
      severity: 'info',
      highlights: ['r/gaming improved 18%', 'r/worldnews still elevated'],
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  )

  return { seeded: true, timelines: days.length, moderators: SEED_MODERATORS.length }
}

module.exports = { seedAnalyticsData, SUBREDDITS }
