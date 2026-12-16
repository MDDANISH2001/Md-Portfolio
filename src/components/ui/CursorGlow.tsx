import { motion, useMotionValue, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'
import { useFinePointer } from '../../hooks/useMediaQuery'

/**
 * A soft ring that trails the cursor and swells over anything clickable.
 * The native cursor stays visible — this only adds atmosphere.
 */
export function CursorGlow() {
  const fine = useFinePointer()
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 })
  const [hovering, setHovering] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!fine) return
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const target = e.target as HTMLElement | null
      setHovering(!!target?.closest('a, button, [role="button"], input, textarea, [data-cursor]'))
    }
    const leave = () => setVisible(false)
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('mouseleave', leave)
    }
  }, [fine, x, y])

  if (!fine) return null

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[100] rounded-full border border-aqua-300/60 mix-blend-screen"
      style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
      animate={{
        width: hovering ? 56 : 28,
        height: hovering ? 56 : 28,
        opacity: visible ? 1 : 0,
        backgroundColor: hovering ? 'rgba(103,232,249,0.12)' : 'rgba(103,232,249,0)',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    />
  )
}
