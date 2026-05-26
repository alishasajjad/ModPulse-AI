import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { authApi } from '@/services/api/authApi'
import { useToast } from '@/context/ToastContext'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const token = params.get('token') || ''
  const [password, setPassword] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await authApi.resetPassword({ token, password })
      addToast({ type: 'success', title: 'Password updated', message: 'You can sign in now' })
      navigate('/login')
    } catch (err) {
      addToast({ type: 'error', title: 'Reset failed', message: err.response?.data?.message || err.message })
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-pulse-white">New password</h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-2.5 text-sm text-pulse-white"
        />
        <button type="submit" className="w-full rounded-xl gradient-reddit py-3 text-sm font-semibold text-white">
          Update password
        </button>
      </form>
      <Link to="/login" className="mt-6 inline-block text-sm text-reddit hover:underline">
        Sign in
      </Link>
    </div>
  )
}
