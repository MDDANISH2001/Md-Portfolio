import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useRef, type ReactNode } from 'react'
import { useFinePointer } from '../../hooks/useMediaQuery'
import { cn } from '../../lib/utils'

type Props = { children: ReactNode; className?: string; max?: number; glow?: string }

/** 3D tilt toward the cursor plus a soft spotlight that follows it. */
export function TiltCard({ children, className, max = 8, glow = 'rgba(103,232,249,0.14)' }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 180, damping: 20 })
  const sy = useSpring(py, { stiffness: 180, damping: 20 })
  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])
  const gx = useTransform(px, (v) => `${v * 100}%`)
  const gy = useTransform(py, (v) => `${v * 100}%`)
  const spotlight = useMotionTemplate`radial-gradient(500px circle at ${gx} ${gy}, ${glow}, transparent 45%)`

  return (
    <div className="[perspective:1200px]">
      <motion.div
        ref={ref}
        className={cn('group relative [transform-style:preserve-3d]', className)}
        style={fine ? { rotateX, rotateY } : undefined}
        onPointerMove={(e) => {
          if (!fine || !ref.current) return
          const r = ref.current.getBoundingClientRect()
          px.set((e.clientX - r.left) / r.width)
          py.set((e.clientY - r.top) / r.height)
        }}
        onPointerLeave={() => {
          px.set(0.5)
          py.set(0.5)
        }}
      >
        {children}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: spotlight }}
        />
      </motion.div>
    </div>
  )
}
