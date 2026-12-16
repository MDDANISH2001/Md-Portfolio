import { AnimatePresence, motion } from 'motion/react'
import { Counter } from '../components/ui/Counter'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { roles, stats } from '../data/portfolio'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

export function About() {
  const activeRole = useUIStore((s) => s.activeRole)
  const setActiveRole = useUIStore((s) => s.setActiveRole)
  const role = roles.find((r) => r.id === activeRole) ?? roles[0]

  return (
    <section id="about" className="relative px-5 pt-32 pb-16 sm:px-8 sm:pt-40 sm:pb-24 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          index="02"
          eyebrow="About"
          title={
            <>
              Engineer by trade, <span className="text-cosmic">builder</span> by obsession.
            </>
          }
        />

        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal className="space-y-5 text-base leading-relaxed text-slate-400 sm:text-lg">
            <p>
              I’m a full-stack engineer based in India. My day job sits at an unusual intersection: product
              engineering <span className="text-slate-200">and</span> live experiential tech — so the code I write
              ends up both in browsers and on projection walls, floors and LiDAR-tracked surfaces.
            </p>
            <p>
              That has made me obsessive about two things:{' '}
              <span className="text-slate-200">speed without breakage</span> (an event doesn’t wait for a hotfix), and{' '}
              <span className="text-slate-200">clarity</span> — I’m often the one translating a client’s napkin sketch
              into a spec designers and ops teams can actually ship.
            </p>
            <p>
              I collaborate comfortably across time zones and I’m open to remote roles worldwide, or relocation for the
              right team.
            </p>
          </Reveal>

          {/* Role lens — same state the nav's role-orbit controls */}
          <Reveal delay={0.1}>
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.01] p-6 backdrop-blur-xl sm:p-8">
              <div className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-nova-600/30 blur-3xl" />
              <p className="mb-4 font-mono text-[11px] tracking-[0.25em] text-slate-500 uppercase">Pick a lens</p>
              <div role="tablist" aria-label="Roles" className="mb-8 flex flex-wrap gap-2">
                {roles.map((r) => (
                  <button
                    key={r.id}
                    role="tab"
                    aria-selected={r.id === activeRole}
                    onClick={() => setActiveRole(r.id)}
                    className={cn(
                      'relative rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
                      r.id === activeRole ? 'text-space-950' : 'text-slate-300 hover:text-white',
                    )}
                  >
                    {r.id === activeRole && (
                      <motion.span
                        layoutId="role-pill"
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-aqua-300 to-nova-400"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative">{r.short}</span>
                  </button>
                ))}
              </div>

              <div className="min-h-[300px] sm:min-h-[260px]" role="tabpanel">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={role.id}
                    initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                    transition={{ duration: 0.4 }}
                  >
                    <p className="font-mono text-xs text-aqua-300">{role.label}</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">{role.headline}</h3>
                    <p className="mt-4 leading-relaxed text-slate-400">{role.body}</p>
                    <motion.ul
                      className="mt-6 flex flex-wrap gap-2"
                      initial="hidden"
                      animate="show"
                      variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }}
                    >
                      {role.tools.map((t) => (
                        <motion.li
                          key={t}
                          variants={{ hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1 } }}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-slate-300"
                        >
                          {t}
                        </motion.li>
                      ))}
                    </motion.ul>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Stats */}
        <div className="mt-14 grid grid-cols-2 gap-3 sm:mt-20 sm:gap-4 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <motion.div
                className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7"
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-aqua-300/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <p className="font-display text-4xl font-semibold text-white sm:text-5xl">
                  {s.prefix && <span className="text-aqua-300">{s.prefix}</span>}
                  <Counter to={s.value} />
                  <span className="text-cosmic">{s.suffix}</span>
                </p>
                <p className="mt-3 text-xs leading-relaxed text-slate-400 sm:text-sm">{s.label}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
