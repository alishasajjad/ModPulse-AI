import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowUpCircle,
  Ban,
  Check,
  EyeOff,
  MessageSquareWarning,
  Trash2,
} from 'lucide-react'
import { cn } from '@/utils/cn'

const actions = [
  { id: 'remove', label: 'Remove', icon: Trash2, className: 'hover:bg-danger/20 hover:text-danger hover:border-danger/40' },
  { id: 'warn', label: 'Warn', icon: MessageSquareWarning, className: 'hover:bg-warning/20 hover:text-warning hover:border-warning/40' },
  { id: 'mute', label: 'Mute', icon: EyeOff, className: 'hover:bg-info/20 hover:text-info hover:border-info/40' },
  { id: 'ban', label: 'Ban', icon: Ban, className: 'hover:bg-danger/25 hover:text-danger hover:border-danger/50' },
  { id: 'ignore', label: 'Ignore', icon: Check, className: 'hover:bg-pulse-muted hover:text-pulse-white' },
  { id: 'escalate', label: 'Escalate', icon: ArrowUpCircle, className: 'hover:bg-reddit/20 hover:text-reddit hover:border-reddit/40' },
]

export function ModerationActions({ compact = false, onAction, confirmed: externalConfirmed, disabled = false }) {
  const [confirmed, setConfirmed] = useState(null)
  const activeConfirmed = externalConfirmed ?? confirmed

  const handleClick = (id) => {
    if (disabled) return
    if (!onAction) {
      setConfirmed(id)
      setTimeout(() => setConfirmed(null), 1600)
      return
    }
    onAction(id)
  }

  return (
    <div className={cn('flex flex-wrap gap-1.5', compact && 'gap-1')}>
      {actions.map((action) => {
        const isConfirmed = activeConfirmed === action.id
        const Icon = isConfirmed ? Check : action.icon

        return (
          <motion.button
            key={action.id}
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => handleClick(action.id)}
            disabled={disabled}
            className={cn(
              'relative flex items-center gap-1 rounded-lg border border-pulse-border px-2.5 py-1.5 text-[11px] font-semibold text-pulse-gray transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40',
              compact ? 'px-2 py-1' : 'sm:px-3',
              action.className,
              isConfirmed && 'border-success/40 bg-success/15 text-success',
            )}
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={isConfirmed ? 'check' : action.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <Icon className="h-3.5 w-3.5" />
              </motion.span>
            </AnimatePresence>
            <span className={compact ? 'hidden sm:inline' : ''}>{isConfirmed ? 'Done' : action.label}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
