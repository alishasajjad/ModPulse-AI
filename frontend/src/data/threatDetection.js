import {
  AlertTriangle,
  Crosshair,
  Globe,
  Network,
  Radar,
  Shield,
  ShieldAlert,
  Skull,
  Target,
  Users,
  Zap,
} from 'lucide-react'

const spark = (base, variance = 8) =>
  Array.from({ length: 12 }, (_, i) => ({
    v: Math.max(0, Math.round(base + Math.sin(i * 0.8) * variance + Math.cos(i * 0.5) * 2)),
  }))

export const threatMetrics = [
  { id: 'raids', label: 'Active Raid Attempts', value: 7, change: 12.5, trend: 'up', status: 'critical', icon: ShieldAlert, sparkline: spark(6, 3), invertTrend: true },
  { id: 'spam', label: 'Coordinated Spam Campaigns', value: 14, change: 8.2, trend: 'up', status: 'elevated', icon: Zap, sparkline: spark(12, 4), invertTrend: true },
  { id: 'suspicious', label: 'Suspicious Users Detected', value: 234, change: 15.4, trend: 'up', status: 'warning', icon: Users, sparkline: spark(210, 25), invertTrend: true },
  { id: 'level', label: 'Community Threat Level', value: 68, suffix: '/100', change: -4.2, trend: 'down', status: 'elevated', icon: Crosshair, sparkline: spark(72, 8), invertTrend: true },
  { id: 'abuse', label: 'Abuse Pattern Matches', value: 89, change: 6.1, trend: 'up', status: 'active', icon: Skull, sparkline: spark(82, 10), invertTrend: true },
  { id: 'communities', label: 'High Risk Communities', value: 4, change: 0, trend: 'up', status: 'warning', icon: Globe, sparkline: spark(4, 1), invertTrend: true },
  { id: 'accuracy', label: 'AI Threat Accuracy', value: 96.4, suffix: '%', change: 1.1, trend: 'up', status: 'optimal', icon: Target, sparkline: spark(95, 2) },
  { id: 'incidents', label: 'Live Incident Count', value: 23, change: -18.2, trend: 'down', status: 'active', icon: AlertTriangle, sparkline: spark(28, 6), invertTrend: true },
]

export const threatFeed = [
  { id: 1, type: 'raid', title: 'Coordinated raid inbound', subreddit: 'r/gaming', risk: 94, severity: 'critical', impact: 'severe', time: Date.now() - 8000, explanation: '47 new accounts posting inflammatory content within 4-minute window. Pattern matches raid template #RAID-2847.' },
  { id: 2, type: 'spam', title: 'Spam campaign detected', subreddit: 'r/technology', risk: 88, severity: 'high', impact: 'high', time: Date.now() - 45000, explanation: 'Crypto scam cluster with 23 linked accounts. Duplicate content across 156 posts.' },
  { id: 3, type: 'bot', title: 'Bot activity spike', subreddit: 'r/AskReddit', risk: 76, severity: 'high', impact: 'medium', time: Date.now() - 120000, explanation: 'Posting velocity 340% above baseline. 89 accounts show bot-like timing signatures.' },
  { id: 4, type: 'harassment', title: 'Harassment campaign active', subreddit: 'r/worldnews', risk: 91, severity: 'critical', impact: 'severe', time: Date.now() - 180000, explanation: 'Targeted harassment of 12 users. Cross-subreddit coordination detected.' },
  { id: 5, type: 'mass-report', title: 'Mass reporting attack', subreddit: 'r/politics', risk: 72, severity: 'medium', impact: 'medium', time: Date.now() - 240000, explanation: '312 false reports against mod team accounts in 20 minutes.' },
  { id: 6, type: 'instability', title: 'Community instability event', subreddit: 'r/science', risk: 65, severity: 'medium', impact: 'medium', time: Date.now() - 300000, explanation: 'Toxicity velocity +280%. Thread lock recommended within 15 minutes.' },
  { id: 7, type: 'suspicious', title: 'Suspicious user cluster', subreddit: 'r/gaming', risk: 58, severity: 'low', impact: 'low', time: Date.now() - 420000, explanation: '8 accounts with shared IP ranges and identical posting patterns.' },
]

