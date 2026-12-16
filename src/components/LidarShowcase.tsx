import { AnimatePresence, motion, useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../lib/utils'
import { TouchWallDemo } from './TouchWallDemo'

const VIDEO = '/media/lidar-wall.mp4'
const POSTER = '/media/lidar-wall-poster.jpg'

type Mode = 'video' | 'demo'

const ExpandIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
)
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

/** Video plays only while visible — saves battery and bandwidth. */
function InlineVideo({ onExpand }: { onExpand: () => void }) {
  const ref = useRef<HTMLVideoElement>(null)
  const inView = useInView(ref, { margin: '0px 0px -20% 0px' })

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (inView) v.play().catch(() => {})
    else v.pause()
  }, [inView])

  return (
    <motion.div layoutId="lidar-video" className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-black">
      <video
        ref={ref}
        src={VIDEO}
        poster={POSTER}
        muted
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover"
        aria-label="Footage of the LiDAR touch wall: people touching a projection wall and particles reacting"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-space-950/80 via-transparent to-space-950/30" />
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full border border-white/10 bg-space-950/70 px-3 py-1.5 font-mono text-[10px] text-slate-200 backdrop-blur">
        <motion.span
          className="size-1.5 rounded-full bg-red-500"
          animate={{ opacity: [1, 0.25, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
        REC · on-site footage
      </div>
      <motion.button
        type="button"
        onClick={onExpand}
        className="absolute right-3 bottom-3 flex items-center gap-2 rounded-full border border-white/15 bg-space-950/70 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur transition-colors hover:border-aqua-300/60 hover:text-aqua-300"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <ExpandIcon /> Watch full
      </motion.button>
    </motion.div>
  )
}

function Lightbox({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [onClose])

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-space-950/85 p-3 backdrop-blur-md sm:p-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="LiDAR wall video"
    >
      <motion.div
        layoutId="lidar-video"
        className="relative aspect-video w-full max-w-6xl overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_0_120px_rgba(59,130,246,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <video src={VIDEO} poster={POSTER} controls autoPlay muted loop playsInline className="h-full w-full object-contain" />
      </motion.div>
      <motion.button
        type="button"
        onClick={onClose}
        aria-label="Close video"
        className="absolute top-4 right-4 grid size-12 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur"
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0, transition: { delay: 0.2 } }}
        exit={{ scale: 0 }}
        whileHover={{ rotate: 90 }}
      >
        <CloseIcon />
      </motion.button>
    </motion.div>,
    document.body,
  )
}

export function LidarShowcase() {
  const [mode, setMode] = useState<Mode>('video')
  const [expanded, setExpanded] = useState(false)

  const tabs: { id: Mode; label: string; hint: string }[] = [
    { id: 'video', label: 'The real wall', hint: 'On-site footage — 4.5m projection, LiDAR-tracked hands.' },
    { id: 'demo', label: 'Try it yourself', hint: 'A tiny version of the wall. Hover, tap, or use several fingers.' },
  ]
  const active = tabs.find((t) => t.id === mode)!

  return (
    <div className="relative flex min-h-[340px] flex-col sm:min-h-[420px]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Showcase" className="flex rounded-full border border-white/10 bg-space-950/50 p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={mode === t.id}
              onClick={() => setMode(t.id)}
              className={cn(
                'relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors sm:px-4',
                mode === t.id ? 'text-space-950' : 'text-slate-300 hover:text-white',
              )}
            >
              {mode === t.id && (
                <motion.span
                  layoutId="showcase-pill"
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-aqua-300 to-nova-400"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={active.id}
            className="text-xs text-slate-400"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            {active.hint}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="relative flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.97, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
            transition={{ duration: 0.35 }}
          >
            {mode === 'video' ? (
              expanded ? (
                <div className="h-full rounded-2xl border border-white/10 bg-black/40" />
              ) : (
                <InlineVideo onExpand={() => setExpanded(true)} />
              )
            ) : (
              <TouchWallDemo />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>{expanded && <Lightbox onClose={() => setExpanded(false)} />}</AnimatePresence>
    </div>
  )
}
