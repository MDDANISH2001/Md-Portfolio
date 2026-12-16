import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { LidarShowcase } from '../components/LidarShowcase'
import { ProjectVisual } from '../components/ProjectVisual'
import { NextStop } from '../components/routing/NextStop'
import { ArrowUpRight, ChevronLeft, GithubIcon } from '../components/ui/Icons'
import { Reveal } from '../components/ui/Reveal'
import { caseStudies, caseStudyBySlug, type CaseStudy } from '../data/caseStudies'
import { usePageMeta } from '../hooks/usePageMeta'
import { cn } from '../lib/utils'
import { NotFoundPage } from './NotFoundPage'

const ease = [0.22, 1, 0.36, 1] as const

export function CaseStudyPage() {
  const { slug } = useParams()
  const study = caseStudyBySlug(slug)
  if (!study) return <NotFoundPage />
  return <CaseStudy key={study.slug} study={study} />
}

function Label({ children }: { children: string }) {
  return <p className="mb-4 font-mono text-xs tracking-[0.25em] text-aqua-300 uppercase">{children}</p>
}

function ExternalPill({ href, children, primary }: { href: string; children: React.ReactNode; primary?: boolean }) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors',
        primary
          ? 'bg-gradient-to-r from-aqua-400 via-nova-500 to-nebula-500 text-white shadow-[0_10px_30px_-10px_rgba(59,130,246,0.8)]'
          : 'border border-white/15 bg-white/[0.04] text-white hover:border-aqua-300/60 hover:text-aqua-300',
      )}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
    >
      {children}
    </motion.a>
  )
}

