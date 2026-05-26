import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'

export function LoginPage() {
  const { login } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      addToast({ type: 'success', title: 'Welcome back', message: 'Session started' })
      navigate(from, { replace: true })
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Login failed',
        message: err.response?.data?.message || err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-2xl font-bold text-pulse-white">Sign in</h1>
      <p className="mt-2 text-sm text-pulse-silver">Access your moderation command center</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="text-xs font-medium text-pulse-gray">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-2.5 text-sm text-pulse-white focus:border-reddit/50 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-pulse-gray">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-2.5 text-sm text-pulse-white focus:border-reddit/50 focus:outline-none"
          />
        </div>
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs text-reddit hover:underline">
            Forgot password?
          </Link>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl gradient-reddit py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" />
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-pulse-gray">
        No account?{' '}
        <Link to="/signup" className="font-medium text-reddit hover:underline">
          Create one
        </Link>
      </p>
    </motion.div>
  )
}
