import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Home } from 'lucide-react'
import { navItems } from '@/data/navigation'

export function Breadcrumbs() {
  const { pathname } = useLocation()
  if (pathname === '/dashboard' || pathname === '/') return null

  const item = navItems.find((n) => n.path === pathname)
  const segments = [{ label: 'Dashboard', path: '/dashboard' }]
  if (item) segments.push({ label: item.label, path: item.path })

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-xs text-pulse-gray">
      <Link to="/dashboard" className="flex items-center gap-1 hover:text-reddit">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {segments.slice(1).map((s) => (
        <span key={s.path} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3" />
          <span className="font-medium text-pulse-silver">{s.label}</span>
        </span>
      ))}
    </nav>
  )
}