function CaseStudy({ study }: { study: CaseStudy }) {
  const navigate = useNavigate()
  const location = useLocation()
  usePageMeta(`${study.name} — Case study · MD Danish`, study.summary)

  const i = caseStudies.findIndex((c) => c.slug === study.slug)
  const next = caseStudies[(i + 1) % caseStudies.length]

  // came from the Work grid? go back in history so the grid is where you left it
  const back = () => {
    if ((location.state as { from?: string } | null)?.from === 'work') navigate(-1)
    else navigate('/work')
  }

  return (
    <article className="relative">
      {/* ── hero ── */}
      <header className="px-5 pt-28 pb-12 sm:px-8 sm:pt-36 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <motion.button
            type="button"
            onClick={back}
            className="mb-10 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 font-mono text-xs text-slate-300 transition-colors hover:border-aqua-300/50 hover:text-aqua-300"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <ChevronLeft size={14} /> All work
          </motion.button>

          <motion.p
            className="font-mono text-xs tracking-[0.25em] text-aqua-300 uppercase"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.6, ease }}
          >
            Case study · {study.kicker}
          </motion.p>
          <h1 className="mt-4 max-w-5xl font-display text-[clamp(2.4rem,7vw,5.5rem)] leading-[1.02] font-semibold tracking-tight text-white">
            {study.name.split(' ').map((word, k) => (
              <span key={k} className="inline-block overflow-hidden pb-[0.08em] align-top">
                <motion.span
                  className={cn('inline-block', k === 0 && 'text-cosmic')}
                  initial={{ y: '105%' }}
                  animate={{ y: '0%' }}
                  transition={{ delay: 0.3 + k * 0.06, duration: 0.8, ease }}
                >
                  {word}&nbsp;
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            className="mt-6 max-w-3xl text-lg leading-relaxed text-slate-300 sm:text-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8, ease }}
          >
            {study.summary}
          </motion.p>

          <motion.dl
            className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8, ease }}
          >
            {study.meta.map((m) => (
              <div key={m.label} className="bg-space-950/80 p-4 sm:p-5">
                <dt className="font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">{m.label}</dt>
                <dd className="mt-1.5 text-sm text-slate-200 sm:text-base">{m.value}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.div
            className="mt-8 flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8, ease }}
          >
            {study.links.live && (
              <ExternalPill href={study.links.live} primary>
                Live demo <ArrowUpRight size={15} />
              </ExternalPill>
            )}
            {study.links.github && (
              <ExternalPill href={study.links.github} primary={!study.links.live}>
                <GithubIcon size={15} /> {study.links.githubLabel ?? 'Source code'}
              </ExternalPill>
            )}
            {study.links.extra?.map((l) => (
              <ExternalPill key={l.href} href={l.href}>
                <GithubIcon size={15} /> {l.label}
              </ExternalPill>
            ))}
          </motion.div>
        </div>
      </header>

      {/* ── visual ── */}
      <div className="px-5 sm:px-8 lg:px-16">
        <motion.div
          className="mx-auto max-w-7xl"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 1, ease }}
        >
          {study.visual === 'lidar' ? (
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.02] p-4 sm:p-6">
              <div className="h-[420px] sm:h-[560px]">
                <LidarShowcase />
              </div>
            </div>
          ) : (
            <ProjectVisual kind={study.visual} className="h-64 rounded-[2rem] sm:h-96" />
          )}
        </motion.div>
      </div>

      {/* ── challenge ── */}
      <section className="px-5 py-20 sm:px-8 sm:py-28 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.35fr_0.65fr]">
          <Reveal>
            <Label>The challenge</Label>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">Why it exists</h2>
          </Reveal>
          <Reveal delay={0.1} className="space-y-5 text-lg leading-relaxed text-slate-400">
            {study.challenge.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ── pipeline ── */}
      <section className="px-5 pb-20 sm:px-8 sm:pb-28 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <Label>How it flows</Label>
            <h2 className="mb-10 font-display text-3xl font-semibold text-white sm:text-4xl">The architecture</h2>
          </Reveal>
          <Pipeline steps={study.pipeline} />
        </div>
      </section>

      {/* ── features ── */}
      <section className="px-5 pb-20 sm:px-8 sm:pb-28 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <Label>What I built</Label>
            <h2 className="mb-10 font-display text-3xl font-semibold text-white sm:text-4xl">Features</h2>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {study.features.map((f, k) => (
              <Reveal key={f.title} delay={(k % 3) * 0.07}>
                <div className="h-full rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-white/20">
                  <span className="font-mono text-xs text-aqua-300/80">{String(k + 1).padStart(2, '0')}</span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── highlights ── */}
      <section className="px-5 pb-20 sm:px-8 sm:pb-28 lg:px-16">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-white/10 bg-gradient-to-br from-nova-600/[0.12] via-white/[0.02] to-nebula-500/[0.1] p-6 sm:p-10 lg:p-14">
          <Reveal>
            <Label>Under the hood</Label>
            <h2 className="mb-10 font-display text-3xl font-semibold text-white sm:text-4xl">Engineering highlights</h2>
          </Reveal>
          <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
            {study.highlights.map((h, k) => (
              <Reveal key={h.title} delay={(k % 2) * 0.08} className="flex gap-4">
                <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full border border-aqua-300/40 font-mono text-xs text-aqua-300">
                  {k + 1}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">{h.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-slate-400">{h.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {study.metrics && (
            <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-10 sm:grid-cols-3 lg:grid-cols-6">
              {study.metrics.map((m, k) => (
                <Reveal key={m.label} delay={k * 0.05}>
                  <dt className="sr-only">{m.label}</dt>
                  <dd className="font-display text-2xl font-semibold text-white sm:text-3xl">{m.value}</dd>
                  <dd className="mt-1 text-xs text-slate-500">{m.label}</dd>
                </Reveal>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* ── status / next ── */}
      <section className="px-5 pb-20 sm:px-8 sm:pb-28 lg:px-16">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.35fr_0.65fr]">
          <Reveal>
            <Label>{study.next.heading === 'What I learned' ? 'Takeaways' : 'Status'}</Label>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">{study.next.heading}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            {study.next.intro && <p className="mb-5 text-lg text-slate-300">{study.next.intro}</p>}
            <ul className="space-y-3">
              {study.next.items.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed text-slate-400">
                  <span className="mt-1 text-aqua-300">✦</span>
                  {item}
                </li>
              ))}
            </ul>
            <ul className="mt-10 flex flex-wrap gap-2">
              {study.tech.map((t) => (
                <li key={t} className="rounded-full border border-white/10 px-3 py-1.5 font-mono text-xs text-slate-400">
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <NextStop
        from="work"
        to={{ path: `/work/${next.slug}`, label: next.name.split(' — ')[0], blurb: `Next case study · ${next.kicker}` }}
      />
    </article>
  )
}

/**
 * The data flow as a row of nodes (a column on phones) with packets of light
 * travelling between them.
 */
function Pipeline({ steps }: { steps: CaseStudy['pipeline'] }) {
  const ref = useRef<HTMLOListElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const reduce = useReducedMotion()

  return (
    <ol ref={ref} className="relative grid gap-3 lg:flex lg:items-stretch lg:gap-0">
      {steps.map((s, k) => (
        <li key={s.label} className="relative flex flex-col lg:flex-1 lg:flex-row lg:items-center">
          <motion.div
            className="relative z-10 flex-1 rounded-2xl border border-white/10 bg-space-900/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: k * 0.12, duration: 0.6, ease }}
          >
            <span className="font-mono text-[10px] text-aqua-300/80">{String(k + 1).padStart(2, '0')}</span>
            <p className="mt-1 font-display text-sm font-semibold text-white sm:text-base">{s.label}</p>
            <p className="mt-1 text-xs leading-snug text-slate-400">{s.detail}</p>
          </motion.div>

          {k < steps.length - 1 && (
            <div
              aria-hidden
              className="relative mx-auto h-6 w-px shrink-0 overflow-hidden bg-white/15 lg:mx-0 lg:h-px lg:w-8 xl:w-10"
            >
              {!reduce && inView && (
                <>
                  <motion.span
                    className="absolute top-0 left-0 hidden h-px w-4 bg-gradient-to-r from-transparent to-aqua-300 lg:block"
                    animate={{ x: ['-100%', '250%'] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: 'linear', delay: k * 0.18 + 0.6 }}
                  />
                  <motion.span
                    className="absolute top-0 left-0 h-3 w-px bg-gradient-to-b from-transparent to-aqua-300 lg:hidden"
                    animate={{ y: ['-100%', '250%'] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: 'linear', delay: k * 0.18 + 0.6 }}
                  />
                </>
              )}
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}
