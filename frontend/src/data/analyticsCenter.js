import {
  Activity,
  BarChart3,
  Brain,
  Gauge,
  Shield,
  Target,
  TrendingDown,
  Users,
} from 'lucide-react'

const spark = (base, variance = 8) =>
  Array.from({ length: 12 }, (_, i) => ({
    v: Math.max(0, Math.round(base + Math.sin(i * 0.8) * variance + Math.cos(i * 0.5) * 2)),
  }))

export const analyticsMetrics = [
  { id: 'actions', label: 'Total Moderation Actions', value: 12847, change: 14.2, trend: 'up', status: 'active', accent: 'reddit', icon: BarChart3, sparkline: spark(12000, 800) },
  { id: 'accuracy', label: 'AI Accuracy Trend', value: 97.4, suffix: '%', change: 1.8, trend: 'up', status: 'optimal', accent: 'info', icon: Brain, sparkline: spark(96, 2) },
  { id: 'toxicity', label: 'Toxicity Reduction Rate', value: 34.2, suffix: '%', change: 8.4, trend: 'up', status: 'healthy', accent: 'success', icon: TrendingDown, sparkline: spark(28, 5) },
  { id: 'spam', label: 'Spam Prevention Rate', value: 99.1, suffix: '%', change: 0.6, trend: 'up', status: 'optimal', accent: 'success', icon: Shield, sparkline: spark(98, 1) },
  { id: 'growth', label: 'Community Growth Score', value: 82, suffix: '/100', change: 5.2, trend: 'up', status: 'positive', accent: 'info', icon: Users, sparkline: spark(78, 6) },
  { id: 'engagement', label: 'Engagement Quality Index', value: 74.6, suffix: '%', change: 3.1, trend: 'up', status: 'active', accent: 'reddit', icon: Activity, sparkline: spark(72, 4) },
  { id: 'efficiency', label: 'Moderator Efficiency Score', value: 91.2, suffix: '%', change: 4.5, trend: 'up', status: 'optimal', accent: 'success', icon: Target, sparkline: spark(88, 3) },
  { id: 'uptime', label: 'System Performance Uptime', value: 99.97, suffix: '%', change: 0.02, trend: 'up', status: 'stable', accent: 'info', icon: Gauge, sparkline: spark(99, 0.5) },
]

export const dailyModeration = [
  { day: 'Mon', actions: 1840, auto: 1420, manual: 420 },
  { day: 'Tue', actions: 1620, auto: 1280, manual: 340 },
  { day: 'Wed', actions: 2100, auto: 1680, manual: 420 },
  { day: 'Thu', actions: 1980, auto: 1560, manual: 420 },
  { day: 'Fri', actions: 2450, auto: 1920, manual: 530 },
  { day: 'Sat', actions: 1340, auto: 1080, manual: 260 },
  { day: 'Sun', actions: 1180, auto: 940, manual: 240 },
]

export const decisionBreakdown = [
  { name: 'Remove', value: 42, fill: '#ef4444' },
  { name: 'Warn', value: 22, fill: '#eab308' },
  { name: 'Mute', value: 18, fill: '#3b82f6' },
  { name: 'Ban', value: 12, fill: '#ff4500' },
  { name: 'Ignore', value: 6, fill: '#6b7280' },
]

export const peakActivity = [
  { hour: '12a', volume: 45 },
  { hour: '3a', volume: 22 },
  { hour: '6a', volume: 38 },
  { hour: '9a', volume: 89 },
  { hour: '12p', volume: 156 },
  { hour: '3p', volume: 134 },
  { hour: '6p', volume: 178 },
  { hour: '9p', volume: 145 },
]

export const toxicityTrend = [
  { date: 'W1', toxicity: 28, afterMod: 22 },
  { date: 'W2', toxicity: 26, afterMod: 18 },
  { date: 'W3', toxicity: 32, afterMod: 20 },
  { date: 'W4', toxicity: 24, afterMod: 16 },
  { date: 'W5', toxicity: 22, afterMod: 14 },
  { date: 'W6', toxicity: 20, afterMod: 12 },
  { date: 'W7', toxicity: 18, afterMod: 11 },
]

export const toxicityByCommunity = [
  { community: 'r/science', before: 12, after: 8 },
  { community: 'r/technology', before: 18, after: 12 },
  { community: 'r/gaming', before: 28, after: 18 },
  { community: 'r/worldnews', before: 32, after: 22 },
  { community: 'r/politics', before: 38, after: 26 },
]

