import { motion } from 'motion/react'
import { Link, useLocation } from 'react-router'
import { pages } from '../data/portfolio'
import { usePageMeta } from '../hooks/usePageMeta'

export function NotFoundPage() {
  const { pathname } = useLocation()
  usePageMeta('Lost in space — MD Danish')
  return (
    <section className="relative flex min-h-svh items-center justify-center px-5 py-32 text-center">
      <div>
        <motion.div
          aria-hidden
          className="relative mx-auto mb-10 size-40"
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
        >
          <span className="absolute inset-0 rounded-full border border-dashed border-white/15" />
          <span className="absolute inset-[22%] rounded-full bg-[radial-gradient(circle_at_30%_30%,#3b82f6,#312e81_60%,#0c1130)] shadow-[0_0_60px_rgba(59,130,246,0.45)]" />
          <motion.span
            className="absolute top-2 left-1/2 text-2xl"
            animate={{ rotate: -360 }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          >
            🛰️
          </motion.span>
        </motion.div>
        <p className="font-mono text-xs tracking-[0.3em] text-aqua-300 uppercase">Error 404 · signal lost</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-white sm:text-6xl">Lost in space.</h1>
        <p className="mx-auto mt-4 max-w-md text-slate-400">
          Nothing orbits at <span className="font-mono text-slate-200">{pathname}</span>. Pick a destination:
        </p>
        <nav aria-label="Pages" className="mt-8 flex flex-wrap justify-center gap-2">
          {pages.map((p) => (
            <Link
              key={p.id}
              to={p.path}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-aqua-300/60 hover:text-aqua-300"
            >
              {p.label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}
