import {
  Activity,
  Brain,
  Flame,
  Heart,
  MessageCircle,
  Smile,
  Sparkles,
  Target,
  Thermometer,
  TrendingUp,
  Users,
} from 'lucide-react'

const spark = (base, variance = 8) =>
  Array.from({ length: 12 }, (_, i) => ({
    v: Math.max(0, Math.round(base + Math.sin(i * 0.8) * variance + Math.cos(i * 0.5) * 2)),
  }))

export const intelligenceMetrics = [
  { id: 'health', label: 'Community Health Score', value: 88.4, suffix: '%', change: 2.4, trend: 'up', status: 'healthy', icon: Heart, sparkline: spark(86, 4) },
  { id: 'positive', label: 'Positive Engagement Rate', value: 72.8, suffix: '%', change: 4.2, trend: 'up', status: 'positive', icon: Smile, sparkline: spark(70, 5) },
  { id: 'toxicity', label: 'Toxicity Ratio', value: 18.4, suffix: '%', change: -3.1, trend: 'down', status: 'improving', icon: Thermometer, sparkline: spark(22, 4), invertTrend: true },
  { id: 'heated', label: 'Heated Discussions', value: 34, change: 12.5, trend: 'up', status: 'elevated', icon: Flame, sparkline: spark(28, 6), invertTrend: true },
  { id: 'stability', label: 'Community Stability Index', value: 84, suffix: '%', change: 1.8, trend: 'up', status: 'stable', icon: Activity, sparkline: spark(82, 3) },
  { id: 'sentiment', label: 'Emotional Sentiment Score', value: 76, suffix: '/100', change: -2.4, trend: 'down', status: 'neutral', icon: Sparkles, sparkline: spark(78, 5) },
  { id: 'participation', label: 'Healthy Participation Rate', value: 68.2, suffix: '%', change: 5.6, trend: 'up', status: 'active', icon: Users, sparkline: spark(64, 6) },
  { id: 'accuracy', label: 'AI Insight Accuracy', value: 95.2, suffix: '%', change: 0.9, trend: 'up', status: 'optimal', icon: Target, sparkline: spark(94, 2) },
]

export const moodFeed = [
  { id: 1, type: 'spike', title: 'Sentiment spike detected', community: 'r/technology', mood: 'positive', sentiment: 89, stability: 92, impact: 'high', time: Date.now() - 12000, explanation: 'Product launch thread driving 340% positive engagement surge. Community mood highly optimistic.' },
  { id: 2, type: 'heated', title: 'Heated discussion escalating', community: 'r/worldnews', mood: 'volatile', sentiment: 32, stability: 45, impact: 'severe', time: Date.now() - 45000, explanation: 'Political thread toxicity velocity +280%. Conflict propagation depth 5 levels.' },
  { id: 3, type: 'toxic', title: 'Toxicity surge alert', community: 'r/gaming', mood: 'negative', sentiment: 28, stability: 52, impact: 'high', time: Date.now() - 89000, explanation: 'Harassment cluster in comments. Negative sentiment dominating last 2 hours.' },
  { id: 4, type: 'positive', title: 'Community positivity rising', community: 'r/science', mood: 'positive', sentiment: 91, stability: 96, impact: 'medium', time: Date.now() - 120000, explanation: 'AMA event generating constructive discussion. Healthy participation up 45%.' },
  { id: 5, type: 'engagement', title: 'Engagement shift detected', community: 'r/AskReddit', mood: 'neutral', sentiment: 64, stability: 78, impact: 'medium', time: Date.now() - 180000, explanation: 'Weekend traffic spike. Mixed sentiment but stable moderation load.' },
  { id: 6, type: 'warning', title: 'Stability warning', community: 'r/politics', mood: 'unstable', sentiment: 38, stability: 41, impact: 'severe', time: Date.now() - 240000, explanation: 'Volatility index exceeded threshold. Recommend increased monitoring.' },
  { id: 7, type: 'trend', title: 'Emotional trend shift', community: 'r/gaming', mood: 'improving', sentiment: 58, stability: 72, impact: 'low', time: Date.now() - 300000, explanation: 'Post-raid recovery detected. Toxicity ratio declining 18% over 6 hours.' },
]

