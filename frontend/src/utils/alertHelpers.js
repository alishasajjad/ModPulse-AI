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
import { alertTypeConfig } from '@/data/alertsCenter'

const TYPE_ALIASES = {
  raid: 'raid',
  spam: 'spam',
  toxic: 'toxic',
  toxicity: 'toxic',
  harassment: 'toxic',
  user: 'user',
  suspicious: 'user',
  bot: 'spam',
  'mass-report': 'user',
  instability: 'instability',
  ai: 'ai',
  warning: 'ai',
  critical: 'raid',
  moderate: 'instability',
  severe: 'toxic',
  high: 'user',
  low: 'ai',
}

const DEFAULT_CONFIG = {
  icon: ShieldAlert,
  color: 'text-info',
  bg: 'bg-info/15',
}

export function normalizeAlertType(type) {
  if (!type || typeof type !== 'string') return 'ai'
  const key = type.toLowerCase().trim()
  return TYPE_ALIASES[key] || (alertTypeConfig[key] ? key : 'ai')
}

export function getAlertTypeConfig(type) {
  const normalized = normalizeAlertType(type)
  return alertTypeConfig[normalized] || DEFAULT_CONFIG
}

export function normalizeSeverity(severity) {
  if (!severity) return 'medium'
  const s = String(severity).toLowerCase()
  if (['critical', 'high', 'medium', 'low'].includes(s)) return s
  if (s === 'severe') return 'high'
  if (s === 'moderate') return 'medium'
  return 'medium'
}

export function normalizeAlert(alert = {}, index = 0) {
  const type = normalizeAlertType(alert.type)
  const severity = normalizeSeverity(alert.severity)
  return {
    id: alert.id ?? alert.alertId ?? alert._id ?? `alert-${index}`,
    alertId: alert.alertId ?? alert.id ?? alert._id,
    type,
    title: alert.title || 'Security alert',
    community: alert.community || alert.subreddit || 'r/platform',
    severity,
    risk: Number(alert.risk ?? alert.riskScore ?? 50) || 50,
    escalation: alert.escalation ?? (severity === 'critical' ? 5 : severity === 'high' ? 4 : 2),
    time: alert.time || (alert.detectedAt ? new Date(alert.detectedAt).getTime() : Date.now() - index * 45000),
    read: alert.read ?? false,
    explanation: alert.explanation || alert.message || 'No additional details available.',
    action: alert.action || alert.recommendations?.[0] || 'Review incident',
  }
}
