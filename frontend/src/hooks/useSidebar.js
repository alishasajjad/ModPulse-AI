import { useLayout } from '@/context/LayoutContext'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { useEffect } from 'react'

export function useSidebar() {
  const { sidebarOpen, sidebarCollapsed, setSidebarOpen, ...rest } = useLayout()
  const isMobile = useIsMobile()

  useEffect(() => {
    if (!isMobile) {
      setSidebarOpen(false)
    }
  }, [isMobile, setSidebarOpen])

  return {
    ...rest,
    sidebarOpen,
    sidebarCollapsed,
    setSidebarOpen,
    isMobile,
    isExpanded: isMobile ? sidebarOpen : !sidebarCollapsed,
  }
}
