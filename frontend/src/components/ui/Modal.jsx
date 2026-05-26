import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/utils/cn'

export function Modal({ open, onClose, title, children, className, size = 'md' }) {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            className={cn(
              'fixed left-1/2 top-1/2 z-[91] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-pulse-border bg-pulse-card shadow-2xl',
              sizes[size],
              className,
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {(title || onClose) && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 8 }}
                className="flex items-center justify-between border-b border-pulse-border px-5 py-4"
              >
                {title && <h3 className="text-lg font-semibold text-pulse-white">{title}</h3>}
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-lg p-1 text-pulse-gray hover:bg-pulse-muted hover:text-pulse-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </motion.div>
            )}
            <div className="p-5">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
