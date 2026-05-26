import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { navItems, filterNavByRole } from '@/data/navigation'
import { useAuth } from '@/context/AuthContext'

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const { effectiveRole, rbacOptions } = useAuth()
  const items = filterNavByRole(navItems, effectiveRole, rbacOptions)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const filtered = items.filter((i) =>
    i.label.toLowerCase().includes(query.toLowerCase()),
  )

  const go = (path) => {
    if (location.pathname !== path) navigate(path)
    setOpen(false)
    setQuery('')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-lg border border-pulse-border px-2 py-1 text-[11px] text-pulse-gray md:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Search</span>
        <kbd className="rounded bg-pulse-muted px-1.5 font-mono text-[10px]">⌘K</kbd>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Command palette" size="md">
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Jump to page…"
          className="w-full rounded-xl border border-pulse-border bg-pulse-elevated px-4 py-2.5 text-sm text-pulse-white focus:border-reddit/50 focus:outline-none"
        />
        <ul className="mt-3 max-h-64 overflow-y-auto">
          {filtered.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => go(item.path)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-pulse-silver hover:bg-pulse-elevated hover:text-pulse-white"
              >
                <item.icon className="h-4 w-4 text-reddit" />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  )
}
