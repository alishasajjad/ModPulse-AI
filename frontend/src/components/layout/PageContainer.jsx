import { motion } from 'framer-motion'
import { cn } from '@/utils/cn'

export function PageContainer({ children, className, title, description }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn('page-enter mx-auto w-full max-w-7xl space-y-8', className)}
    >
      {(title || description) && (
        <header className="space-y-2">
          {title && (
            <h1 className="text-2xl font-bold tracking-tight text-pulse-white sm:text-3xl">
              {title}
            </h1>
          )}
          {description && (
            <p className="max-w-2xl text-sm text-pulse-silver sm:text-base">
              {description}
            </p>
          )}
        </header>
      )}
      {children}
    </motion.div>
  )
}