export const feedTypeConfig = {
  spike: { icon: TrendingUp, color: 'text-success', bg: 'bg-success/15', glow: 'shadow-[0_0_16px_rgba(34,197,94,0.15)]' },
  heated: { icon: Flame, color: 'text-danger', bg: 'bg-danger/15', glow: 'shadow-[0_0_16px_rgba(239,68,68,0.2)]' },
  toxic: { icon: Thermometer, color: 'text-reddit', bg: 'bg-reddit-soft', glow: 'shadow-[0_0_16px_rgba(255,69,0,0.15)]' },
  positive: { icon: Smile, color: 'text-success', bg: 'bg-success/15', glow: 'shadow-[0_0_16px_rgba(34,197,94,0.12)]' },
  engagement: { icon: MessageCircle, color: 'text-violet-400', bg: 'bg-violet-500/15', glow: 'shadow-[0_0_16px_rgba(139,92,246,0.15)]' },
  warning: { icon: Activity, color: 'text-warning', bg: 'bg-warning/15', glow: 'shadow-[0_0_16px_rgba(234,179,8,0.15)]' },
  trend: { icon: Sparkles, color: 'text-violet-400', bg: 'bg-violet-500/15', glow: '' },
}

export const moodBreakdown = {
  positive: 58,
  neutral: 24,
  toxic: 18,
}

export const moodTimeline = [
  { hour: '6a', positive: 72, neutral: 20, toxic: 8 },
  { hour: '9a', positive: 68, neutral: 22, toxic: 10 },
  { hour: '12p', positive: 55, neutral: 25, toxic: 20 },
  { hour: '3p', positive: 48, neutral: 28, toxic: 24 },
  { hour: '6p', positive: 42, neutral: 30, toxic: 28 },
  { hour: '9p', positive: 52, neutral: 28, toxic: 20 },
  { hour: '12a', positive: 65, neutral: 24, toxic: 11 },
]

export const sentimentHourly = [
  { time: '00:00', positive: 68, toxic: 22, neutral: 45 },
  { time: '04:00', positive: 75, toxic: 15, neutral: 38 },
  { time: '08:00', positive: 62, toxic: 28, neutral: 52 },
  { time: '12:00', positive: 48, toxic: 38, neutral: 68 },
  { time: '16:00', positive: 52, toxic: 35, neutral: 55 },
  { time: '20:00', positive: 58, toxic: 32, neutral: 62 },
  { time: '23:59', positive: 70, toxic: 18, neutral: 42 },
]

export const heatedDiscussions = [
  { id: 1, thread: 'Election megathread — opinions?', community: 'r/politics', controversy: 94, escalation: 88, comments: 2340, score: 92 },
  { id: 2, thread: 'Game update ruined everything', community: 'r/gaming', controversy: 87, escalation: 76, comments: 1890, score: 85 },
  { id: 3, thread: 'Breaking: international incident', community: 'r/worldnews', controversy: 91, escalation: 82, comments: 4560, score: 89 },
  { id: 4, thread: 'Unpopular opinion about tech', community: 'r/technology', controversy: 72, escalation: 58, comments: 890, score: 68 },
]

export const engagementQuality = {
  healthy: 68,
  toxic: 22,
  constructive: 74,
  participation: 82,
  recommendations: [
    'Encourage AMA formats in r/science — 91% positive sentiment',
    'Lock controversial threads in r/politics during peak hours',
    'Highlight constructive comments in r/gaming heated threads',
  ],
}

export const engagementWeekly = [
  { day: 'Mon', healthy: 78, toxic: 22, constructive: 72 },
  { day: 'Tue', healthy: 82, toxic: 18, constructive: 76 },
  { day: 'Wed', healthy: 75, toxic: 25, constructive: 70 },
  { day: 'Thu', healthy: 70, toxic: 30, constructive: 65 },
  { day: 'Fri', healthy: 65, toxic: 35, constructive: 62 },
  { day: 'Sat', healthy: 62, toxic: 38, constructive: 58 },
  { day: 'Sun', healthy: 72, toxic: 28, constructive: 68 },
]

