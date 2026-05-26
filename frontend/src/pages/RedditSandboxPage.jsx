import { motion } from 'framer-motion'
import { RedditSandboxPanel } from '@/components/os'
export function RedditSandboxPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-8"
    >
      <div>
        <h1 className="text-2xl font-bold text-pulse-white">Reddit Sandbox</h1>
        <p className="text-sm text-pulse-silver">Interactive fake Reddit environment for demo & testing</p>
      </div>
      <RedditSandboxPanel />
    </motion.div>
  )
}
