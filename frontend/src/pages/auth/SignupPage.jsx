import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UserPlus } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'

export function SignupPage() {
  const { signup } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '', displayName: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signup(form)
      addToast({ type: 'success', title: 'Account created', message: 'Welcome to ModPulse' })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Signup failed',
        message: err.response?.data?.message || err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <h1 className="text-2xl font-bold text-pulse-white">Create account</h1>
      <p className="mt-2 text-sm text-pulse-silver">Start moderating with AI assistance</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <input
          type="text"
          placeholder="Display name"
          value={form.displayName}
          onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
          className="w-full rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-2.5 text-sm text-pulse-white focus:border-reddit/50 focus:outline-none"
        />
        <input
          type="email"
          required
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          className="w-full rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-2.5 text-sm text-pulse-white focus:border-reddit/50 focus:outline-none"
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="Password (min 8 chars)"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          className="w-full rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-2.5 text-sm text-pulse-white focus:border-reddit/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl gradient-reddit py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          <UserPlus className="h-4 w-4" />
          {loading ? 'Creating…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-pulse-gray">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-reddit hover:underline">
          Sign in
        </Link>
      </p>
    </motion.div>
  )
}
