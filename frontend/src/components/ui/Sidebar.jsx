import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, Radio, X } from 'lucide-react'
import { navItems, filterNavByRole } from '@/data/navigation'
import { APP_NAME } from '@/utils/constants'
import { useSidebar } from '@/hooks/useSidebar'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/utils/cn'

export function Sidebar() {
  const { user, effectiveRole, rbacOptions } = useAuth()
  const visibleNav = filterNavByRole(navItems, effectiveRole, rbacOptions)
  const {
    sidebarOpen,
    sidebarCollapsed,
    closeSidebar,
    toggleCollapsed,
    isMobile,
  } = useSidebar()

  const collapsed = !isMobile && sidebarCollapsed

  const sidebarContent = (
    <aside
      className={cn(
        'flex h-full flex-col border-r border-white/[0.06] bg-pulse-surface/95 backdrop-blur-2xl',
        collapsed ? 'w-20' : 'w-[280px]',
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-white/[0.06] px-4">
        <div className={cn('flex items-center gap-3 overflow-hidden', collapsed && 'justify-center w-full')}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl gradient-reddit glow-reddit">
            <Radio className="h-4 w-4 text-white" />
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="min-w-0"
            >
              <p className="truncate text-sm font-bold text-pulse-white">{APP_NAME}</p>
              <p className="truncate text-[10px] font-medium uppercase tracking-widest text-reddit">
                Moderation OS
              </p>
            </motion.div>
          )}
        </div>
        {isMobile ? (
          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-lg p-2 text-pulse-silver transition-colors hover:bg-pulse-elevated hover:text-pulse-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              className="hidden rounded-lg p-2 text-pulse-silver transition-colors hover:bg-pulse-elevated hover:text-pulse-white lg:flex"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3 scrollbar-thin">
        {visibleNav.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.path === '/dashboard'}
            title={collapsed ? item.label : undefined}
            onClick={isMobile ? closeSidebar : undefined}
            className={({ isActive }) =>
              cn(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-reddit-soft text-reddit'
                  : 'text-pulse-silver hover:bg-pulse-elevated hover:text-pulse-white',
                collapsed && 'justify-center px-2',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl border border-reddit/20 bg-reddit-soft"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <item.icon
                  className={cn(
                    'relative z-10 h-5 w-5 shrink-0 transition-colors',
                    isActive ? 'text-reddit' : 'text-pulse-gray group-hover:text-pulse-white',
                  )}
                />
                {!collapsed ? (
                  <span className="relative z-10 truncate">{item.label}</span>
                ) : (
                  <span className="sr-only">{item.label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="border-t border-white/[0.06] p-4">
          <div className="rounded-xl border border-reddit/20 bg-reddit-soft/50 p-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-reddit opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-reddit" />
              </span>
              <span className="text-xs font-medium text-reddit">AI Engine Online</span>
            </div>
            <p className="mt-1 text-[11px] text-pulse-silver">
              {user?.displayName || 'Moderator'} · {effectiveRole?.replace('_', ' ')}
            </p>
          </div>
        </div>
      )}

      {collapsed && !isMobile && (
        <button
          type="button"
          onClick={toggleCollapsed}
          className="m-3 flex items-center justify-center rounded-xl border border-pulse-border p-2 text-pulse-silver transition-colors hover:border-reddit/30 hover:text-reddit"
          aria-label="Expand sidebar"
        >
          <ChevronLeft className="h-4 w-4 rotate-180" />
        </button>
      )}
    </aside>
  )

  if (isMobile) {
    return (
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeSidebar}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 lg:hidden"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    )
  }

  return (
    <motion.div
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="hidden shrink-0 lg:block"
    >
      {sidebarContent}
    </motion.div>
  )
}
