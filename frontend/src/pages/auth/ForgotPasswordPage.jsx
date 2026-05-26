import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '@/services/api/authApi'
import { useToast } from '@/context/ToastContext'

export function ForgotPasswordPage() {
  const { addToast } = useToast()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const res = await authApi.forgotPassword(email)
      setSent(true)
      addToast({ type: 'success', title: 'Check your email', message: res.message })
      if (res.resetUrl) console.info('[Dev] Reset URL:', res.resetUrl)
    } catch (err) {
      addToast({ type: 'error', title: 'Request failed', message: err.message })
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-pulse-white">Reset password</h1>
      <p className="mt-2 text-sm text-pulse-silver">
        {sent ? 'If an account exists, instructions were sent.' : 'Enter your account email'}
      </p>
      {!sent && (
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-pulse-border bg-pulse-elevated/60 px-4 py-2.5 text-sm text-pulse-white"
          />
          <button type="submit" className="w-full rounded-xl gradient-reddit py-3 text-sm font-semibold text-white">
            Send reset link
          </button>
        </form>
      )}
      <Link to="/login" className="mt-6 inline-block text-sm text-reddit hover:underline">
        Back to sign in
      </Link>
    </div>
  )
}
