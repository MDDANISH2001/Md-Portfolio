import { motion } from 'motion/react'
import type { MouseEvent, ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ProjectVisual } from '../components/ProjectVisual'
import { LidarShowcase } from '../components/LidarShowcase'
import { ArrowUpRight, GithubIcon } from '../components/ui/Icons'
import { Reveal } from '../components/ui/Reveal'
import { SectionHeading } from '../components/ui/SectionHeading'
import { TiltCard } from '../components/ui/TiltCard'
import { featuredProject as fp, projects } from '../data/portfolio'
import { rectOf, useTransitionStore } from '../lib/transition'

/** Opens a case study; the page grows out of the card that was clicked. */
function useOpenCase() {
  const navigate = useNavigate()
  const setIntent = useTransitionStore((s) => s.setIntent)
  return (slug: string, e: MouseEvent<HTMLElement>) => {
    const card = e.currentTarget.closest('[data-case-card]') ?? e.currentTarget
    setIntent({ kind: 'zoom', rect: rectOf(card) })
    navigate(`/work/${slug}`, { state: { from: 'work' } })
  }
}

function LinkPill({ href, children }: { href: string; children: ReactNode }) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-aqua-300/60 hover:text-aqua-300"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.95 }}
    >
      {children}
    </motion.a>
  )
}

export function Projects() {
  const openCase = useOpenCase()
  return (
    <section id="work" className="relative px-5 pt-32 pb-16 sm:px-8 sm:pt-40 sm:pb-24 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          index="04"
          eyebrow="Selected work"
          title={
            <>
              Things I’ve built that <span className="text-cosmic">people touch.</span>
            </>
          }
        >
          From a laser-tracked wall to real-time platforms and an OS on paper — open any card for the full story.
        </SectionHeading>

        {/* Featured */}
        <Reveal>
          <article data-case-card className="relative grid gap-8 overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-nova-600/[0.12] via-white/[0.02] to-nebula-500/[0.1] p-5 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:gap-10 lg:p-10">
            <div className="pointer-events-none absolute -top-40 -left-40 size-96 rounded-full bg-aqua-400/10 blur-3xl" />
            <div className="relative flex flex-col">
              <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-aqua-300 uppercase">
                <span className="rounded-full border border-aqua-300/40 bg-aqua-300/10 px-2.5 py-1">Featured</span>
                {fp.kicker}
              </div>
              <h3 className="mt-5 font-display text-3xl leading-tight font-semibold text-white sm:text-4xl">{fp.name}</h3>
              <p className="mt-4 leading-relaxed text-slate-400">{fp.description}</p>

              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {fp.highlights.map((h, i) => (
                  <motion.li
                    key={h}
                    className="flex items-start gap-2 text-sm text-slate-300"
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + i * 0.07 }}
                  >
                    <span className="mt-1.5 text-aqua-300">✦</span>
                    {h}
                  </motion.li>
                ))}
              </ul>

              <dl className="mt-8 grid grid-cols-4 gap-2 border-y border-white/10 py-5">
                {fp.metrics.map((m) => (
                  <div key={m.label}>
                    <dt className="sr-only">{m.label}</dt>
                    <dd className="font-display text-lg font-semibold text-white sm:text-2xl">{m.value}</dd>
                    <dd className="mt-1 text-[10px] leading-tight text-slate-500 sm:text-xs">{m.label}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-6 flex flex-wrap gap-1.5">
                {fp.tech.map((t) => (
                  <li key={t} className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-400">
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2 lg:mt-auto lg:pt-6">
                <motion.button
                  type="button"
                  onClick={(e) => openCase(fp.slug, e)}
                  className="group/cta inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-aqua-400 via-nova-500 to-nebula-500 px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_30px_-10px_rgba(59,130,246,0.8)]"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Read the case study <ArrowUpRight size={14} className="transition-transform group-hover/cta:rotate-45" />
                </motion.button>
                <LinkPill href={fp.links.github}>
                  <GithubIcon size={14} /> Showcase repo
                </LinkPill>
              </div>
            </div>

            <LidarShowcase />
          </article>
        </Reveal>

        {/* Grid */}
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <Reveal key={p.name} delay={(i % 3) * 0.08}>
              <TiltCard className="h-full rounded-3xl">
                <article data-case-card className="relative flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-sm transition-colors group-hover:border-white/20 sm:p-6">
                  <ProjectVisual kind={p.visual} />
                  <div className="mt-6 flex items-center justify-between gap-3 font-mono text-[11px] text-slate-500">
                    <span className="tracking-wider text-aqua-300 uppercase">{p.kicker}</span>
                    {p.status ? (
                      <span className="rounded-full border border-amber-200/30 bg-amber-200/10 px-2 py-0.5 text-amber-200">{p.status}</span>
                    ) : (
                      p.period && <span>{p.period}</span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-xl font-semibold text-white sm:text-2xl">
                    {p.slug ? (
                      <button
                        type="button"
                        onClick={(e) => openCase(p.slug!, e)}
                        className="text-left after:absolute after:inset-0 after:rounded-3xl after:content-[''] hover:text-aqua-300 focus-visible:outline-none"
                        aria-label={`Read the case study: ${p.name}`}
                      >
                        {p.name}
                      </button>
                    ) : (
                      p.name
                    )}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">{p.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => (
                      <li key={t} className="rounded-full bg-white/[0.05] px-2.5 py-1 font-mono text-[10px] text-slate-400">
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {p.slug && (
                      <span aria-hidden className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] text-aqua-300">
                        Case study <ArrowUpRight size={12} />
                      </span>
                    )}
                    {p.links.live && (
                      <LinkPill href={p.links.live}>
                        Live <ArrowUpRight size={13} />
                      </LinkPill>
                    )}
                    {p.links.github && (
                      <LinkPill href={p.links.github}>
                        <GithubIcon size={13} /> Code
                      </LinkPill>
                    )}
                  </div>
                </article>
              </TiltCard>
            </Reveal>
          ))}

          {/* "more on GitHub" tile fills the grid nicely */}
          <Reveal delay={0.16}>
            <motion.a
              href="https://github.com/MDDANISH2001?tab=repositories"
              target="_blank"
              rel="noreferrer"
              className="group flex h-full min-h-[240px] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-white/15 p-6 text-center transition-colors hover:border-aqua-300/50"
              whileHover={{ scale: 1.02 }}
            >
              <motion.span
                className="grid size-16 place-items-center rounded-full border border-white/15 text-white group-hover:text-aqua-300"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.8 }}
              >
                <GithubIcon size={26} />
              </motion.span>
              <span className="font-display text-lg font-semibold text-white">40+ more repos</span>
              <span className="text-sm text-slate-400">Three.js toys, MERN builds, a browser privacy extension and more.</span>
            </motion.a>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
