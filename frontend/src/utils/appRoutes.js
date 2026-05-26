const APP_PREFIXES = [
  '/dashboard',
  '/ai-moderation',
  '/threat-detection',
  '/community-intelligence',
  '/analytics',
  '/alerts',
  '/copilot',
  '/reports',
  '/notifications',
  '/settings',
]

export function isAppRoute(pathname) {
  return APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}
