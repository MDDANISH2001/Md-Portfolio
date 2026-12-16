import { motion } from 'motion/react'
import { Link } from 'react-router'
import { pages, type PageId } from '../data/portfolio'
import { cn } from '../lib/utils'
import { ArrowUpRight } from './ui/Icons'
import { Reveal } from './ui/Reveal'
import { SectionHeading } from './ui/SectionHeading'

const accents: Record<Exclude<PageId, 'home'>, { ring: string; dot: string; glow: string }> = {
  about: { ring: 'border-aqua-300/30', dot: 'bg-aqua-300', glow: 'bg-aqua-400/20' },
  journey: { ring: 'border-nebula-400/30', dot: 'bg-nebula-400', glow: 'bg-nebula-500/20' },
  work: { ring: 'border-nova-400/40', dot: 'bg-nova-400', glow: 'bg-nova-500/25' },
  skills: { ring: 'border-flare-400/30', dot: 'bg-flare-400', glow: 'bg-flare-500/20' },
  contact: { ring: 'border-emerald-300/30', dot: 'bg-emerald-300', glow: 'bg-emerald-400/15' },
}

/** A tiny planet with a moon, one per destination. */
function MiniOrbit({ id, size = 64 }: { id: Exclude<PageId, 'home'>; size?: number }) {
  const a = accents[id]
  return (
    <span aria-hidden className="relative block shrink-0" style={{ width: size, height: size }}>
      <span className={cn('absolute inset-[30%] rounded-full blur-md', a.glow)} />
      <span className={cn('absolute inset-[34%] rounded-full', a.dot)} />
      <motion.span
        className={cn('absolute inset-0 rounded-full border border-dashed', a.ring)}
        animate={{ rotate: 360 }}
        transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
      >
        <span className={cn('absolute top-1/2 -left-1 size-2 -translate-y-1/2 rounded-full', a.dot)} />
      </motion.span>
    </span>
  )
}

/** The home page's map of the site: every page is a destination. */
export function Destinations() {
  const stops = pages.filter((p) => p.id !== 'home') as (typeof pages[number] & { id: Exclude<PageId, 'home'> })[]

  return (
    <section id="destinations" className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          as="h2"
          index="01"
          eyebrow="Star map"
          title={
            <>
              Pick a <span className="text-cosmic">destination.</span>
            </>
          }
        >
          Every page is its own stop. Jump to one here, or open the orbit menu in the corner at any time.
        </SectionHeading>

        <div className="grid auto-rows-[minmax(200px,auto)] gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {stops.map((p, i) => {
            const featured = p.id === 'work'
            return (
              <Reveal key={p.id} delay={i * 0.06} className={cn(featured && 'md:col-span-2 lg:row-span-2')}>
                <motion.div className="h-full" whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }}>
                  <Link
                    to={p.path}
                    className={cn(
                      'group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-6 transition-colors hover:border-white/25 sm:p-7',
                      featured ? 'min-h-[320px] bg-space-900/60 lg:min-h-[420px]' : 'bg-white/[0.03]',
                    )}
                  >
                    {featured && (
                      <>
                        <img
                          src="/media/lidar-wall-poster.jpg"
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover opacity-35 transition-all duration-700 group-hover:scale-105 group-hover:opacity-50"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-space-950 via-space-950/60 to-space-950/10" />
                      </>
                    )}
                    <span className="relative flex items-start justify-between gap-4">
                      <MiniOrbit id={p.id} size={featured ? 76 : 60} />
                      <span className="grid size-11 place-items-center rounded-full border border-white/15 text-white transition-all duration-500 group-hover:rotate-45 group-hover:border-aqua-300 group-hover:bg-aqua-300 group-hover:text-space-950">
                        <ArrowUpRight size={18} />
                      </span>
                    </span>
                    <span className="relative mt-8 block">
                      <span className="font-mono text-xs text-slate-500">
                        {String(pages.findIndex((x) => x.id === p.id) + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={cn(
                          'mt-1 block font-display font-semibold tracking-tight text-white',
                          featured ? 'text-4xl sm:text-6xl' : 'text-3xl',
                        )}
                      >
                        {p.label}
                      </span>
                      <span className={cn('mt-2 block text-slate-400', featured ? 'max-w-md text-base' : 'text-sm')}>
                        {p.blurb}
                      </span>
                    </span>
                  </Link>
                </motion.div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
