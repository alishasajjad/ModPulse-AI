import {
  AlertOctagon,
  AlertTriangle,
  Bell,
  Bot,
  Flame,
  Info,
  ShieldAlert,
  Skull,
  Swords,
  Users,
  Zap,
} from 'lucide-react'

const spark = (base, variance = 8) =>
  Array.from({ length: 12 }, (_, i) => ({
    v: Math.max(0, Math.round(base + Math.sin(i * 0.8) * variance + Math.cos(i * 0.5) * 2)),
  }))

export const alertMetrics = [
  { id: 'critical', label: 'Critical Alerts', value: 7, change: 15.2, trend: 'up', status: 'critical', severityColor: 'danger', icon: AlertOctagon, sparkline: spark(6, 3), invertTrend: true },
  { id: 'high', label: 'High Priority Incidents', value: 16, change: 8.4, trend: 'up', status: 'elevated', severityColor: 'reddit', icon: AlertTriangle, sparkline: spark(14, 4), invertTrend: true },
  { id: 'medium', label: 'Medium Severity Alerts', value: 28, change: -4.2, trend: 'down', status: 'warning', severityColor: 'warning', icon: Bell, sparkline: spark(30, 5), invertTrend: true },
  { id: 'low', label: 'Low Priority Notifications', value: 45, change: -12.1, trend: 'down', status: 'stable', severityColor: 'success', icon: Info, sparkline: spark(48, 6), invertTrend: true },
  { id: 'raid', label: 'Active Raid Warnings', value: 4, change: 25, trend: 'up', status: 'critical', severityColor: 'danger', icon: Swords, sparkline: spark(3, 2), invertTrend: true },
  { id: 'spam', label: 'Spam Surge Alerts', value: 11, change: 18.6, trend: 'up', status: 'elevated', severityColor: 'reddit', icon: Zap, sparkline: spark(9, 3), invertTrend: true },
  { id: 'users', label: 'High Risk User Alerts', value: 23, change: 6.8, trend: 'up', status: 'warning', severityColor: 'warning', icon: Users, sparkline: spark(20, 5), invertTrend: true },
  { id: 'ai', label: 'AI Generated Warnings', value: 34, change: 2.1, trend: 'up', status: 'active', severityColor: 'info', icon: Bot, sparkline: spark(32, 4) },
]

export const liveAlerts = [
  { id: 1, type: 'raid', title: 'Coordinated raid inbound', community: 'r/gaming', severity: 'critical', risk: 96, escalation: 5, time: Date.now() - 5000, read: false, explanation: '47 accounts posting inflammatory content in 3-minute window. Auto-defense engaged.', action: 'Lock subreddit & alert mods' },
  { id: 2, type: 'spam', title: 'Spam surge detected', community: 'r/technology', severity: 'high', risk: 88, escalation: 4, time: Date.now() - 32000, read: false, explanation: 'Crypto scam cluster — 156 duplicate posts across 8 threads.', action: 'Enable auto-remove filter' },
  { id: 3, type: 'toxic', title: 'Toxicity spike alert', community: 'r/worldnews', severity: 'critical', risk: 91, escalation: 5, time: Date.now() - 78000, read: false, explanation: 'Toxicity velocity +340% in 2 hours. Harassment cluster in comments.', action: 'Escalate to senior mod' },
  { id: 4, type: 'user', title: 'High-risk user activity', community: 'r/politics', severity: 'high', risk: 84, escalation: 3, time: Date.now() - 120000, read: false, explanation: 'u/raid_coordinator_x — 12 violations, raid organizer pattern.', action: 'Permanent ban review' },
  { id: 5, type: 'instability', title: 'Community instability', community: 'r/AskReddit', severity: 'medium', risk: 62, escalation: 2, time: Date.now() - 180000, read: true, explanation: 'Engagement volatility exceeded threshold. Mixed sentiment surge.', action: 'Increase monitoring' },
  { id: 6, type: 'ai', title: 'AI intervention recommended', community: 'r/science', severity: 'medium', risk: 58, escalation: 2, time: Date.now() - 240000, read: true, explanation: 'Thread lock recommended — misinformation velocity spike detected.', action: 'Auto-lock thread' },
  { id: 7, type: 'raid', title: 'Raid partially blocked', community: 'r/gaming', severity: 'high', risk: 72, escalation: 3, time: Date.now() - 300000, read: true, explanation: 'Defense blocked 108/124 incoming posts. Residual threat active.', action: 'Continue monitoring' },
]

export const alertTypeConfig = {
  raid: { icon: Swords, color: 'text-danger', bg: 'bg-danger/15' },
  spam: { icon: Zap, color: 'text-warning', bg: 'bg-warning/15' },
  toxic: { icon: Skull, color: 'text-danger', bg: 'bg-danger/15' },
  user: { icon: Users, color: 'text-reddit', bg: 'bg-reddit-soft' },
  instability: { icon: Flame, color: 'text-warning', bg: 'bg-warning/15' },
  ai: { icon: Bot, color: 'text-info', bg: 'bg-info/15' },
}

export const severityGlow = {
  critical: 'border-danger/50 shadow-[0_0_28px_rgba(239,68,68,0.3)]',
  high: 'border-reddit/40 shadow-[0_0_20px_rgba(255,69,0,0.2)]',
  medium: 'border-warning/35 shadow-[0_0_16px_rgba(234,179,8,0.12)]',
  low: 'border-success/25 shadow-[0_0_12px_rgba(34,197,94,0.08)]',
}

