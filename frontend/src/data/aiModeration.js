import {
  ArrowUpCircle,
  Bot,
  Clock,
  ShieldAlert,
  Skull,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react'

const spark = (base, variance = 8) =>
  Array.from({ length: 12 }, (_, i) => ({
    v: Math.max(0, Math.round(base + Math.sin(i * 0.8) * variance + Math.cos(i * 0.5) * 2)),
  }))

export const moderationMetrics = [
  { id: 'toxic', label: 'Toxic Comments Detected', value: 1247, change: 12.4, trend: 'up', status: 'elevated', severity: 'high', icon: Skull, sparkline: spark(1200, 80) },
  { id: 'spam', label: 'Spam Posts Flagged', value: 892, change: 18.2, trend: 'up', status: 'active', severity: 'medium', icon: Zap, sparkline: spark(850, 60) },
  { id: 'accuracy', label: 'AI Accuracy Score', value: 97.8, suffix: '%', change: 1.2, trend: 'up', status: 'optimal', severity: 'low', icon: Target, sparkline: spark(97, 2) },
  { id: 'pending', label: 'Pending Moderator Reviews', value: 42, change: -8.5, trend: 'down', status: 'warning', severity: 'medium', icon: Clock, sparkline: spark(50, 10), invertTrend: true },
  { id: 'auto', label: 'Auto Moderation Actions', value: 3847, change: 22.1, trend: 'up', status: 'active', severity: 'low', icon: Bot, sparkline: spark(3600, 200) },
  { id: 'escalated', label: 'Escalated Cases', value: 18, change: 5.3, trend: 'up', status: 'critical', severity: 'critical', icon: ArrowUpCircle, sparkline: spark(15, 5), invertTrend: true },
  { id: 'confidence', label: 'Average AI Confidence', value: 94.6, suffix: '%', change: 0.8, trend: 'up', status: 'optimal', severity: 'low', icon: Sparkles, sparkline: spark(94, 3) },
  { id: 'threats', label: 'Active Community Threats', value: 7, change: -12, trend: 'down', status: 'improving', severity: 'medium', icon: ShieldAlert, sparkline: spark(9, 3), invertTrend: true },
]

export const moderationQueue = [
  {
    id: 1,
    user: 'u/throwaway_toxic_92',
    community: 'r/gaming',
    content: 'You are all worthless [idiots] and nobody wants you here. Go [die] already.',
    toxicKeywords: ['idiots', 'die'],
    toxicity: 0.96,
    aiConfidence: 0.98,
    spamScore: 0.12,
    risk: 'critical',
    timestamp: Date.now() - 45000,
    aiExplanation: 'High-severity harassment with direct threats. Pattern matches ban-worthy toxicity cluster.',
    suggestedAction: 'Remove & Ban',
  },
  {
    id: 2,
    user: 'u/crypto_moon_shill',
    community: 'r/technology',
    content: 'GUARANTEED 1000x returns! DM me now for exclusive crypto alpha. Link in bio 🚀🚀🚀',
    toxicKeywords: [],
    toxicity: 0.34,
    aiConfidence: 0.97,
    spamScore: 0.94,
    risk: 'high',
    timestamp: Date.now() - 120000,
    aiExplanation: 'Crypto scam template detected. Matches 847 known spam campaigns. Coordinated posting pattern.',
    suggestedAction: 'Remove',
  },
  {
    id: 3,
    user: 'u/drama_starter_44',
    community: 'r/AskReddit',
    content: 'This entire thread is [stupid] and everyone here is a [moron]. Fight me.',
    toxicKeywords: ['stupid', 'moron'],
    toxicity: 0.78,
    aiConfidence: 0.91,
    spamScore: 0.08,
    risk: 'high',
    timestamp: Date.now() - 180000,
    aiExplanation: 'Escalating hostility in high-traffic thread. Risk of brigading if left unchecked.',
    suggestedAction: 'Warn',
  },
  {
    id: 4,
    user: 'u/onlyfans_spam_bot',
    community: 'r/gaming',
    content: 'Check my profile for exclusive content 😈 Free trial for first 100 users!!!',
    toxicKeywords: [],
    toxicity: 0.22,
    aiConfidence: 0.95,
    spamScore: 0.89,
    risk: 'medium',
    timestamp: Date.now() - 240000,
    aiExplanation: 'OnlyFans promotion bot signature. Part of network with 23 linked accounts.',
    suggestedAction: 'Remove',
  },
  {
    id: 5,
    user: 'u/political_troll_x',
    community: 'r/worldnews',
    content: 'All [politicians] are corrupt liars. [Violence] is the only answer at this point.',
    toxicKeywords: ['politicians', 'Violence'],
    toxicity: 0.91,
    aiConfidence: 0.93,
    spamScore: 0.15,
    risk: 'critical',
    timestamp: Date.now() - 300000,
    aiExplanation: 'Violence incitement detected. Cross-referenced with 3 prior warnings in r/politics.',
    suggestedAction: 'Escalate',
  },
  {
    id: 6,
    user: 'u/mild_critic_12',
    community: 'r/science',
    content: 'This study is [flawed] and the authors clearly did not read the methodology section.',
    toxicKeywords: ['flawed'],
    toxicity: 0.52,
    aiConfidence: 0.72,
    spamScore: 0.05,
    risk: 'low',
    timestamp: Date.now() - 420000,
    aiExplanation: 'Borderline criticism. Sentiment negative but within debate norms. Human review recommended.',
    suggestedAction: 'Ignore',
  },
]

export const aiRecommendations = [
  {
    id: 1,
    type: 'escalation',
    title: 'Escalate r/worldnews incident',
    body: 'u/political_troll_x shows 340% toxicity velocity. 73% probability of thread brigading within 2 hours.',
    action: 'Escalate to senior mod',
    risk: 'critical',
  },
  {
    id: 2,
    type: 'automation',
    title: 'Enable auto-remove for crypto spam',
    body: 'Current campaign matches template #SPAM-2847 with 98.2% confidence across 12 subreddits.',
    action: 'Enable auto-remove',
    risk: 'high',
  },
  {
    id: 3,
    type: 'warning',
    title: 'Community safety alert — r/gaming',
    body: 'Toxic reply chain depth reached 5 levels. Recommend thread lock before escalation spreads.',
    action: 'Lock thread',
    risk: 'high',
  },
  {
    id: 4,
    type: 'efficiency',
    title: 'Batch process spam network',
    body: '23 linked accounts identified. Single action can neutralize entire OnlyFans bot network.',
    action: 'Batch ban',
    risk: 'medium',
  },
]

export const toxicReplyChain = {
  root: {
    id: 'root',
    user: 'u/thread_starter',
    content: 'What do you think about the new game update?',
    toxicity: 0.08,
    depth: 0,
    children: [
      {
        id: 'r1',
        user: 'u/angry_gamer_99',
        content: 'Update is [trash], devs are [lazy]',
        toxicKeywords: ['trash', 'lazy'],
        toxicity: 0.45,
        depth: 1,
        children: [
          {
            id: 'r2',
            user: 'u/defender_fan',
            content: 'Stop being so [negative], it is fine',
            toxicKeywords: ['negative'],
            toxicity: 0.38,
            depth: 2,
            children: [
              {
                id: 'r3',
                user: 'u/angry_gamer_99',
                content: 'You are a [moron] who knows nothing',
                toxicKeywords: ['moron'],
                toxicity: 0.82,
                depth: 3,
                escalating: true,
                children: [
                  {
                    id: 'r4',
                    user: 'u/defender_fan',
                    content: 'At least I am not a [pathetic] loser like you',
                    toxicKeywords: ['pathetic'],
                    toxicity: 0.88,
                    depth: 4,
                    escalating: true,
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
}

export const spamCampaigns = [
  { id: 1, name: 'Crypto Moon Scheme', accounts: 47, posts: 234, confidence: 98, trend: [12, 28, 45, 67, 89, 120, 156] },
  { id: 2, name: 'OnlyFans Bot Network', accounts: 23, posts: 89, confidence: 95, trend: [8, 15, 22, 35, 48, 62, 78] },
  { id: 3, name: 'Replica Watch Spam', accounts: 15, posts: 56, confidence: 91, trend: [5, 10, 18, 24, 30, 38, 42] },
]

export const spamTrendWeekly = [
  { day: 'Mon', detected: 120, blocked: 115 },
  { day: 'Tue', detected: 98, blocked: 94 },
  { day: 'Wed', detected: 156, blocked: 152 },
  { day: 'Thu', detected: 189, blocked: 185 },
  { day: 'Fri', detected: 234, blocked: 228 },
  { day: 'Sat', detected: 278, blocked: 270 },
  { day: 'Sun', detected: 198, blocked: 192 },
]

export const riskEngine = {
  overallScore: 68,
  communityDanger: 'elevated',
  userClassification: 'high-risk cluster',
  escalationLikelihood: 73,
  confidence: 94.2,
  factors: [
    { label: 'Toxicity velocity', score: 78 },
    { label: 'Spam coordination', score: 85 },
    { label: 'Repeat offenders', score: 62 },
    { label: 'Raid probability', score: 45 },
  ],
}

export const aiDecisionSample = {
  flaggedPhrases: [
    { phrase: 'Go die already', severity: 'critical', rule: 'Threats & harassment' },
    { phrase: 'worthless idiots', severity: 'high', rule: 'Personal attacks' },
    { phrase: 'nobody wants you', severity: 'high', rule: 'Targeted harassment' },
  ],
  sentiment: { negative: 0.92, neutral: 0.05, positive: 0.03 },
  ruleViolations: ['Rule 1: Remember the human', 'Rule 2: Abide by community rules', 'Rule 5: No threats'],
  reasoning: [
    'Direct threat language detected with 96% toxicity confidence',
    'User history shows 4 prior warnings in r/gaming',
    'Thread context indicates escalating reply chain (depth 4)',
    'Recommend immediate removal — ban evasion risk if warned only',
  ],
}

export const repeatOffenders = [
  { user: 'u/throwaway_toxic_92', violations: 12, communities: 4, impact: 'high', trend: 'up', lastAction: 'Warned — 2d ago', risk: 94 },
  { user: 'u/political_troll_x', violations: 9, communities: 3, impact: 'critical', trend: 'up', lastAction: 'Temp ban — 5d ago', risk: 91 },
  { user: 'u/angry_gamer_99', violations: 7, communities: 2, impact: 'medium', trend: 'stable', lastAction: 'Muted — 1d ago', risk: 72 },
  { user: 'u/crypto_moon_shill', violations: 15, communities: 8, impact: 'high', trend: 'up', lastAction: 'Removed — 3h ago', risk: 88 },
  { user: 'u/drama_starter_44', violations: 5, communities: 2, impact: 'medium', trend: 'down', lastAction: 'Warned — 1w ago', risk: 58 },
]

export const riskGlow = {
  critical: 'border-danger/40 shadow-[0_0_24px_rgba(239,68,68,0.25)]',
  high: 'border-reddit/40 shadow-[0_0_20px_rgba(255,69,0,0.2)]',
  medium: 'border-warning/30 shadow-[0_0_16px_rgba(234,179,8,0.15)]',
  low: 'border-pulse-border',
}
