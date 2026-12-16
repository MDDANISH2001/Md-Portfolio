import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

/**
 * Cycles through words, "typing" each one letter by letter and
 * deleting it in reverse. Pure motion — no typewriter library.
 */
export function RotatingTypewriter({ words, hold = 2200 }: { words: string[]; hold?: number }) {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  const word = words[i]

  useEffect(() => {
    const id = setTimeout(() => setI((n) => (n + 1) % words.length), hold + word.length * 45)
    return () => clearTimeout(id)
  }, [i, word.length, words.length, hold])

  return (
    <span className="relative inline-flex items-baseline">
      <span className="sr-only">{word}</span>
      <AnimatePresence mode="wait">
        <motion.span
          key={word}
          aria-hidden
          className="text-cosmic inline-block whitespace-nowrap"
          initial="hidden"
          animate="show"
          exit="hidden"
          variants={{
            show: { transition: { staggerChildren: reduce ? 0 : 0.045 } },
            hidden: { transition: { staggerChildren: reduce ? 0 : 0.02, staggerDirection: -1 } },
          }}
        >
          {word.split('').map((ch, k) => (
            <motion.span
              key={k}
              className="inline-block"
              variants={{
                show: { opacity: 1, y: 0, filter: 'blur(0px)' },
                hidden: { opacity: 0, y: '0.3em', filter: 'blur(4px)' },
              }}
              transition={{ duration: 0.18 }}
            >
              {ch === ' ' ? ' ' : ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
      <motion.span
        aria-hidden
        className="ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] self-center rounded-full bg-aqua-300"
        animate={{ opacity: [1, 0, 1] }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
    </span>
  )
}
