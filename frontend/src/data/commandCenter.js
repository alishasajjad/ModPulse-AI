import {
  Activity,
  AlertTriangle,
  Brain,
  Heart,
  Shield,
  ShieldAlert,
  Skull,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'

const spark = (base, variance = 8) =>
  Array.from({ length: 12 }, (_, i) => ({
    v: Math.max(0, Math.round(base + Math.sin(i * 0.8) * variance + Math.cos(i * 0.5) * 2)),
  }))

export const commandMetrics = [
  {
    id: 'health',
    label: 'Community Health Score',
    value: 94.2,
    suffix: '%',
    change: 2.4,
    trend: 'up',
    status: 'healthy',
    icon: Heart,
    sparkline: spark(94, 3),
  },
  {
    id: 'accuracy',
    label: 'AI Moderation Accuracy',
    value: 97.8,
    suffix: '%',
    change: 1.2,
    trend: 'up',
    status: 'optimal',
    icon: Brain,
    sparkline: spark(97, 2),
  },
  {
    id: 'toxicity',
    label: 'Toxicity Detection Rate',
    value: 89.4,
    suffix: '%',
    change: 4.8,
    trend: 'up',
    status: 'active',
    icon: Skull,
    sparkline: spark(85, 5),
  },
  {
    id: 'spam',
    label: 'Spam Detection Rate',
    value: 99.1,
    suffix: '%',
    change: 0.6,
    trend: 'up',
    status: 'optimal',
    icon: Zap,
    sparkline: spark(98, 1),
  },
  {
    id: 'threats',
    label: 'Active Threat Alerts',
    value: 23,
    change: -15.3,
    trend: 'down',
    status: 'warning',
    icon: AlertTriangle,
    sparkline: spark(28, 6),
  },
  {
    id: 'risk-users',
    label: 'High Risk Users',
    value: 156,
    change: 8.4,
    trend: 'up',
    status: 'elevated',
    icon: Users,
    sparkline: spark(140, 12),
  },
  {
    id: 'suspicious',
    label: 'Suspicious Activity Score',
    value: 34,
    suffix: '/100',
    change: -5.2,
    trend: 'down',
    status: 'improving',
    icon: ShieldAlert,
    sparkline: spark(40, 8),
  },
  {
    id: 'stability',
    label: 'Community Stability Index',
    value: 88,
    suffix: '%',
    change: 3.1,
    trend: 'up',
    status: 'stable',
    icon: Activity,
    sparkline: spark(85, 4),
  },
]

export const liveFeed = [
  { id: 1, type: 'toxic', title: 'Toxic comment detected', detail: 'u/throwaway_92x — hate speech pattern', subreddit: 'r/gaming', time: Date.now() - 12000, severity: 'high' },
  { id: 2, type: 'spam', title: 'Spam removal executed', detail: 'Crypto scam link cluster — 14 posts removed', subreddit: 'r/technology', time: Date.now() - 45000, severity: 'medium' },
  { id: 3, type: 'raid', title: 'Raid alert triggered', detail: '47 new accounts posting in 3 min window', subreddit: 'r/worldnews', time: Date.now() - 89000, severity: 'critical' },
  { id: 4, type: 'warn', title: 'User warning issued', detail: 'u/drama_king_44 — repeated rule violations', subreddit: 'r/AskReddit', time: Date.now() - 120000, severity: 'medium' },
  { id: 5, type: 'ai', title: 'AI auto-intervention', detail: 'Thread locked — misinformation velocity spike', subreddit: 'r/science', time: Date.now() - 180000, severity: 'high' },
  { id: 6, type: 'mod', title: 'Moderator action', detail: 'u/ModTeamLead — permanent ban (ban evasion)', subreddit: 'r/gaming', time: Date.now() - 240000, severity: 'low' },
  { id: 7, type: 'toxic', title: 'Toxic comment detected', detail: 'u/anonymous_troll — harassment score 0.94', subreddit: 'r/politics', time: Date.now() - 300000, severity: 'high' },
  { id: 8, type: 'spam', title: 'Spam removal executed', detail: 'OnlyFans promotion bot network neutralized', subreddit: 'r/AskReddit', time: Date.now() - 360000, severity: 'medium' },
]

export const toxicityHeatmap = [
  { hour: '12a', mon: 12, tue: 8, wed: 15, thu: 22, fri: 18, sat: 45, sun: 38 },
  { hour: '2a', mon: 5, tue: 4, wed: 6, thu: 8, fri: 12, sat: 28, sun: 22 },
  { hour: '4a', mon: 3, tue: 2, wed: 4, thu: 5, fri: 8, sat: 15, sun: 12 },
  { hour: '6a', mon: 8, tue: 10, wed: 12, thu: 14, fri: 16, sat: 20, sun: 18 },
  { hour: '8a', mon: 25, tue: 28, wed: 32, thu: 35, fri: 40, sat: 35, sun: 30 },
  { hour: '10a', mon: 42, tue: 45, wed: 48, thu: 52, fri: 55, sat: 50, sun: 45 },
  { hour: '12p', mon: 55, tue: 58, wed: 62, thu: 68, fri: 72, sat: 65, sun: 58 },
  { hour: '2p', mon: 48, tue: 52, wed: 55, thu: 60, fri: 65, sat: 70, sun: 62 },
  { hour: '4p', mon: 52, tue: 55, wed: 58, thu: 62, fri: 68, sat: 75, sun: 68 },
  { hour: '6p', mon: 65, tue: 68, wed: 72, thu: 78, fri: 85, sat: 92, sun: 88 },
  { hour: '8p', mon: 72, tue: 75, wed: 78, thu: 82, fri: 88, sat: 95, sun: 90 },
  { hour: '10p', mon: 58, tue: 62, wed: 65, thu: 70, fri: 75, sat: 85, sun: 78 },
]

export const heatmapDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
export const heatmapDayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const sentimentTimeline = [
  { time: '00:00', positive: 72, toxic: 28, neutral: 45 },
  { time: '04:00', positive: 78, toxic: 22, neutral: 38 },
  { time: '08:00', positive: 65, toxic: 35, neutral: 52 },
  { time: '12:00', positive: 58, toxic: 42, neutral: 68 },
  { time: '16:00', positive: 62, toxic: 38, neutral: 55 },
  { time: '20:00', positive: 55, toxic: 45, neutral: 72 },
  { time: '23:59', positive: 70, toxic: 30, neutral: 48 },
]

export const threatRadarData = [
  { subject: 'Coordinated Spam', value: 78, fullMark: 100 },
  { subject: 'Raid Activity', value: 62, fullMark: 100 },
  { subject: 'Abuse Patterns', value: 45, fullMark: 100 },
  { subject: 'Traffic Spikes', value: 85, fullMark: 100 },
  { subject: 'Ban Evasion', value: 38, fullMark: 100 },
  { subject: 'Vote Manip.', value: 52, fullMark: 100 },
]

export const threatIncidents = [
  { id: 1, type: 'Coordinated Spam', subreddit: 'r/technology', risk: 92, accounts: 47, status: 'critical' },
  { id: 2, type: 'Raid Activity', subreddit: 'r/worldnews', risk: 78, accounts: 23, status: 'high' },
  { id: 3, type: 'Abuse Pattern', subreddit: 'r/gaming', risk: 65, accounts: 8, status: 'high' },
  { id: 4, type: 'Traffic Spike', subreddit: 'r/AskReddit', risk: 54, accounts: 156, status: 'medium' },
]

export const aiInsights = [
  {
    id: 1,
    type: 'warning',
    title: 'Escalation risk in r/worldnews',
    body: 'Toxicity velocity increased 340% in the last 2 hours. Recommend increasing AI sensitivity and alerting human mods.',
    action: 'Increase monitoring',
    risk: 'high',
  },
  {
    id: 2,
    type: 'recommendation',
    title: 'Auto-intervention opportunity',
    body: 'Spam pattern matches known crypto scam template (confidence 98.2%). Enable auto-remove for matching URLs.',
    action: 'Enable auto-remove',
    risk: 'medium',
  },
  {
    id: 3,
    type: 'prediction',
    title: 'Weekend raid probability',
    body: 'Historical data suggests 73% chance of coordinated activity Saturday 6–10 PM across gaming subreddits.',
    action: 'Pre-deploy defenses',
    risk: 'medium',
  },
  {
    id: 4,
    type: 'success',
    title: 'Community stabilizing',
    body: 'r/science health score improved 8 points after implementing stricter automod rules last week.',
    action: 'View report',
    risk: 'low',
  },
]

export const toxicComments = [
  { id: 1, user: 'u/throwaway_92x', snippet: 'You people are all [redacted] and should...', toxicity: 0.94, aiRisk: 0.91, community: 'r/gaming', action: 'Remove' },
  { id: 2, user: 'u/drama_king_44', snippet: 'Kill yourself you worthless...', toxicity: 0.98, aiRisk: 0.96, community: 'r/AskReddit', action: 'Ban' },
  { id: 3, user: 'u/crypto_shill_99', snippet: 'DM me for guaranteed 1000x returns...', toxicity: 0.72, aiRisk: 0.88, community: 'r/technology', action: 'Remove' },
  { id: 4, user: 'u/anonymous_troll', snippet: 'I hope something bad happens to your...', toxicity: 0.89, aiRisk: 0.85, community: 'r/politics', action: 'Warn' },
  { id: 5, user: 'u/spam_bot_847', snippet: 'Check out my OnlyFans link in bio...', toxicity: 0.45, aiRisk: 0.92, community: 'r/gaming', action: 'Remove' },
  { id: 6, user: 'u/edgy_poster_12', snippet: 'This entire subreddit is trash because...', toxicity: 0.68, aiRisk: 0.62, community: 'r/worldnews', action: 'Mute' },
]

export const moderatorStats = [
  { name: 'u/ModTeamLead', actions: 342, responseTime: '1.2m', efficiency: 96, workload: 78 },
  { name: 'u/AutoModPrime', actions: 891, responseTime: '0.3s', efficiency: 99, workload: 45 },
  { name: 'u/SeniorMod_Alex', actions: 234, responseTime: '2.8m', efficiency: 88, workload: 92 },
  { name: 'u/NightShift_Mod', actions: 156, responseTime: '4.1m', efficiency: 82, workload: 65 },
]

export const engagementData = [
  { day: 'Mon', healthy: 82, toxic: 18, participation: 74 },
  { day: 'Tue', healthy: 85, toxic: 15, participation: 78 },
  { day: 'Wed', healthy: 78, toxic: 22, participation: 81 },
  { day: 'Thu', healthy: 80, toxic: 20, participation: 76 },
  { day: 'Fri', healthy: 72, toxic: 28, participation: 88 },
  { day: 'Sat', healthy: 68, toxic: 32, participation: 92 },
  { day: 'Sun', healthy: 75, toxic: 25, participation: 85 },
]

export const feedTypeConfig = {
  toxic: { icon: Skull, color: 'text-danger', bg: 'bg-danger/15' },
  spam: { icon: Zap, color: 'text-warning', bg: 'bg-warning/15' },
  raid: { icon: ShieldAlert, color: 'text-reddit', bg: 'bg-reddit-soft' },
  warn: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/15' },
  ai: { icon: Sparkles, color: 'text-reddit', bg: 'bg-reddit-soft' },
  mod: { icon: Shield, color: 'text-info', bg: 'bg-info/15' },
}

export const metricStatusVariant = {
  healthy: 'success',
  optimal: 'success',
  active: 'active',
  positive: 'success',
  neutral: 'neutral',
  warning: 'medium',
  elevated: 'high',
  critical: 'critical',
  improving: 'success',
  stable: 'success',
}
