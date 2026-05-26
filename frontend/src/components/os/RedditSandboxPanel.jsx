import { useCallback, useEffect, useState } from 'react'
import { MessageSquare, Plus, Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { AIExplanationPanel } from '@/components/os/AIExplanationPanel'
import { osApi } from '@/services/api/osApi'
import { subscribeSocket } from '@/services/socketService'
import { useToast } from '@/context/ToastContext'
import { getApiErrorMessage } from '@/services/axiosClient'

export function RedditSandboxPanel() {
  const { addToast } = useToast()
  const [state, setState] = useState({ subreddits: [], users: [], posts: [] })
  const [loading, setLoading] = useState(false)
  const [subName, setSubName] = useState('r/sandbox_demo')
  const [username, setUsername] = useState('u/test_user')
  const [postTitle, setPostTitle] = useState('Test thread')
  const [commentBody, setCommentBody] = useState('You are all idiots, crypto scam DM me')
  const [selectedPost, setSelectedPost] = useState(null)
  const [lastAnalysis, setLastAnalysis] = useState(null)

  const refresh = useCallback(async () => {
    try {
      const res = await osApi.getSandbox()
      setState(res?.data || { subreddits: [], users: [], posts: [] })
    } catch {
      /* keep */
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsubs = [
      subscribeSocket('sandbox:comment-created', refresh),
      subscribeSocket('sandbox:post-created', refresh),
      subscribeSocket('sandbox:moderation-action', refresh),
    ]
    return () => unsubs.forEach((u) => u())
  }, [refresh])

  const run = async (fn) => {
    setLoading(true)
    try {
      await fn()
      await refresh()
    } catch (e) {
      addToast({ type: 'error', title: 'Sandbox error', message: getApiErrorMessage(e) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassCard>
      <SectionHeader
        title="Fake Reddit Sandbox"
        subtitle="Demo subreddits, users, posts & live AI moderation"
        badge={<MessageSquare className="h-4 w-4 text-reddit" />}
      />

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          value={subName}
          onChange={(e) => setSubName(e.target.value)}
          placeholder="r/subreddit"
          className="rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm"
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => run(() => osApi.createSubreddit({ name: subName }))}
          className="rounded-xl border border-reddit/30 bg-reddit-soft px-3 py-2 text-sm font-medium text-reddit"
        >
          Create Subreddit
        </button>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm"
        />
        <button
          type="button"
          disabled={loading}
          onClick={() => run(() => osApi.createUser({ username, subreddit: subName }))}
          className="rounded-xl border border-pulse-border px-3 py-2 text-sm"
        >
          Create User
        </button>
        <input
          value={postTitle}
          onChange={(e) => setPostTitle(e.target.value)}
          className="rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm sm:col-span-2"
        />
        <button
          type="button"
          disabled={loading}
          onClick={() =>
            run(async () => {
              const res = await osApi.createPost({
                subreddit: subName,
                author: username,
                title: postTitle,
                body: 'Sandbox discussion thread',
              })
              setSelectedPost(res?.data?.postId)
            })
          }
          className="flex items-center justify-center gap-2 rounded-xl gradient-reddit px-3 py-2 text-sm font-semibold text-white sm:col-span-2"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Create Post
        </button>
      </div>

      <div className="mt-4 flex gap-2">
        <select
          value={selectedPost || ''}
          onChange={(e) => setSelectedPost(e.target.value)}
          className="flex-1 rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm"
        >
          <option value="">Select post…</option>
          {(state.posts || []).map((p) => (
            <option key={p.postId} value={p.postId}>
              {p.title}
            </option>
          ))}
        </select>
        <input
          value={commentBody}
          onChange={(e) => setCommentBody(e.target.value)}
          className="flex-[2] rounded-xl border border-pulse-border bg-pulse-elevated px-3 py-2 text-sm"
        />
        <button
          type="button"
          disabled={loading || !selectedPost}
          onClick={() =>
            run(async () => {
              const res = await osApi.addComment({
                postId: selectedPost,
                author: username,
                body: commentBody,
              })
              setLastAnalysis(res?.data?.comment?.analysis)
              addToast({
                type: 'warning',
                title: 'Comment analyzed',
                message: res?.data?.comment?.moderationAction || 'Review',
              })
            })
          }
          className="rounded-xl border border-danger/30 px-3 py-2 text-sm text-danger"
        >
          Post Comment
        </button>
      </div>

      {lastAnalysis && <div className="mt-4"><AIExplanationPanel analysis={lastAnalysis} /></div>}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-pulse-gray">Users</p>
          {(state.users || []).slice(0, 6).map((u) => (
            <div key={u.userId} className="mb-2 flex items-center justify-between rounded-lg border border-pulse-border p-2 text-sm">
              <span>{u.username}</span>
              <div className="flex gap-1">
                <StatusBadge variant={u.status === 'banned' ? 'danger' : 'neutral'}>{u.status}</StatusBadge>
                <button
                  type="button"
                  className="text-xs text-warning"
                  onClick={() => run(() => osApi.moderateUser({ username: u.username, action: 'warn', reason: 'Toxic' }))}
                >
                  Warn
                </button>
                <button
                  type="button"
                  className="text-xs text-danger"
                  onClick={() => run(() => osApi.moderateUser({ username: u.username, action: 'ban' }))}
                >
                  Ban
                </button>
              </div>
            </div>
          ))}
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase text-pulse-gray">Recent posts</p>
          {(state.posts || []).slice(0, 4).map((p) => (
            <div key={p.postId} className="mb-2 rounded-lg border border-pulse-border p-2 text-sm">
              <p className="font-medium">{p.title}</p>
              <p className="text-xs text-pulse-gray">{p.comments?.length || 0} comments</p>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  )
}
