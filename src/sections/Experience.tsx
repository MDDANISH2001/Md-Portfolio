import { motion, useScroll, useSpring } from 'motion/react'
import { useRef } from 'react'
import { BriefcaseIcon, CapIcon, TrophyIcon } from '../components/ui/Icons'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { journey } from '../data/portfolio'
import { cn } from '../lib/utils'

const kindStyle = {
  work: { icon: BriefcaseIcon, ring: 'border-aqua-300/60 text-aqua-300', glow: 'shadow-[0_0_24px_rgba(103,232,249,0.45)]' },
  award: { icon: TrophyIcon, ring: 'border-amber-200/60 text-amber-200', glow: 'shadow-[0_0_24px_rgba(253,230,138,0.35)]' },
  education: { icon: CapIcon, ring: 'border-nebula-400/60 text-nebula-400', glow: 'shadow-[0_0_24px_rgba(167,139,250,0.4)]' },
}

export function Experience() {
  const listRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 25 })

  return (
    <section id="experience" className="relative px-5 pt-32 pb-16 sm:px-8 sm:pt-40 sm:pb-24 lg:px-16">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          index="03"
          eyebrow="Journey"
          title={
            <>
              Shipping under <span className="text-cosmic whitespace-nowrap">live-event</span> pressure.
            </>
          }
        >
          Where I’ve worked, what I was recognised for, and where it started.
        </SectionHeading>

        <ol ref={listRef} className="relative ml-5 sm:ml-7">
          {/* track + scroll-driven fill */}
          <div className="absolute top-0 bottom-0 left-0 w-px bg-white/10" aria-hidden />
          <motion.div
            className="absolute top-0 bottom-0 left-0 w-px origin-top bg-gradient-to-b from-aqua-300 via-nova-400 to-nebula-400"
            style={{ scaleY: progress }}
            aria-hidden
          />

          {journey.map((item) => {
            const k = kindStyle[item.kind]
            return (
              <li key={item.title} className="relative pb-12 pl-10 last:pb-0 sm:pb-16 sm:pl-14">
                <motion.span
                  className={cn(
                    'absolute top-0 left-0 grid size-10 -translate-x-1/2 place-items-center rounded-full border bg-space-950 sm:size-12',
                    k.ring,
                    k.glow,
                  )}
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, margin: '-100px' }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                >
                  <k.icon size={18} />
                </motion.span>

                <Reveal>
                  <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors hover:border-white/20 sm:p-8">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <h3 className="font-display text-lg font-semibold text-white sm:text-2xl">{item.title}</h3>
                      <span className="shrink-0 font-mono text-xs text-aqua-300">{item.period}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">{item.org}</p>
                    <ul className="mt-5 space-y-3">
                      {item.points.map((p, i) => (
                        <motion.li
                          key={i}
                          className="flex gap-3 text-sm leading-relaxed text-slate-300 sm:text-base"
                          initial={{ opacity: 0, x: -12 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.1 + i * 0.07 }}
                        >
                          <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-aqua-300/80" />
                          {p}
                        </motion.li>
                      ))}
                    </ul>
                    {item.tech && (
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {item.tech.map((t) => (
                          <li
                            key={t}
                            className="rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] text-slate-400"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
