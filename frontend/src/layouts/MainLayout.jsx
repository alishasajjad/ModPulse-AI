import { Outlet } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { LayoutProvider } from '@/context/LayoutContext'
import { ToastProvider } from '@/context/ToastContext'
import { ModPulseProvider } from '@/context/ModPulseProvider'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export function MainLayout() {
  return (
    <ThemeProvider>
    <AuthProvider>
      <LayoutProvider>
        <ToastProvider>
          <ModPulseProvider>
            <ErrorBoundary>
              <div className="gradient-mesh min-h-svh">
                <Outlet />
              </div>
            </ErrorBoundary>
          </ModPulseProvider>
        </ToastProvider>
      </LayoutProvider>
    </AuthProvider>
    </ThemeProvider>
  )
}
