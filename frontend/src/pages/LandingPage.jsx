import { Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  Bot,
  Radio,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { APP_NAME } from '@/utils/constants'

const features = [
  { icon: Bot, title: 'AI Moderation Engine', desc: 'Toxicity, spam, and raid detection with HuggingFace + heuristic fallback.' },
  { icon: Shield, title: 'Threat Command Center', desc: 'Live alerts, raid resolution, and emergency lockdown workflows.' },
  { icon: Sparkles, title: 'Moderator Copilot', desc: 'One-click actions synced to MongoDB with audit trails.' },
  { icon: BarChart3, title: 'Analytics & Intelligence', desc: 'Community sentiment, moderator performance, and exportable reports.' },
]

const plans = [
  { name: 'Starter', price: 'Free', items: ['1 subreddit', 'AI analysis', '7-day logs'] },
  { name: 'Pro', price: '$49', items: ['10 subreddits', 'Reddit OAuth', 'Real-time alerts'], highlight: true },
  { name: 'Enterprise', price: 'Custom', items: ['Unlimited scale', 'SSO & RBAC', 'Dedicated support'] },
]

const testimonials = [
  { quote: 'ModPulse cut our mod queue time by 60% during raid events.', author: 'Community Lead, r/gaming' },
  { quote: 'The copilot actions feel like a real production tool—not a demo.', author: 'Senior Moderator' },
]

export function LandingPage() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-svh bg-pulse-black text-pulse-white">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-pulse-black/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-reddit">
              <Radio className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold">{APP_NAME}</span>
          </div>
          <div className="flex gap-3">
            <Link to="/login" className="text-sm text-pulse-silver hover:text-white">
              Sign in
            </Link>
            <Link
              to="/signup"
              className="rounded-xl gradient-reddit px-4 py-2 text-sm font-semibold text-white"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden px-6 pb-24 pt-20">
        <div className="absolute inset-0 gradient-mesh opacity-60" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mx-auto max-w-4xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-reddit/30 bg-reddit-soft px-3 py-1 text-xs font-semibold text-reddit">
            <Zap className="h-3.5 w-3.5" /> AI-Powered Reddit Moderation OS
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
            Enterprise-grade{' '}
            <span className="text-gradient-reddit">community safety</span>
            <br />
            for modern moderators
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-pulse-silver">
            Real-time threat detection, AI copilot workflows, OAuth-connected subreddits, and
            analytics—built for final-year projects, portfolios, and production SaaS deployment.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl gradient-reddit px-6 py-3 font-semibold text-white shadow-glow-subtle"
            >
              Start free trial <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-pulse-border px-6 py-3 font-semibold text-pulse-silver hover:border-reddit/40"
            >
              View live demo
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-center text-2xl font-bold">Platform capabilities</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-pulse-border bg-pulse-card/80 p-6"
            >
              <f.icon className="h-8 w-8 text-reddit" />
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-pulse-silver">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-y border-pulse-border bg-pulse-surface/50 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-2xl font-bold">Simple, transparent pricing</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`rounded-2xl border p-6 ${p.highlight ? 'border-reddit/40 bg-reddit-soft/20' : 'border-pulse-border bg-pulse-card'}`}
              >
                <p className="text-sm text-pulse-gray">{p.name}</p>
                <p className="mt-2 text-3xl font-bold">{p.price}</p>
                <ul className="mt-4 space-y-2 text-sm text-pulse-silver">
                  {p.items.map((item) => (
                    <li key={item}>✓ {item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <h2 className="text-center text-2xl font-bold">Trusted by moderators</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {testimonials.map((t) => (
            <blockquote key={t.author} className="rounded-2xl border border-pulse-border bg-pulse-elevated/50 p-6 italic text-pulse-silver">
              &ldquo;{t.quote}&rdquo;
              <footer className="mt-4 text-xs font-semibold not-italic text-reddit">{t.author}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      <footer className="border-t border-pulse-border py-8 text-center text-xs text-pulse-gray">
        ModPulse AI · Built for portfolio, FYP, and production deployment · MIT License
      </footer>
    </div>
  )
}
