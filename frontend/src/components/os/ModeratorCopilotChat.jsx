import { useEffect, useRef, useState } from 'react'
import { Send, Loader2, Sparkles } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { osApi } from '@/services/api/osApi'
import { getApiErrorMessage } from '@/services/axiosClient'

const HISTORY_KEY = 'modpulse-copilot-chat'

export function ModeratorCopilotChat({ subreddit = 'r/gaming' }) {
  const [messages, setMessages] = useState(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY)
      return raw ? JSON.parse(raw) : [{ role: 'assistant', text: 'Ask me to show high risk users, lock subreddit, start raid simulation, or show appeals.' }]
    } catch {
      return [{ role: 'assistant', text: 'Moderator Copilot ready.' }]
    }
  })
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-40)))
    } catch {
      /* ignore */
    }
  }, [messages])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setError(null)
    setMessages((m) => [...m, { role: 'user', text }])
    setLoading(true)
    try {
      const res = await osApi.copilotChat({ message: text, subreddit })
      const reply = res?.data?.textReply || 'Done.'
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: reply,
          actions: res?.data?.actionsPerformed,
        },
      ])
    } catch (e) {
      setError(getApiErrorMessage(e))
      setMessages((m) => [...m, { role: 'assistant', text: 'Sorry, I could not process that command.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassCard className="flex h-[420px] flex-col">
      <SectionHeader
        title="Moderator Copilot"
        subtitle="Natural language moderation commands"
        badge={<Sparkles className="h-4 w-4 text-reddit" />}
      />
      <div className="mt-3 flex-1 overflow-y-auto scrollbar-thin space-y-2 pr-1">
        {messages.map((msg, i) => (
          <div
            key={`${i}-${msg.text?.slice(0, 12)}`}
            className={`rounded-xl px-3 py-2 text-sm ${
              msg.role === 'user'
                ? 'ml-8 bg-reddit-soft text-pulse-white'
                : 'mr-8 border border-pulse-border bg-pulse-elevated/50 text-pulse-silver'
            }`}
          >
            {msg.text}
            {msg.actions?.length > 0 && (
              <p className="mt-1 text-xs text-reddit">Actions: {msg.actions.join(', ')}</p>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-pulse-gray">
            <Loader2 className="h-3 w-3 animate-spin" /> Thinking…
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='e.g. "show high risk users"'
          className="flex-1 rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl gradient-reddit p-2 text-white disabled:opacity-50"
        >
          <Send className="h-5 w-5" />
        </button>
      </form>
    </GlassCard>
  )
}
