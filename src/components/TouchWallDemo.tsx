import { motion, useAnimationFrame, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

type P = { ox: number; oy: number; x: number; y: number; vx: number; vy: number }
type Touch = { x: number; y: number; id: number; last: number }
type Ripple = { x: number; y: number; t: number }

const GAP = 22
const RADIUS = 95
const IDLE_MS = 2200

type RGB = [number, number, number]
const SLATE: RGB = [100, 116, 139]
const AQUA: RGB = [103, 232, 249]
const VIOLET: RGB = [167, 139, 250]
const mix = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
]

/** One simulation + render step. Kept outside the component: it mutates particle state every frame. */
function drawFrame(ctx: CanvasRenderingContext2D, w: number, h: number, now: number, pts: P[], inputs: Touch[], ripples: Ripple[]) {
  ctx.clearRect(0, 0, w, h)

  for (const p of pts) {
    for (const tch of inputs) {
      const dx = p.x - tch.x
      const dy = p.y - tch.y
      const d2 = dx * dx + dy * dy
      if (d2 < RADIUS * RADIUS && d2 > 0.01) {
        const d = Math.sqrt(d2)
        const f = (1 - d / RADIUS) * 2.2
        p.vx += (dx / d) * f
        p.vy += (dy / d) * f
      }
    }
    for (const r of ripples) {
      const age = (now - r.t) / 1400
      const ring = age * 260
      const dx = p.x - r.x
      const dy = p.y - r.y
      const d = Math.sqrt(dx * dx + dy * dy) || 1
      const band = Math.abs(d - ring)
      if (band < 18) {
        const f = (1 - band / 18) * 1.4 * (1 - age)
        p.vx += (dx / d) * f
        p.vy += (dy / d) * f
      }
    }
    p.vx += (p.ox - p.x) * 0.055
    p.vy += (p.oy - p.y) * 0.055
    p.vx *= 0.84
    p.vy *= 0.84
    p.x += p.vx
    p.y += p.vy

    const disp = Math.min(1, Math.hypot(p.x - p.ox, p.y - p.oy) / 30)
    // slate -> aqua -> violet as displacement grows
    const [r, g, b] = disp < 0.6 ? mix(SLATE, AQUA, disp / 0.6) : mix(AQUA, VIOLET, (disp - 0.6) / 0.4)
    ctx.fillStyle = `rgba(${r},${g},${b},${0.35 + disp * 0.65})`
    ctx.beginPath()
    ctx.arc(p.x, p.y, 1.1 + disp * 1.8, 0, Math.PI * 2)
    ctx.fill()
  }

  // ripple rings
  for (const r of ripples) {
    const age = (now - r.t) / 1400
    ctx.strokeStyle = `rgba(103,232,249,${0.5 * (1 - age)})`
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.arc(r.x, r.y, age * 260, 0, Math.PI * 2)
    ctx.stroke()
  }

  // LiDAR-style crosshairs + IDs
  ctx.font = '500 10px "JetBrains Mono", monospace'
  for (const tch of inputs) {
    const ghost = tch.id === 0
    ctx.strokeStyle = ghost ? 'rgba(167,139,250,0.55)' : 'rgba(103,232,249,0.9)'
    ctx.fillStyle = ctx.strokeStyle
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(tch.x, tch.y, 16, 0, Math.PI * 2)
    ctx.moveTo(tch.x - 24, tch.y)
    ctx.lineTo(tch.x - 8, tch.y)
    ctx.moveTo(tch.x + 8, tch.y)
    ctx.lineTo(tch.x + 24, tch.y)
    ctx.moveTo(tch.x, tch.y - 24)
    ctx.lineTo(tch.x, tch.y - 8)
    ctx.moveTo(tch.x, tch.y + 8)
    ctx.lineTo(tch.x, tch.y + 24)
    ctx.stroke()
    ctx.fillText(
      ghost ? 'idle · demo' : `#${tch.id}  ${Math.round(tch.x)},${Math.round(tch.y)}`,
      tch.x + 22,
      tch.y - 18,
    )
  }
}

