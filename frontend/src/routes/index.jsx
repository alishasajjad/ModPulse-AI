import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { DashboardPageSkeleton } from '@/components/dashboard/DashboardPageSkeleton'
import { LandingPage } from '@/pages/LandingPage'

const DashboardPage = lazy(() =>
  import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
const AIModerationPage = lazy(() =>
  import('@/pages/AIModerationPage').then((m) => ({ default: m.AIModerationPage })),
)
const ThreatDetectionPage = lazy(() =>
  import('@/pages/ThreatDetectionPage').then((m) => ({ default: m.ThreatDetectionPage })),
)
const CommunityIntelligencePage = lazy(() =>
  import('@/pages/CommunityIntelligencePage').then((m) => ({ default: m.CommunityIntelligencePage })),
)
const AnalyticsPage = lazy(() =>
  import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })),
)
const AlertsPage = lazy(() => import('@/pages/AlertsPage').then((m) => ({ default: m.AlertsPage })))
const CopilotPage = lazy(() => import('@/pages/CopilotPage').then((m) => ({ default: m.CopilotPage })))
const ReportsPage = lazy(() => import('@/pages/ReportsPage').then((m) => ({ default: m.ReportsPage })))
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)
const RedditSandboxPage = lazy(() =>
  import('@/pages/RedditSandboxPage').then((m) => ({ default: m.RedditSandboxPage })),
)
const NotificationsPage = lazy(() =>
  import('@/pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })),
)
const LoginPage = lazy(() => import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })))
const SignupPage = lazy(() => import('@/pages/auth/SignupPage').then((m) => ({ default: m.SignupPage })))
const ForgotPasswordPage = lazy(() =>
  import('@/pages/auth/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })),
)
const ResetPasswordPage = lazy(() =>
  import('@/pages/auth/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })),
)

function PageLoader() {
  return (
    <div className="p-6">
      <DashboardPageSkeleton />
    </div>
  )
}

function lazyPage(Component) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', element: lazyPage(LoginPage) },
          { path: 'signup', element: lazyPage(SignupPage) },
          { path: 'forgot-password', element: lazyPage(ForgotPasswordPage) },
          { path: 'reset-password', element: lazyPage(ResetPasswordPage) },
        ],
      },
      {
        element: (
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        ),
        children: [
          { path: 'dashboard', element: lazyPage(DashboardPage) },
          { path: 'ai-moderation', element: lazyPage(AIModerationPage) },
          { path: 'threat-detection', element: lazyPage(ThreatDetectionPage) },
          { path: 'reddit-sandbox', element: lazyPage(RedditSandboxPage) },
          { path: 'community-intelligence', element: lazyPage(CommunityIntelligencePage) },
          { path: 'analytics', element: lazyPage(AnalyticsPage) },
          { path: 'alerts', element: lazyPage(AlertsPage) },
          { path: 'copilot', element: lazyPage(CopilotPage) },
          { path: 'reports', element: lazyPage(ReportsPage) },
          { path: 'notifications', element: lazyPage(NotificationsPage) },
          { path: 'settings', element: lazyPage(SettingsPage) },
        ],
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
