import { Outlet, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Radio } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { APP_NAME } from '@/utils/constants'

export function AuthLayout() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) return null
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return (
    <div className="flex min-h-svh bg-pulse-black">
      <div className="hidden flex-1 flex-col justify-between border-r border-pulse-border bg-gradient-to-br from-reddit/10 via-pulse-surface to-pulse-black p-12 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl gradient-reddit glow-reddit">
            <Radio className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold text-pulse-white">{APP_NAME}</p>
            <p className="text-xs uppercase tracking-widest text-reddit">SaaS Moderation Platform</p>
          </div>
        </div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-3xl font-bold text-pulse-white">
            AI-powered Reddit moderation at scale
          </h2>
          <p className="mt-4 max-w-md text-pulse-silver">
            Real-time threat detection, copilot workflows, OAuth integrations, and enterprise-grade
            analytics — deployable on Vercel, Render, and MongoDB Atlas.
          </p>
        </motion.div>
        <p className="text-xs text-pulse-gray">© {new Date().getFullYear()} ModPulse AI</p>
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
