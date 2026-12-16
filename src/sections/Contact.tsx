import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { ArrowUpRight, CheckIcon, CopyIcon, DownloadIcon, GithubIcon, LinkedinIcon, MailIcon } from '../components/ui/Icons'
import { Magnetic } from '../components/ui/Magnetic'
import { Reveal } from '../components/ui/Reveal'
import { profile } from '../data/portfolio'

const formatTime = (tz: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())

function useLocalTime(tz: string) {
  const [time, setTime] = useState(() => formatTime(tz))
  useEffect(() => {
    const id = setInterval(() => setTime(formatTime(tz)), 15_000)
    return () => clearInterval(id)
  }, [tz])
  return time
}

export function Contact() {
  const [copied, setCopied] = useState(false)
  const time = useLocalTime(profile.timezone)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const links = [
    { href: profile.linkedin, label: 'LinkedIn', sub: 'Let’s connect', icon: LinkedinIcon },
    { href: profile.github, label: 'GitHub', sub: '@MDDANISH2001', icon: GithubIcon },
    { href: profile.resume, label: 'Résumé', sub: 'PDF · 1 page', icon: DownloadIcon },
  ]

  return (
    <section id="contact" className="relative px-5 pt-28 pb-16 sm:px-8 sm:pt-36 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-nova-600/25 via-space-900/60 to-nebula-500/20 px-6 py-14 sm:rounded-[2.5rem] sm:px-12 sm:py-20 lg:px-20">
          {/* decorative orbit echoing the nav */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -top-1/2 -right-1/4 aspect-square w-[80%] rounded-full border border-dashed border-white/10"
            animate={{ rotate: 360 }}
            transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
          >
            <span className="absolute top-1/2 -left-1.5 size-3 rounded-full bg-aqua-300 shadow-[0_0_20px_6px_rgba(103,232,249,0.6)]" />
          </motion.div>
          <div className="grain pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-overlay" />

          <div className="relative">
            <Reveal>
              <p className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.25em] text-aqua-300 uppercase">
                <span className="text-slate-500">06</span> Contact
              </p>
              <h1 className="max-w-4xl font-display text-[clamp(2.2rem,7vw,5.5rem)] leading-[1.02] font-semibold tracking-tight text-white">
                Let’s build something <span className="text-cosmic">people remember.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Hiring for a full-stack or creative-tech role, or have an installation that needs to work on the night? My
                inbox is open.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Magnetic strength={0.2}>
                <a
                  href={`mailto:${profile.email}`}
                  className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-white px-6 py-4 text-sm font-semibold text-space-950 sm:w-auto sm:text-base"
                >
                  <MailIcon size={18} />
                  Say hello
                  <ArrowUpRight size={16} className="transition-transform group-hover:rotate-45" />
                </a>
              </Magnetic>
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center justify-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-5 py-4 font-mono text-xs text-slate-200 backdrop-blur transition-colors hover:border-aqua-300/50 sm:text-sm"
                aria-live="polite"
              >
                <span className="truncate">{profile.email}</span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied ? 'ok' : 'copy'}
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 90 }}
                    className={copied ? 'text-emerald-300' : 'text-slate-400'}
                  >
                    {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
                  </motion.span>
                </AnimatePresence>
                <span className="sr-only">{copied ? 'Copied' : 'Copy email'}</span>
              </button>
            </Reveal>

            <div className="mt-12 grid gap-3 sm:grid-cols-3">
              {links.map((l, i) => (
                <Reveal key={l.label} delay={0.15 + i * 0.06}>
                  <motion.a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-space-950/40 p-4 transition-colors hover:border-aqua-300/40"
                    whileHover={{ y: -4 }}
                  >
                    <span className="grid size-11 place-items-center rounded-xl bg-white/[0.06] text-white transition-colors group-hover:text-aqua-300">
                      <l.icon size={18} />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-semibold text-white">{l.label}</span>
                      <span className="block text-xs text-slate-400">{l.sub}</span>
                    </span>
                    <ArrowUpRight size={16} className="text-slate-500 transition-all group-hover:rotate-45 group-hover:text-aqua-300" />
                  </motion.a>
                </Reveal>
              ))}
            </div>

            <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-400">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {profile.location}
              <span className="text-slate-600">·</span>
              <span>
                Local time <span className="text-white">{time}</span> IST
              </span>
            </p>
          </div>
        </div>

      </div>
    </section>
  )
}
