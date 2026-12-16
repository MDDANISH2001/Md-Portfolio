import { useAnimationFrame, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { warp } from '../../lib/transition'

type Star = { x: number; y: number; z: number; r: number; phase: number; speed: number; tint: string }
type Meteor = { x: number; y: number; vx: number; vy: number; life: number; max: number }

const TINTS = ['255,255,255', '186,230,253', '199,210,254', '233,213,255', '165,243,252']

/**
 * Canvas starfield with three depth layers: parallax on pointer + scroll,
 * twinkling, and the occasional shooting star. Frame loop runs through
 * motion's useAnimationFrame so every animation on the site shares one ticker.
 *
 * During a page change the shared `warp` value rises towards 1 and the stars
 * stream outward from the centre as hyperspace streaks.
 */
export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stars = useRef<Star[]>([])
  const meteors = useRef<Meteor[]>([])
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
  const nextMeteor = useRef(2500)
  const reduce = useReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(420, Math.floor((w * h) / 4200))
      stars.current = Array.from({ length: count }, () => {
        const z = Math.random() ** 2 * 0.9 + 0.1
        return {
          x: Math.random(),
          y: Math.random(),
          z,
          r: z * 1.6 + 0.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 2,
          tint: TINTS[(Math.random() * TINTS.length) | 0],
        }
      })
    }
    const onMove = (e: PointerEvent) => {
      pointer.current.tx = e.clientX / window.innerWidth - 0.5
      pointer.current.ty = e.clientY / window.innerHeight - 0.5
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  useAnimationFrame((time, delta) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const w = window.innerWidth
    const h = window.innerHeight
    const p = pointer.current
    p.x += (p.tx - p.x) * 0.05
    p.y += (p.ty - p.y) * 0.05
    const scroll = window.scrollY
    const t = reduce ? 0 : time / 1000

    ctx.clearRect(0, 0, w, h)

    const wv = reduce ? 0 : warp.get()
    if (wv > 0.002) {
      drawWarp(ctx, stars.current, w, h, wv, delta, scroll, p)
      return
    }

    for (const s of stars.current) {
      const px = s.x * w - p.x * s.z * 40
      let py = (s.y * h - scroll * s.z * 0.12 - p.y * s.z * 40) % h
      if (py < 0) py += h
      const twinkle = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase)
      ctx.beginPath()
      ctx.fillStyle = `rgba(${s.tint},${(0.25 + s.z * 0.75) * twinkle})`
      ctx.arc(px, py, s.r, 0, Math.PI * 2)
      ctx.fill()
      if (s.z > 0.85) {
        ctx.fillStyle = `rgba(${s.tint},${0.08 * twinkle})`
        ctx.beginPath()
        ctx.arc(px, py, s.r * 4, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (reduce) return

    // Shooting stars
    nextMeteor.current -= delta
    if (nextMeteor.current <= 0) {
      nextMeteor.current = 3500 + Math.random() * 6000
      const angle = Math.PI * (0.15 + Math.random() * 0.15)
      const speed = 0.9 + Math.random() * 0.6
      meteors.current.push({
        x: Math.random() * w * 0.8 + w * 0.1,
        y: Math.random() * h * 0.35,
        vx: -Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        max: 900 + Math.random() * 500,
      })
    }
    meteors.current = meteors.current.filter((m) => m.life < m.max)
    for (const m of meteors.current) {
      m.life += delta
      m.x += m.vx * delta
      m.y += m.vy * delta
      const k = 1 - m.life / m.max
      const tail = 140 * k + 30
      const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail)
      g.addColorStop(0, `rgba(207,250,254,${0.9 * k})`)
      g.addColorStop(1, 'rgba(207,250,254,0)')
      ctx.strokeStyle = g
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(m.x, m.y)
      ctx.lineTo(m.x - m.vx * tail, m.y - m.vy * tail)
      ctx.stroke()
    }
  })

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />
}

/**
 * Hyperspace: every star moves away from the centre (faster when nearer) and is
 * drawn as a streak pointing back at it. Stars that leave the screen respawn near
 * the centre, so the field never empties. Positions are written back to the star
 * data, so when the warp ends the field simply settles where it is.
 */
function drawWarp(
  ctx: CanvasRenderingContext2D,
  stars: Star[],
  w: number,
  h: number,
  wv: number,
  delta: number,
  scroll: number,
  p: { x: number; y: number },
) {
  const cx = w / 2
  const cy = h / 2
  const maxD = Math.hypot(cx, cy)
  const dt = Math.min(delta, 50)

  // a soft glow at the vanishing point
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxD * 0.6)
  glow.addColorStop(0, `rgba(165,243,252,${0.16 * wv})`)
  glow.addColorStop(1, 'rgba(165,243,252,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  ctx.lineCap = 'round'
  for (const s of stars) {
    const offX = p.x * s.z * 40
    const offY = scroll * s.z * 0.12 + p.y * s.z * 40
    const px = s.x * w - offX
    let py = (s.y * h - offY) % h
    if (py < 0) py += h

    const dx = px - cx
    const dy = py - cy
    const d = Math.hypot(dx, dy) || 1
    // accelerate outward: speed grows with depth and with distance from the centre
    const v = wv * dt * (0.0009 + s.z * 0.0028) * (0.25 + d / maxD)
    let nx = px + dx * v * 6
    let ny = py + dy * v * 6

    if (nx < -20 || nx > w + 20 || ny < 2 || ny > h - 2) {
      // respawn close to the vanishing point
      const a = Math.random() * Math.PI * 2
      const rr = 8 + Math.random() * maxD * 0.18
      nx = cx + Math.cos(a) * rr
      ny = cy + Math.sin(a) * rr
    }
    s.x = (nx + offX) / w
    s.y = (((ny + offY) / h) % 1 + 1) % 1

    const len = wv * (8 + s.z * 150) * (0.2 + d / maxD)
    const ux = dx / d
    const uy = dy / d
    const g = ctx.createLinearGradient(nx, ny, nx - ux * len, ny - uy * len)
    g.addColorStop(0, `rgba(${s.tint},${0.35 + s.z * 0.65})`)
    g.addColorStop(1, `rgba(${s.tint},0)`)
    ctx.strokeStyle = g
    ctx.lineWidth = s.r * (1 + wv * 0.8)
    ctx.beginPath()
    ctx.moveTo(nx, ny)
    ctx.lineTo(nx - ux * len, ny - uy * len)
    ctx.stroke()
  }
}
