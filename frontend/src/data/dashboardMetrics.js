export const dashboardStats = [
  {
    id: 'flagged',
    label: 'Flagged Today',
    value: 1247,
    change: 12.4,
    trend: 'up',
    icon: 'flag',
  },
  {
    id: 'resolved',
    label: 'Auto-Resolved',
    value: 982,
    change: 8.2,
    trend: 'up',
    icon: 'check',
  },
  {
    id: 'threats',
    label: 'Active Threats',
    value: 23,
    change: -15.3,
    trend: 'down',
    icon: 'shield',
  },
  {
    id: 'accuracy',
    label: 'AI Accuracy',
    value: 97.8,
    change: 1.2,
    trend: 'up',
    icon: 'brain',
    suffix: '%',
  },
]

export const moderationActivity = [
  { time: '00:00', flagged: 42, resolved: 38 },
  { time: '04:00', flagged: 28, resolved: 25 },
  { time: '08:00', flagged: 89, resolved: 82 },
  { time: '12:00', flagged: 156, resolved: 148 },
  { time: '16:00', flagged: 134, resolved: 129 },
  { time: '20:00', flagged: 98, resolved: 94 },
  { time: '23:59', flagged: 67, resolved: 63 },
]

export const recentAlerts = [
  {
    id: 1,
    title: 'Coordinated spam wave detected',
    subreddit: 'r/technology',
    severity: 'critical',
    time: new Date(Date.now() - 5 * 60000),
  },
  {
    id: 2,
    title: 'Hate speech cluster in comments',
    subreddit: 'r/gaming',
    severity: 'high',
    time: new Date(Date.now() - 23 * 60000),
  },
  {
    id: 3,
    title: 'Suspicious account network',
    subreddit: 'r/worldnews',
    severity: 'medium',
    time: new Date(Date.now() - 67 * 60000),
  },
  {
    id: 4,
    title: 'NSFW content bypass attempt',
    subreddit: 'r/AskReddit',
    severity: 'high',
    time: new Date(Date.now() - 120 * 60000),
  },
]

export const topSubreddits = [
  { name: 'r/technology', health: 94, posts: 12400, modActions: 342 },
  { name: 'r/gaming', health: 87, posts: 28900, modActions: 891 },
  { name: 'r/worldnews', health: 72, posts: 15600, modActions: 1204 },
  { name: 'r/AskReddit', health: 91, posts: 45200, modActions: 567 },
  { name: 'r/science', health: 96, posts: 8900, modActions: 123 },
]
