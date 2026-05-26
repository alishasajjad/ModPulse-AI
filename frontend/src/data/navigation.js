import {
  LayoutDashboard,
  Bot,
  ShieldAlert,
  FlaskConical,
  Brain,
  BarChart3,
  Bell,
  Sparkles,
  Settings,
  Inbox,
} from 'lucide-react'

export { filterNavByRole } from '@/utils/roles'

export const navItems = [
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, minRole: 'viewer' },
  { id: 'ai-moderation', label: 'AI Moderation', path: '/ai-moderation', icon: Bot, minRole: 'moderator' },
  { id: 'copilot', label: 'Moderator Copilot', path: '/copilot', icon: Sparkles, minRole: 'moderator' },
  { id: 'alerts', label: 'Alerts Center', path: '/alerts', icon: Bell, minRole: 'moderator' },
  { id: 'threat-detection', label: 'Threat Detection', path: '/threat-detection', icon: ShieldAlert, minRole: 'analyst' },
  { id: 'reddit-sandbox', label: 'Reddit Sandbox', path: '/reddit-sandbox', icon: FlaskConical, minRole: 'moderator' },
  { id: 'community-intelligence', label: 'Community Intelligence', path: '/community-intelligence', icon: Brain, minRole: 'analyst' },
  { id: 'analytics', label: 'Analytics', path: '/analytics', icon: BarChart3, minRole: 'analyst' },
  { id: 'notifications', label: 'Notifications', path: '/notifications', icon: Inbox, minRole: 'viewer' },
  { id: 'settings', label: 'Settings', path: '/settings', icon: Settings, minRole: 'moderator' },
]
