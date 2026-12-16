import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'
import { useNavigate } from 'react-router'
import portrait from '../assets/img/profile.webp'
import { ArrowDown, ArrowUpRight, DownloadIcon, GithubIcon, LinkedinIcon, TrophyIcon } from '../components/ui/Icons'
import { Magnetic } from '../components/ui/Magnetic'
import { RotatingTypewriter } from '../components/ui/RotatingTypewriter'
import { profile } from '../data/portfolio'
import { useFinePointer } from '../hooks/useMediaQuery'
import { scrollToSection } from '../lib/utils'

const ease = [0.22, 1, 0.36, 1] as const

const chips = [
  { label: 'React', className: 'left-[-4%] top-[14%]', d: 0 },
  { label: 'Three.js', className: 'right-[-6%] top-[24%]', d: 0.8 },
  { label: 'Node.js', className: 'left-[-8%] bottom-[24%]', d: 1.6 },
  { label: '< 2ms', className: 'right-[-2%] bottom-[12%]', d: 2.4, accent: true },
]

function SplitName({ text, delay, className }: { text: string; delay: number; className?: string }) {
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        className={`inline-block ${className ?? ''}`}
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}
        aria-label={text}
      >
        {text.split('').map((ch, i) => (
          <motion.span
            key={i}
            aria-hidden
            className="inline-block"
            variants={{
              hidden: { y: '110%', rotate: 8 },
              show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease } },
            }}
          >
            {ch}
          </motion.span>
        ))}
      </motion.span>
    </span>
  )
}

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const fine = useFinePointer()

  // scroll-out: content drifts up and fades as you leave the hero
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -120])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 80])

  // pointer parallax on the portrait
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const px = useSpring(useTransform(mx, [-0.5, 0.5], [-18, 18]), { stiffness: 80, damping: 18 })
  const py = useSpring(useTransform(my, [-0.5, 0.5], [-18, 18]), { stiffness: 80, damping: 18 })
  const ringX = useTransform(px, (v) => v * -0.6)
  const ringY = useTransform(py, (v) => v * -0.6)

  return (
    <section
      id="home"
      ref={ref}
      className="relative flex min-h-svh items-center overflow-hidden px-5 pt-28 pb-24 sm:px-8 lg:px-16"
      onPointerMove={(e) => {
        if (!fine) return
        mx.set(e.clientX / window.innerWidth - 0.5)
        my.set(e.clientY / window.innerHeight - 0.5)
      }}
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8">
        <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative z-10">
          <motion.div
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 font-mono text-[11px] text-slate-300 backdrop-blur-md sm:text-xs"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
          >
            <span className="relative flex size-2">
              <motion.span
                className="absolute inset-0 rounded-full bg-emerald-400"
                animate={{ scale: [1, 2.4], opacity: [0.8, 0] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
              <span className="relative size-2 rounded-full bg-emerald-400" />
            </span>
            Open to remote roles worldwide
          </motion.div>

          <h1 className="font-display text-[clamp(3rem,15vw,7.5rem)] leading-[0.9] font-bold tracking-[-0.04em] whitespace-nowrap text-white lg:text-[clamp(4.5rem,8vw,8.5rem)]">
            <SplitName text={profile.firstName} delay={0.1} />
            <SplitName text={profile.lastName} delay={0.25} className="text-cosmic" />
          </h1>

          <motion.p
            className="mt-6 font-display text-lg font-medium text-white sm:text-2xl lg:text-[1.7rem]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75, ease }}
          >
            <span className="text-slate-400">I build </span>
            <span className="block sm:inline">
              <RotatingTypewriter words={profile.rotatingWords} />
            </span>
          </motion.p>

          <motion.p
            className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9, ease }}
          >
            Full-stack engineer working in <span className="text-slate-200">React, TypeScript, Node.js</span> and{' '}
            <span className="text-slate-200">WebGL</span>. I take systems from architecture to live deployment —
            including the ones that run on 4.5-meter walls in front of thousands of people.
          </motion.p>

          <motion.div
            className="mt-9 flex flex-wrap items-center gap-3 sm:gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.05, ease }}
          >
            <Magnetic>
              <button
                type="button"
                onClick={() => navigate('/work')}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-aqua-400 via-nova-500 to-nebula-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_40px_-10px_rgba(59,130,246,0.8)] sm:px-7 sm:py-4"
              >
                <span className="relative z-10">See my work</span>
                <ArrowUpRight size={16} className="relative z-10 transition-transform group-hover:rotate-45" />
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              </button>
            </Magnetic>
            <Magnetic>
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-aqua-300/60 hover:bg-white/[0.08] sm:px-7 sm:py-4"
              >
                <DownloadIcon size={16} /> Résumé
              </a>
            </Magnetic>
            <div className="flex items-center gap-2">
              {[
                { href: profile.github, icon: GithubIcon, label: 'GitHub' },
                { href: profile.linkedin, icon: LinkedinIcon, label: 'LinkedIn' },
              ].map((s) => (
                <motion.a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid size-12 place-items-center rounded-full border border-white/10 text-slate-300 transition-colors hover:border-aqua-300/60 hover:text-aqua-300"
                  whileHover={{ y: -3, rotate: -6 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <s.icon size={18} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="mt-10 inline-flex items-center gap-3 rounded-2xl border border-amber-200/15 bg-gradient-to-r from-amber-200/[0.08] to-transparent px-4 py-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2, ease }}
          >
            <span className="grid size-9 place-items-center rounded-xl bg-amber-200/10 text-amber-200">
              <TrophyIcon size={18} />
            </span>
            <span className="text-xs leading-snug text-slate-300 sm:text-sm">
              <span className="block font-semibold text-amber-100">“35 Under 35”</span>
              ET Panache × EVENTFAQS Media
            </span>
          </motion.div>
        </motion.div>

        {/* Portrait portal */}
        <motion.div
          className="relative mx-auto w-[min(78vw,440px)] lg:w-full lg:max-w-[460px]"
          style={{ y: portraitY }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.3, ease }}
        >
          <div className="relative aspect-square">
            <motion.div className="absolute inset-0" style={{ x: ringX, y: ringY }}>
              {[
                { inset: '-8%', dur: 40, dashed: true },
                { inset: '-1%', dur: 26, dashed: false },
                { inset: '6%', dur: 18, dashed: true },
              ].map((r, i) => (
                <motion.div
                  key={i}
                  className={`absolute rounded-full border ${r.dashed ? 'border-dashed border-white/10' : 'border-nova-400/25'}`}
                  style={{ inset: r.inset }}
                  animate={{ rotate: i % 2 ? -360 : 360 }}
                  transition={{ duration: r.dur, repeat: Infinity, ease: 'linear' }}
                >
                  <span
                    className={`absolute top-1/2 -left-1 size-2 rounded-full ${
                      ['bg-aqua-300 shadow-[0_0_14px_3px_rgba(103,232,249,0.7)]', 'bg-nebula-400 shadow-[0_0_14px_3px_rgba(167,139,250,0.7)]', 'bg-flare-400 shadow-[0_0_14px_3px_rgba(244,114,182,0.6)]'][i]
                    }`}
                  />
                </motion.div>
              ))}
            </motion.div>

            <motion.div
              className="absolute inset-[12%] overflow-hidden rounded-full bg-[radial-gradient(circle_at_30%_25%,#3b82f6_0%,#312e81_55%,#0c1130_100%)] shadow-[0_0_80px_-10px_rgba(59,130,246,0.6),inset_0_0_60px_rgba(4,5,13,0.6)]"
              style={{ x: px, y: py }}
            >
              <img
                src={portrait}
                alt="Portrait of MD Danish"
                width={800}
                height={1067}
                className="absolute inset-0 h-full w-full scale-110 object-cover object-[50%_32%]"
                fetchPriority="high"
              />
              {/* cool the warm office light so the photo sits inside the cosmic palette */}
              <div className="absolute inset-0 bg-gradient-to-tr from-nova-600/35 via-transparent to-nebula-500/25 mix-blend-soft-light" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_55%,rgba(4,5,13,0.55)_100%)]" />
              <div className="absolute inset-0 rounded-full ring-1 ring-white/15 ring-inset" />
            </motion.div>

            {chips.map((c) => (
              <motion.span
                key={c.label}
                className={`absolute rounded-full border px-3 py-1.5 font-mono text-[11px] backdrop-blur-md sm:text-xs ${c.className} ${
                  c.accent ? 'border-aqua-300/40 bg-aqua-300/10 text-aqua-300' : 'border-white/10 bg-space-900/70 text-slate-200'
                }`}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1, y: [0, -10, 0] }}
                transition={{
                  opacity: { delay: 1.2 + c.d * 0.15 },
                  scale: { delay: 1.2 + c.d * 0.15, type: 'spring' },
                  y: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: c.d },
                }}
              >
                {c.label}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollToSection('destinations')}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-slate-500 uppercase sm:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        aria-label="Scroll to the site map"
      >
        Scroll
        <motion.span animate={{ y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <ArrowDown size={16} />
        </motion.span>
      </motion.button>
    </section>
  )
}