export const aiPerformance = [
  { week: 'W1', accuracy: 95.2, falsePos: 3.2, falseNeg: 1.6 },
  { week: 'W2', accuracy: 96.1, falsePos: 2.8, falseNeg: 1.4 },
  { week: 'W3', accuracy: 96.8, falsePos: 2.4, falseNeg: 1.2 },
  { week: 'W4', accuracy: 97.2, falsePos: 2.1, falseNeg: 1.0 },
  { week: 'W5', accuracy: 97.4, falsePos: 1.9, falseNeg: 0.9 },
]

export const modelConfidence = [
  { range: '90-100%', count: 68 },
  { range: '80-89%', count: 22 },
  { range: '70-79%', count: 8 },
  { range: '<70%', count: 2 },
]

export const communityGrowth = [
  { month: 'Jan', users: 124000, engagement: 4.2 },
  { month: 'Feb', users: 128000, engagement: 4.4 },
  { month: 'Mar', users: 132000, engagement: 4.5 },
  { month: 'Apr', users: 138000, engagement: 4.6 },
  { month: 'May', users: 145000, engagement: 4.8 },
]

export const engagementRatio = [
  { week: 'W1', healthy: 72, toxic: 28 },
  { week: 'W2', healthy: 75, toxic: 25 },
  { week: 'W3', healthy: 78, toxic: 22 },
  { week: 'W4', healthy: 76, toxic: 24 },
  { week: 'W5', healthy: 80, toxic: 20 },
]

export const participationFunnel = [
  { stage: 'Visitors', value: 450000 },
  { stage: 'Registered', value: 145000 },
  { stage: 'Active', value: 42000 },
  { stage: 'Contributors', value: 12400 },
  { stage: 'Power Users', value: 890 },
]

export const moderatorPerformance = [
  { name: 'u/ModTeamLead', actions: 1240, responseMin: 1.2, efficiency: 96 },
  { name: 'u/AutoModPrime', actions: 3840, responseMin: 0.1, efficiency: 99 },
  { name: 'u/SeniorMod_Alex', actions: 890, responseMin: 2.8, efficiency: 88 },
  { name: 'u/NightShift_Mod', actions: 620, responseMin: 4.1, efficiency: 82 },
  { name: 'u/WeekendMod', actions: 445, responseMin: 3.2, efficiency: 85 },
]

export const workloadHeatmap = [
  { day: 'Mon', h6: 12, h12: 45, h18: 78, h24: 34 },
  { day: 'Tue', h6: 10, h12: 42, h18: 72, h24: 30 },
  { day: 'Wed', h6: 14, h12: 48, h18: 85, h24: 38 },
  { day: 'Thu', h6: 11, h12: 44, h18: 80, h24: 35 },
  { day: 'Fri', h6: 18, h12: 56, h18: 92, h24: 48 },
  { day: 'Sat', h6: 22, h12: 62, h18: 88, h24: 52 },
  { day: 'Sun', h6: 16, h12: 50, h18: 70, h24: 40 },
]

export const systemPerformance = [
  { time: '00:00', latency: 42, uptime: 100 },
  { time: '04:00', latency: 38, uptime: 100 },
  { time: '08:00', latency: 56, uptime: 99.9 },
  { time: '12:00', latency: 78, uptime: 99.8 },
  { time: '16:00', latency: 65, uptime: 99.9 },
  { time: '20:00', latency: 52, uptime: 100 },
  { time: '23:59', latency: 45, uptime: 100 },
]

export const loadDistribution = [
  { service: 'Toxicity API', load: 34 },
  { service: 'Spam Detection', load: 28 },
  { service: 'Sentiment', load: 18 },
  { service: 'Threat Intel', load: 12 },
  { service: 'Reports', load: 8 },
]

export const comparativeInsights = [
  { metric: 'Moderation Actions', thisWeek: 12847, lastWeek: 11240, change: 14.2 },
  { metric: 'AI Accuracy', thisWeek: 97.4, lastWeek: 96.1, change: 1.4 },
  { metric: 'Toxicity Rate', thisWeek: 18, lastWeek: 24, change: -25 },
  { metric: 'Response Time', thisWeek: 1.2, lastWeek: 1.8, change: -33 },
  { metric: 'Auto-Actions %', thisWeek: 78, lastWeek: 72, change: 8.3 },
]

export const comparativeRadar = [
  { subject: 'Accuracy', before: 92, after: 97 },
  { subject: 'Speed', before: 75, after: 88 },
  { subject: 'Coverage', before: 80, after: 94 },
  { subject: 'Efficiency', before: 70, after: 91 },
  { subject: 'Satisfaction', before: 78, after: 89 },
  { subject: 'Uptime', before: 99.5, after: 99.97 },
]

export const timeRangeLabels = {
  '24h': { label: 'Last 24 Hours', multiplier: 1 },
  '7d': { label: 'Last 7 Days', multiplier: 1 },
  '30d': { label: 'Last 30 Days', multiplier: 1 },
}