/**
 * A miniature of the LiDAR touch wall: a field of particles that reacts to
 * every pointer (mouse hover, touch, multi-touch), with LiDAR-style touch IDs.
 * When nobody is interacting, a "ghost" hand keeps it alive.
 */
export function TouchWallDemo() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particles = useRef<P[]>([])
  const touches = useRef(new Map<number, Touch>())
  const ripples = useRef<Ripple[]>([])
  const size = useRef({ w: 0, h: 0 })
  const nextId = useRef(1)
  const lastInput = useRef(-IDLE_MS)
  const inView = useInView(wrapRef, { margin: '100px' })
  const reduce = useReducedMotion()
  const [count, setCount] = useState(0)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const { width: w, height: h } = wrap.getBoundingClientRect()
      size.current = { w, h }
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
      const pts: P[] = []
      const cols = Math.floor(w / GAP)
      const rows = Math.floor(h / GAP)
      const offX = (w - (cols - 1) * GAP) / 2
      const offY = (h - (rows - 1) * GAP) / 2
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = offX + c * GAP
          const y = offY + r * GAP
          pts.push({ ox: x, oy: y, x, y, vx: 0, vy: 0 })
        }
      particles.current = pts
    }
    build()
    const ro = new ResizeObserver(build)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [])

  const local = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const upsert = (e: React.PointerEvent) => {
    const { x, y } = local(e)
    const map = touches.current
    const existing = map.get(e.pointerId)
    map.set(e.pointerId, { x, y, id: existing?.id ?? nextId.current++, last: performance.now() })
    lastInput.current = performance.now()
    if (map.size !== count) setCount(map.size)
  }
  const remove = (e: React.PointerEvent) => {
    touches.current.delete(e.pointerId)
    setCount(touches.current.size)
    if (touches.current.size === 0) nextId.current = 1
  }

  useAnimationFrame((time) => {
    if (!inView) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const { w, h } = size.current
    const now = performance.now()

    // inputs this frame: real touches, or the ghost when idle
    const inputs: Touch[] = [...touches.current.values()]
    const idle = now - lastInput.current > IDLE_MS && inputs.length === 0
    if (idle && !reduce) {
      const t = time / 1000
      inputs.push({ x: w / 2 + Math.sin(t * 0.7) * w * 0.33, y: h / 2 + Math.sin(t * 1.3) * h * 0.28, id: 0, last: now })
      if (Math.random() < 0.012) ripples.current.push({ x: inputs[0].x, y: inputs[0].y, t: now })
    }

    ripples.current = ripples.current.filter((r) => now - r.t < 1400)

    drawFrame(ctx, w, h, now, particles.current, inputs, ripples.current)
  })

  return (
    <div
      ref={wrapRef}
      className="relative h-full min-h-[300px] w-full overflow-hidden rounded-2xl border border-white/10 bg-space-950/80"
      data-cursor
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y"
        aria-label="Interactive particle wall: move, click or touch with multiple fingers"
        role="img"
        onPointerMove={upsert}
        onPointerDown={(e) => {
          upsert(e)
          const { x, y } = local(e)
          ripples.current.push({ x, y, t: performance.now() })
        }}
        onPointerUp={(e) => e.pointerType !== 'mouse' && remove(e)}
        onPointerCancel={remove}
        onPointerLeave={remove}
      />
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full border border-white/10 bg-space-950/70 px-3 py-1.5 font-mono text-[10px] text-slate-300 backdrop-blur">
        <motion.span
          className="size-1.5 rounded-full bg-emerald-400"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
        LIVE · {count > 0 ? `${count} touch${count > 1 ? 'es' : ''}` : 'touch / move / tap'}
      </div>
      <div className="pointer-events-none absolute right-3 bottom-3 font-mono text-[10px] text-slate-500">
        scan 60Hz · multi-touch
      </div>
    </div>
  )
}
