import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/ui/Sidebar'
import { Navbar } from '@/components/ui/Navbar'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { SystemStatusBar } from '@/components/ui/SystemStatusBar'
import { navItems } from '@/data/navigation'
import { LockdownBanner } from '@/components/os/LockdownBanner'

function getPageTitle(pathname) {
  const item = navItems.find(
    (nav) => nav.path === pathname || (nav.path !== '/' && pathname.startsWith(nav.path)),
  )
  return item?.label ?? 'Dashboard'
}

export function AppLayout() {
  const { pathname } = useLocation()
  const title = getPageTitle(pathname)

  return (
    <div className="flex min-h-svh bg-pulse-black dark:bg-pulse-black">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <SystemStatusBar />
        <Navbar title={title} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scrollbar-thin">
          <Breadcrumbs />
          <LockdownBanner />
          <Outlet />
        </main>
      </div>
    </div>
  )
}
