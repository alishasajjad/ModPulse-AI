import { motion } from 'framer-motion'
import { AlertTriangle, GitBranch } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { HighlightedContent } from '@/components/ai-moderation/HighlightedContent'
import { toxicReplyChain } from '@/data/aiModeration'
import { cn } from '@/utils/cn'

function ReplyNode({ node, isLast = false }) {
  const toxicityPct = Math.round(node.toxicity * 100)
  const isHot = node.toxicity >= 0.7

  return (
    <div className="relative pl-6">
      {!isLast && (
        <div className="absolute left-2 top-8 bottom-0 w-px bg-gradient-to-b from-reddit/40 to-pulse-border" />
      )}
      <div
        className={cn(
          'absolute left-0 top-3 h-4 w-4 rounded-full border-2',
          isHot ? 'border-danger bg-danger/30 animate-pulse' : 'border-pulse-border bg-pulse-elevated',
        )}
      />
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        className={cn(
          'mb-3 rounded-xl border p-3 transition-all',
          node.escalating
            ? 'border-danger/40 bg-danger/10 shadow-[0_0_16px_rgba(239,68,68,0.15)]'
            : isHot
              ? 'border-reddit/30 bg-reddit-soft/20'
              : 'border-pulse-border bg-pulse-elevated/40',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-reddit">{node.user}</span>
          <div className="flex items-center gap-2">
            {node.escalating && (
              <span className="flex items-center gap-0.5 text-[10px] text-danger">
                <AlertTriangle className="h-3 w-3" />
                Escalating
              </span>
            )}
            <span
              className={cn(
                'font-mono text-[10px]',
                isHot ? 'text-danger' : 'text-pulse-gray',
              )}
            >
              {toxicityPct}% toxic
            </span>
          </div>
        </div>
        <div className="mt-2">
          <HighlightedContent
            text={node.content}
            keywords={node.toxicKeywords ?? []}
          />
        </div>
        {node.depth > 0 && (
          <p className="mt-1 text-[10px] text-pulse-gray">Depth {node.depth} · AI propagation tracked</p>
        )}
      </motion.div>
      {node.children?.map((child, i) => (
        <ReplyNode
          key={child.id}
          node={child}
          isLast={i === node.children.length - 1}
        />
      ))}
    </div>
  )
}

export function ToxicReplyChain() {
  return (
    <GlassCard>
      <SectionHeader
        title="Toxic Reply Chain Analysis"
        subtitle="Thread escalation & toxicity propagation"
        badge={<GitBranch className="h-4 w-4 text-reddit" />}
      />
      <div className="mt-4 overflow-x-auto">
        <ReplyNode node={toxicReplyChain.root} />
      </div>
      <p className="mt-4 text-center text-xs text-pulse-gray">
        AI detected 340% toxicity increase across 4 reply depths · Recommend thread lock
      </p>
    </GlassCard>
  )
}