export const feedTypeConfig = {
  raid: { icon: ShieldAlert, color: 'text-danger', bg: 'bg-danger/15' },
  spam: { icon: Zap, color: 'text-warning', bg: 'bg-warning/15' },
  bot: { icon: Network, color: 'text-info', bg: 'bg-info/15' },
  harassment: { icon: Skull, color: 'text-danger', bg: 'bg-danger/15' },
  'mass-report': { icon: AlertTriangle, color: 'text-reddit', bg: 'bg-reddit-soft' },
  instability: { icon: Globe, color: 'text-warning', bg: 'bg-warning/15' },
  suspicious: { icon: Users, color: 'text-pulse-silver', bg: 'bg-pulse-elevated' },
}

export const raidTraffic = [
  { time: '0m', incoming: 12, blocked: 10 },
  { time: '2m', incoming: 28, blocked: 24 },
  { time: '4m', incoming: 67, blocked: 58 },
  { time: '6m', incoming: 124, blocked: 108 },
  { time: '8m', incoming: 89, blocked: 82 },
  { time: '10m', incoming: 45, blocked: 44 },
  { time: '12m', incoming: 23, blocked: 23 },
]

export const raidHeatmap = [
  { zone: 'Posts', intensity: 92 },
  { zone: 'Comments', intensity: 78 },
  { zone: 'Votes', intensity: 65 },
  { zone: 'Reports', intensity: 88 },
  { zone: 'New Users', intensity: 95 },
  { zone: 'Mod Queue', intensity: 72 },
]

export const raidFlowNodes = [
  { id: 'source', label: 'External Coordination', x: 0 },
  { id: 'accounts', label: '47 Raid Accounts', x: 1 },
  { id: 'posts', label: 'Mass Posting', x: 2 },
  { id: 'target', label: 'r/gaming', x: 3 },
]

export const suspiciousActivity = [
  { id: 1, type: 'Rapid Posting', count: 89, severity: 'high', detail: '12 users exceeding 20 posts/hour threshold' },
  { id: 2, type: 'Bot-Like Behavior', count: 156, severity: 'high', detail: 'Identical timing intervals detected across accounts' },
  { id: 3, type: 'Engagement Anomaly', count: 34, severity: 'medium', detail: 'Upvote velocity 450% above 7-day average' },
  { id: 4, type: 'Comment Burst', count: 234, severity: 'critical', detail: 'Mass comment flood in r/worldnews thread' },
  { id: 5, type: 'Vote Manipulation', count: 67, severity: 'high', detail: 'Coordinated downvote ring on mod announcements' },
  { id: 6, type: 'Behavior Anomaly', count: 45, severity: 'medium', detail: 'Account age < 24h with high-karma posts' },
]

export const spamClusters = [
  { id: 1, name: 'Crypto Scam Network', accounts: 47, links: 156, confidence: 98, subreddits: 8 },
  { id: 2, name: 'Replica Spam Ring', accounts: 23, links: 89, confidence: 94, subreddits: 5 },
  { id: 3, name: 'OnlyFans Bot Cluster', accounts: 31, links: 124, confidence: 96, subreddits: 12 },
]

export const spamPropagation = [
  { hour: '6h', spread: 12 },
  { hour: '5h', spread: 28 },
  { hour: '4h', spread: 45 },
  { hour: '3h', spread: 78 },
  { hour: '2h', spread: 120 },
  { hour: '1h', spread: 89 },
  { hour: 'now', spread: 34 },
]

export const abusePatterns = [
  { pattern: 'Harassment Escalation', matches: 34, trend: 'up', severity: 'critical' },
  { pattern: 'Brigading', matches: 12, trend: 'up', severity: 'high' },
  { pattern: 'Toxicity Cascade', matches: 56, trend: 'stable', severity: 'high' },
  { pattern: 'Repeat Offender Network', matches: 23, trend: 'up', severity: 'medium' },
  { pattern: 'Community Destabilization', matches: 8, trend: 'down', severity: 'critical' },
]