export const behaviorClusters = [
  { label: 'Constructive Contributors', count: 12400, trend: 'up', color: 'success' },
  { label: 'Lurkers / Low Engagement', count: 89000, trend: 'stable', color: 'neutral' },
  { label: 'Debate Participants', count: 8900, trend: 'up', color: 'violet' },
  { label: 'Toxic Repeat Actors', count: 234, trend: 'down', color: 'danger' },
  { label: 'New User Surge', count: 1560, trend: 'up', color: 'warning' },
]

export const behaviorAnomalies = [
  { type: 'Posting burst', users: 45, severity: 'medium', detail: 'Unusual 3am activity in r/gaming' },
  { type: 'Engagement drop', users: 120, severity: 'low', detail: 'r/science participation -22% vs baseline' },
  { type: 'Sentiment flip', users: 890, severity: 'high', detail: 'Thread sentiment reversed in 45 minutes' },
]

export const stabilityForecast = {
  index: 84,
  volatility: 28,
  recovery: true,
  timeline: [
    { day: 'Mon', stability: 90, volatility: 18 },
    { day: 'Tue', stability: 88, volatility: 22 },
    { day: 'Wed', stability: 82, volatility: 32 },
    { day: 'Thu', stability: 78, volatility: 38 },
    { day: 'Fri', stability: 72, volatility: 45 },
    { day: 'Sat', stability: 68, volatility: 52 },
    { day: 'Sun', stability: 76, volatility: 35 },
  ],
  predictions: [
    { label: 'Toxicity surge (48h)', probability: 42, severity: 'medium' },
    { label: 'Stability recovery', probability: 78, severity: 'low' },
    { label: 'Heated thread spike', probability: 65, severity: 'high' },
  ],
}

export const topInsights = {
  improved: [
    { name: 'r/science', change: '+12%', metric: 'health', value: 96 },
    { name: 'r/AskReddit', change: '+8%', metric: 'sentiment', value: 78 },
    { name: 'r/technology', change: '+6%', metric: 'positivity', value: 85 },
  ],
  highRisk: [
    { name: 'r/politics', change: '-15%', metric: 'stability', value: 41 },
    { name: 'r/worldnews', change: '-8%', metric: 'toxicity', value: 28 },
    { name: 'r/gaming', change: '-5%', metric: 'heated', value: 34 },
  ],
  mostPositive: [
    { name: 'r/science', sentiment: 91, posts: 8900 },
    { name: 'r/technology', sentiment: 85, posts: 12400 },
    { name: 'r/AskReddit', sentiment: 78, posts: 45200 },
  ],
  trending: [
    { name: 'r/gaming', topic: 'Update controversy', growth: '+340%' },
    { name: 'r/worldnews', topic: 'Breaking news', growth: '+180%' },
    { name: 'r/technology', topic: 'AI product launch', growth: '+120%' },
  ],
}

export const sentimentHeatmap = [
  { day: 'Mon', h6: 75, h12: 68, h18: 55, h24: 72 },
  { day: 'Tue', h6: 78, h12: 72, h18: 58, h24: 70 },
  { day: 'Wed', h6: 70, h12: 62, h18: 48, h24: 65 },
  { day: 'Thu', h6: 68, h12: 55, h18: 42, h24: 58 },
  { day: 'Fri', h6: 65, h12: 50, h18: 38, h24: 52 },
  { day: 'Sat', h6: 62, h12: 48, h18: 45, h24: 55 },
  { day: 'Sun', h6: 72, h12: 65, h18: 58, h24: 68 },
]

export const participationFlow = [
  { stage: 'Lurkers', value: 45000 },
  { stage: 'Commenters', value: 12000 },
  { stage: 'Active', value: 4500 },
  { stage: 'Power Users', value: 890 },
  { stage: 'Mods', value: 45 },
]

export const moodGlow = {
  positive: 'border-success/30 shadow-[0_0_20px_rgba(34,197,94,0.12)]',
  negative: 'border-danger/30 shadow-[0_0_20px_rgba(239,68,68,0.15)]',
  volatile: 'border-reddit/30 shadow-[0_0_20px_rgba(255,69,0,0.15)]',
  unstable: 'border-warning/30 shadow-[0_0_16px_rgba(234,179,8,0.12)]',
  neutral: 'border-violet-500/20 shadow-[0_0_16px_rgba(139,92,246,0.1)]',
  improving: 'border-success/25 shadow-[0_0_16px_rgba(34,197,94,0.1)]',
}
