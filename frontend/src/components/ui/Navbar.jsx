import { Link } from 'react-router-dom'
import { LogOut, Menu, Moon, Sun, User } from 'lucide-react'
import { CommandPalette } from '@/components/ui/CommandPalette'
import { useTheme } from '@/context/ThemeContext'
import { useSidebar } from '@/hooks/useSidebar'
import { useAuth } from '@/context/AuthContext'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { NotificationCenter } from '@/components/ui/NotificationCenter'
import { cn } from '@/utils/cn'

export function Navbar({ title = 'Dashboard' }) {
  const { toggleSidebar, isMobile } = useSidebar()
  const { user, logout, effectiveRole } = useAuth()
  const { isDark, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-pulse-border bg-pulse-surface/80 px-4 backdrop-blur-xl sm:px-6 dark:border-white/[0.06] dark:bg-pulse-black/80">
      {isMobile && (
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-xl border border-pulse-border p-2 text-pulse-silver transition-all hover:border-reddit/30 hover:text-reddit lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      )}

      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold text-pulse-white">{title}</h1>
          <p className="hidden text-xs text-pulse-gray sm:block">
            {effectiveRole?.replace('_', ' ') || 'Moderator'} · SaaS control plane
          </p>
        </div>
      </div>

      <div className="hidden flex-1 items-center justify-center md:flex">
        <CommandPalette />
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border border-pulse-border p-2 text-pulse-silver hover:text-reddit"
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        <StatusBadge variant={user?.isOnline !== false ? 'active' : 'neutral'} dot className="hidden sm:inline-flex">
          {user?.isOnline !== false ? 'Online' : 'Away'}
        </StatusBadge>

        <NotificationCenter />

        <Link
          to="/settings"
          className="flex items-center gap-2 rounded-xl border border-pulse-border bg-pulse-elevated/50 px-2 py-1.5 transition-all hover:border-reddit/30 sm:px-3"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-reddit">
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-lg object-cover" />
            ) : (
              <User className="h-4 w-4 text-white" />
            )}
          </div>
          <span className="hidden text-sm font-medium text-pulse-white sm:inline">
            {user?.displayName || user?.email}
          </span>
        </Link>

        <button
          type="button"
          onClick={logout}
          className="rounded-xl border border-pulse-border p-2 text-pulse-silver hover:text-danger"
          aria-label="Sign out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  )
}