export const abuseTimeline = [
  { time: '00:00', harassment: 12, brigading: 5, toxicity: 28 },
  { time: '04:00', harassment: 8, brigading: 3, toxicity: 18 },
  { time: '08:00', harassment: 22, brigading: 12, toxicity: 45 },
  { time: '12:00', harassment: 34, brigading: 18, toxicity: 62 },
  { time: '16:00', harassment: 28, brigading: 15, toxicity: 55 },
  { time: '20:00', harassment: 45, brigading: 22, toxicity: 78 },
  { time: '23:59', harassment: 32, brigading: 14, toxicity: 52 },
]

export const threatRadarData = [
  { subject: 'Spam Activity', value: 85, fullMark: 100 },
  { subject: 'Toxicity Escalation', value: 72, fullMark: 100 },
  { subject: 'Raid Probability', value: 68, fullMark: 100 },
  { subject: 'Instability', value: 58, fullMark: 100 },
  { subject: 'Suspicious Traffic', value: 78, fullMark: 100 },
  { subject: 'Abuse Patterns', value: 65, fullMark: 100 },
]

export const highRiskUsers = [
  { user: 'u/raid_coordinator_x', classification: 'Raid Organizer', risk: 97, communities: 5, pattern: 'Mass account creation', lastActivity: '2m ago', action: 'Permanent ban' },
  { user: 'u/spam_network_47', classification: 'Spam Bot', risk: 94, communities: 8, pattern: 'Duplicate content', lastActivity: '8m ago', action: 'Network ban' },
  { user: 'u/harassment_ring_12', classification: 'Harassment Actor', risk: 91, communities: 3, pattern: 'Targeted attacks', lastActivity: '15m ago', action: 'Escalate' },
  { user: 'u/vote_manip_bot', classification: 'Vote Manipulator', risk: 86, communities: 4, pattern: 'Coordinated voting', lastActivity: '32m ago', action: 'Shadowban' },
  { user: 'u/throwaway_raid_99', classification: 'Raid Participant', risk: 82, communities: 2, pattern: 'Inflammatory posting', lastActivity: '1h ago', action: 'Ban' },
]

export const stabilityData = {
  index: 72,
  volatility: 34,
  toxicitySpike: true,
  timeline: [
    { time: 'Mon', stability: 88, risk: 22 },
    { time: 'Tue', stability: 85, risk: 28 },
    { time: 'Wed', stability: 78, risk: 35 },
    { time: 'Thu', stability: 72, risk: 42 },
    { time: 'Fri', stability: 68, risk: 48 },
    { time: 'Sat', stability: 62, risk: 58 },
    { time: 'Sun', stability: 70, risk: 45 },
  ],
  predictions: [
    { label: 'Raid risk (24h)', probability: 73, severity: 'high' },
    { label: 'Spam wave (48h)', probability: 58, severity: 'medium' },
    { label: 'Stability recovery', probability: 82, severity: 'low' },
  ],
}

export const threatMapZones = [
  { name: 'r/gaming', threats: 12, x: 20, y: 30 },
  { name: 'r/worldnews', threats: 9, x: 55, y: 25 },
  { name: 'r/technology', threats: 7, x: 75, y: 45 },
  { name: 'r/AskReddit', threats: 5, x: 40, y: 60 },
  { name: 'r/politics', threats: 11, x: 65, y: 70 },
  { name: 'r/science', threats: 3, x: 25, y: 75 },
]

export const severityGlow = {
  critical: 'border-danger/50 shadow-[0_0_28px_rgba(239,68,68,0.3)]',
  high: 'border-reddit/50 shadow-[0_0_24px_rgba(255,69,0,0.25)]',
  medium: 'border-warning/40 shadow-[0_0_16px_rgba(234,179,8,0.15)]',
  low: 'border-pulse-border',
}