export const raidTimeline = [
  { time: '0m', incoming: 15, blocked: 12, intensity: 25 },
  { time: '2m', incoming: 42, blocked: 38, intensity: 55 },
  { time: '4m', incoming: 89, blocked: 76, intensity: 85 },
  { time: '6m', incoming: 124, blocked: 108, intensity: 98 },
  { time: '8m', incoming: 67, blocked: 65, intensity: 72 },
  { time: '10m', incoming: 28, blocked: 28, intensity: 40 },
]

export const highRiskUsers = [
  { user: 'u/raid_coordinator_x', classification: 'Raid Organizer', risk: 97, anomaly: 'Mass account creation', action: 'Permanent ban', severity: 'critical' },
  { user: 'u/spam_network_47', classification: 'Spam Bot', risk: 94, anomaly: 'Duplicate content burst', action: 'Network ban', severity: 'critical' },
  { user: 'u/harassment_ring_12', classification: 'Repeat Offender', risk: 88, anomaly: 'Targeted harassment', action: 'Escalate', severity: 'high' },
  { user: 'u/vote_manip_bot', classification: 'Vote Manipulator', risk: 82, anomaly: 'Coordinated downvotes', action: 'Shadowban', severity: 'high' },
]

export const spamSurgeData = [
  { time: '10m', detected: 45, blocked: 42 },
  { time: '8m', detected: 78, blocked: 72 },
  { time: '6m', detected: 120, blocked: 115 },
  { time: '4m', detected: 89, blocked: 85 },
  { time: '2m', detected: 56, blocked: 54 },
  { time: 'now', detected: 34, blocked: 34 },
]

export const spamIndicators = [
  { label: 'Coordinated spike', value: 94, status: 'critical' },
  { label: 'Bot activity', value: 87, status: 'high' },
  { label: 'Duplicate content', value: 91, status: 'high' },
  { label: 'Network links', value: 76, status: 'medium' },
]

export const aiAlertIntelligence = [
  { id: 1, title: 'Escalation imminent — r/gaming', summary: '73% probability of full raid escalation within 30 minutes if unaddressed.', action: 'Deploy emergency mod team', risk: 'critical', reasoning: 'Attack intensity peaked at 98%. 16 posts bypassed initial filters.' },
  { id: 2, title: 'Auto-intervention available', summary: 'Spam template #SPAM-2847 matches with 98.2% confidence.', action: 'Enable auto-remove', risk: 'high', reasoning: 'Single rule can neutralize 156 posts across 8 subreddits.' },
  { id: 3, title: 'Toxicity cascade warning', summary: 'r/worldnews thread depth 5 — conflict propagation active.', action: 'Lock thread', risk: 'high', reasoning: 'Historical pattern shows brigading within 2 hours.' },
  { id: 4, title: 'System recovery detected', summary: 'r/science stability improving post-AMA. Alert can be downgraded.', action: 'Mark resolved', risk: 'low', reasoning: 'Toxicity ratio declined 22% over 4 hours.' },
]

export const communityEmergency = [
  { name: 'r/gaming', level: 'critical', risk: 94, alerts: 12 },
  { name: 'r/worldnews', level: 'high', risk: 78, alerts: 8 },
  { name: 'r/technology', level: 'high', risk: 72, alerts: 6 },
  { name: 'r/politics', level: 'medium', risk: 58, alerts: 4 },
  { name: 'r/AskReddit', level: 'medium', risk: 52, alerts: 3 },
  { name: 'r/science', level: 'low', risk: 28, alerts: 1 },
]

export const severityDistribution = [
  { name: 'Critical', value: 7, fill: '#ef4444' },
  { name: 'High', value: 16, fill: '#ff4500' },
  { name: 'Medium', value: 28, fill: '#eab308' },
  { name: 'Low', value: 45, fill: '#22c55e' },
]

export const alertTimeline = [
  { hour: '6a', critical: 1, high: 3, medium: 5, low: 8 },
  { hour: '9a', critical: 0, high: 2, medium: 4, low: 6 },
  { hour: '12p', critical: 2, high: 5, medium: 8, low: 10 },
  { hour: '3p', critical: 3, high: 6, medium: 10, low: 12 },
  { hour: '6p', critical: 4, high: 8, medium: 12, low: 15 },
  { hour: '9p', critical: 2, high: 5, medium: 7, low: 9 },
  { hour: '12a', critical: 1, high: 2, medium: 4, low: 6 },
]

export const incidentFlow = [
  { stage: 'Detected', count: 96 },
  { stage: 'Triaged', count: 78 },
  { stage: 'Assigned', count: 45 },
  { stage: 'In Progress', count: 23 },
  { stage: 'Resolved', count: 67 },
]

export const riskHeatmap = [
  { zone: 'r/gaming', x: 25, y: 35, intensity: 95 },
  { zone: 'r/worldnews', x: 60, y: 30, intensity: 78 },
  { zone: 'r/technology', x: 75, y: 50, intensity: 72 },
  { zone: 'r/politics', x: 45, y: 65, intensity: 58 },
  { zone: 'r/AskReddit', x: 30, y: 70, intensity: 52 },
  { zone: 'r/science', x: 80, y: 75, intensity: 28 },
]
