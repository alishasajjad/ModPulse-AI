import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { DashboardPageSkeleton } from '@/components/dashboard/DashboardPageSkeleton'
import { debugRole } from '@/utils/roles'

export function ProtectedRoute({ children, minRole }) {
  const { isAuthenticated, loading, hasRole, effectiveRole } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-pulse-black p-6">
        <DashboardPageSkeleton />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (minRole && !hasRole(minRole)) {
    debugRole('route_denied', { path: location.pathname, required: minRole, actual: effectiveRole })
    return <Navigate to="/dashboard" replace />
  }

  return children
}
