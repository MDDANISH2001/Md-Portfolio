import { motion, useReducedMotion } from 'motion/react'
import nebulaSrc from '../../assets/img/nebula.webp'
import { useFinePointer } from '../../hooks/useMediaQuery'
import { NebulaReveal } from './NebulaReveal'
import { Starfield } from './Starfield'

const blobs = [
  { className: 'left-[-15%] top-[-10%] size-[60vmax] bg-nova-600/25', x: [0, 60, -20, 0], y: [0, 40, 80, 0], d: 34 },
  { className: 'right-[-20%] top-[30%] size-[55vmax] bg-nebula-500/20', x: [0, -50, 30, 0], y: [0, -60, 20, 0], d: 40 },
  { className: 'left-[20%] bottom-[-25%] size-[50vmax] bg-flare-500/10', x: [0, 40, -40, 0], y: [0, -30, 10, 0], d: 46 },
]

export function CosmicBackground() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* the old wallpaper, barely there — the cursor reveals the rest */}
      <img src={nebulaSrc} alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.09]" />

      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full blur-[120px] ${b.className}`}
          animate={reduce ? undefined : { x: b.x, y: b.y }}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      <Starfield />
      {fine && !reduce && <NebulaReveal />}

      {/* vignette + grain */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(4,5,13,0.85)_100%)]" />
      <div className="grain absolute inset-0 opacity-[0.07] mix-blend-overlay" />
    </div>
  )
}
