import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect } from 'react'

const WORDS = ['initialising orbit', 'aligning stars', 'calibrating lidar', 'ready for launch']

export function Preloader({ onDone }: { onDone: () => void }) {
  const reduce = useReducedMotion()
  const count = useMotionValue(0)
  const rounded = useTransform(count, (v) => String(Math.round(v)).padStart(3, '0'))
  const word = useTransform(count, (v) => WORDS[Math.min(WORDS.length - 1, Math.floor(v / 26))])
  const dash = useTransform(count, [0, 100], [0, 1])

  useEffect(() => {
    if (reduce) {
      onDone()
      return
    }
    const controls = animate(count, 100, {
      duration: 1.6,
      ease: [0.65, 0, 0.35, 1],
      onComplete: () => setTimeout(onDone, 150),
    })
    return () => controls.stop()
  }, [count, onDone, reduce])

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-space-950"
      initial={{ clipPath: 'circle(150% at 100% 0%)' }}
      exit={{ clipPath: 'circle(0% at 100% 0%)', transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } }}
      aria-label="Loading"
      role="status"
    >
      <div className="relative grid size-56 place-items-center sm:size-72">
        <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
          <motion.circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="url(#pl)"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{ pathLength: dash }}
          />
          <defs>
            <linearGradient id="pl" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#67e8f9" />
              <stop offset="1" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
        </svg>
        <motion.div
          className="absolute inset-6 rounded-full border border-dashed border-white/10"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        >
          <span className="absolute top-0 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua-300 shadow-[0_0_12px_3px_rgba(103,232,249,0.7)]" />
        </motion.div>
        <div className="text-center">
          <motion.p className="font-display text-5xl font-semibold text-white tabular-nums sm:text-6xl">{rounded}</motion.p>
          <motion.p className="mt-3 font-mono text-[10px] tracking-[0.3em] text-aqua-300/80 uppercase">{word}</motion.p>
        </div>
      </div>
    </motion.div>
  )
}
