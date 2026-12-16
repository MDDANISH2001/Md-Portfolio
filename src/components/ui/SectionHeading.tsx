import { motion } from 'motion/react'
import type { ReactNode } from 'react'

type Props = {
  index: string
  eyebrow: string
  title: ReactNode
  children?: ReactNode
  /** each page's main heading is its h1; sections inside a page use h2 */
  as?: 'h1' | 'h2'
}

export function SectionHeading({ index, eyebrow, title, children, as = 'h1' }: Props) {
  const Heading = as === 'h1' ? motion.h1 : motion.h2
  return (
    <div className="mb-12 max-w-3xl sm:mb-16">
      <motion.div
        className="mb-5 flex items-center gap-3 font-mono text-xs tracking-[0.25em] text-aqua-300 uppercase"
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <span className="text-slate-500">{index}</span>
        <motion.span
          className="h-px w-10 origin-left bg-gradient-to-r from-aqua-300 to-transparent"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
        {eyebrow}
      </motion.div>
      <Heading
        className="font-display text-3xl leading-[1.1] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        {title}
      </Heading>
      {children && (
        <motion.p
          className="mt-5 text-base leading-relaxed text-slate-400 sm:text-lg"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          {children}
        </motion.p>
      )}
    </div>
  )
}
