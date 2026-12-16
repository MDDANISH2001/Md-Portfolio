import { motion, useReducedMotion } from 'motion/react'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { orbitSkills, skillGroups } from '../data/portfolio'
import { cn } from '../lib/utils'

const dot = {
  aqua: 'bg-aqua-300 shadow-[0_0_10px_rgba(103,232,249,0.8)]',
  nova: 'bg-nova-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]',
  nebula: 'bg-nebula-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]',
  flare: 'bg-flare-400 shadow-[0_0_10px_rgba(244,114,182,0.8)]',
}

const rings = [
  { items: orbitSkills.inner, inset: '27%', duration: 30, dir: 1 },
  { items: orbitSkills.middle, inset: '14%', duration: 46, dir: -1 },
  { items: orbitSkills.outer, inset: '0%', duration: 64, dir: 1 },
]

/** Skills orbiting a core. Each label counter-rotates so it stays upright. */
function SkillOrbit() {
  const reduce = useReducedMotion()
  return (
    <div className="relative mx-auto aspect-square w-[82%] max-w-[540px] sm:w-[90%]" aria-hidden>
      <div className="absolute inset-[38%] grid place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#67e8f9,#2563eb_45%,#312e81_100%)] shadow-[0_0_80px_rgba(59,130,246,0.6)]">
        <span className="font-display text-sm font-bold text-white sm:text-lg">&lt;MD/&gt;</span>
      </div>
      <motion.div
        className="absolute inset-[34%] rounded-full border border-aqua-300/20"
        animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      {rings.map((ring, ri) => (
        <motion.div
          key={ri}
          className="absolute rounded-full border border-white/10"
          style={{ inset: ring.inset }}
          animate={reduce ? undefined : { rotate: 360 * ring.dir }}
          transition={{ duration: ring.duration, repeat: Infinity, ease: 'linear' }}
        >
          {ring.items.map((s, i) => {
            const a = (i / ring.items.length) * Math.PI * 2 + ri
            return (
              <div
                key={s}
                className="absolute"
                style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%`, translate: '-50% -50%' }}
              >
                <motion.span
                  className="block rounded-full border border-white/15 bg-space-900/90 px-2 py-1 font-mono text-[9px] whitespace-nowrap text-slate-200 backdrop-blur sm:px-3 sm:text-xs"
                  animate={reduce ? undefined : { rotate: -360 * ring.dir }}
                  transition={{ duration: ring.duration, repeat: Infinity, ease: 'linear' }}
                >
                  {s}
                </motion.span>
              </div>
            )
          })}
        </motion.div>
      ))}
    </div>
  )
}

export function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden px-5 pt-32 pb-16 sm:px-8 sm:pt-40 sm:pb-24 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          index="05"
          eyebrow="Skills"
          title={
            <>
              A small <span className="text-cosmic">universe</span> of tools.
            </>
          }
        >
          The things I reach for daily — and the ones I pull out when a project needs to feel alive.
        </SectionHeading>

        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal>
            <SkillOrbit />
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {skillGroups.map((g, gi) => (
              <Reveal key={g.name} delay={gi * 0.08}>
                <motion.div
                  className="h-full rounded-3xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-white/20 sm:p-6"
                  whileHover={{ y: -4 }}
                >
                  <h3 className="flex items-center gap-2.5 font-display text-base font-semibold text-white">
                    <span className={cn('size-2 rounded-full', dot[g.color])} />
                    {g.name}
                  </h3>
                  <motion.ul
                    className="mt-4 flex flex-wrap gap-1.5"
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    variants={{ show: { transition: { staggerChildren: 0.035 } } }}
                  >
                    {g.skills.map((s) => (
                      <motion.li
                        key={s}
                        variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}
                        whileHover={{ scale: 1.08 }}
                        className="cursor-default rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-aqua-300/50 hover:text-white"
                      >
                        {s}
                      </motion.li>
                    ))}
                  </motion.ul>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
