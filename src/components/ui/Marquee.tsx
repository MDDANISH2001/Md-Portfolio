import { motion, useReducedMotion } from 'motion/react'

/** Infinite, skewed ribbon of words between sections. */
export function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const reduce = useReducedMotion()
  const row = [...items, ...items]
  return (
    <div className="relative -rotate-2 overflow-hidden border-y border-white/10 bg-space-900/60 py-4 backdrop-blur-sm [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] sm:py-5">
      <motion.div
        className="flex w-max gap-10"
        animate={reduce ? undefined : { x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
        aria-hidden
      >
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-xl font-medium whitespace-nowrap text-white/80 sm:text-3xl">
            {t}
            <span className="text-aqua-300">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  )
}
