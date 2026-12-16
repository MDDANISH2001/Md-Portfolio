import { motion } from 'motion/react'
import { Link } from 'react-router'
import { pages, profile, type PageId } from '../../data/portfolio'
import { ArrowUpRight, GithubIcon, LinkedinIcon } from '../ui/Icons'

/**
 * The end of every page: a big link to the next destination, so the site reads
 * like a journey instead of a dead end, plus the small footer.
 */
export function NextStop({ from, to: toOverride }: { from: PageId; to?: { path: string; label: string; blurb: string } }) {
  const order = pages.filter((p) => p.id !== 'home')
  const i = order.findIndex((p) => p.id === from)
  const next = toOverride ?? (i === -1 || i === order.length - 1 ? { ...pages[0], label: 'Launch pad' } : order[i + 1])

  return (
    <div className="px-5 pb-10 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <Link
          to={next.path}
          className="group relative block overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.02] px-6 py-10 transition-colors hover:border-aqua-300/40 sm:px-10 sm:py-14"
        >
          {/* streaks that rush past on hover — a preview of the warp */}
          <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 7 }, (_, k) => (
              <motion.span
                key={k}
                className="absolute h-px w-1/3 bg-gradient-to-r from-transparent via-aqua-300/60 to-transparent opacity-0 group-hover:opacity-100"
                style={{ top: `${12 + k * 12}%`, left: '-40%' }}
                animate={{ x: ['0%', '420%'] }}
                transition={{ duration: 1.1 + (k % 3) * 0.35, repeat: Infinity, ease: 'linear', delay: k * 0.17 }}
              />
            ))}
          </span>
          <span className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <span>
              <span className="mb-3 block font-mono text-xs tracking-[0.25em] text-aqua-300 uppercase">Next stop</span>
              <span className="block font-display text-4xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                {next.label}
              </span>
              <span className="mt-3 block max-w-xl text-sm text-slate-400 sm:text-base">{next.blurb}</span>
            </span>
            <span className="grid size-16 shrink-0 place-items-center rounded-full border border-white/15 text-white transition-all duration-500 group-hover:rotate-45 group-hover:border-aqua-300 group-hover:bg-aqua-300 group-hover:text-space-950 sm:size-20">
              <ArrowUpRight size={26} />
            </span>
          </span>
        </Link>

        <Footer />
      </div>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
      <p>© {new Date().getFullYear()} MD Danish. Designed & built with React, Tailwind & Motion.</p>
      <div className="flex items-center gap-4">
        <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="transition-colors hover:text-aqua-300">
          <GithubIcon size={16} />
        </a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="transition-colors hover:text-aqua-300">
          <LinkedinIcon size={16} />
        </a>
        <motion.button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-mono text-slate-400 transition-colors hover:text-aqua-300"
          whileHover={{ y: -2 }}
        >
          Back to top ↑
        </motion.button>
      </div>
    </footer>
  )
}
