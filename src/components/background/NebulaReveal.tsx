import { useAnimationFrame } from 'motion/react'
import { useEffect, useRef } from 'react'
import nebulaSrc from '../../assets/img/nebula.webp'

type Point = { x: number; y: number; t: number }

const TRAIL_MS = 1100
const BRUSH = 120

/**
 * The idea from the first version of this portfolio, rebuilt properly:
 * the nebula is hidden in the dark, and the cursor wipes a glowing trail
 * that reveals it, fading out after ~1s.
 */
export function NebulaReveal() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mask = useRef<HTMLCanvasElement | null>(null)
  const img = useRef<HTMLImageElement | null>(null)
  const points = useRef<Point[]>([])
  const dirty = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    mask.current = document.createElement('canvas')
    const image = new Image()
    image.src = nebulaSrc
    image.onload = () => (img.current = image)

    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      canvas.width = w
      canvas.height = h
      if (mask.current) {
        mask.current.width = w
        mask.current.height = h
      }
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      points.current.unshift({ x: e.clientX, y: e.clientY, t: performance.now() })
    }
    const onLeave = () => (points.current = [])
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    const m = mask.current
    const mctx = m?.getContext('2d')
    const image = img.current
    if (!canvas || !ctx || !m || !mctx || !image) return

    const now = performance.now()
    const pts = points.current
    while (pts.length && now - pts[pts.length - 1].t > TRAIL_MS) pts.pop()

    if (!pts.length) {
      if (dirty.current) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        dirty.current = false
      }
      return
    }
    dirty.current = true

    // 1) paint the fading trail into the mask
    mctx.clearRect(0, 0, m.width, m.height)
    mctx.lineCap = 'round'
    mctx.lineJoin = 'round'
    mctx.filter = 'blur(18px)'
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1]
      const b = pts[i]
      const life = Math.max(0, 1 - (now - b.t) / TRAIL_MS)
      mctx.strokeStyle = `rgba(0,0,0,${life})`
      mctx.lineWidth = BRUSH * (0.45 + 0.55 * life)
      mctx.beginPath()
      mctx.moveTo(a.x, a.y)
      mctx.lineTo(b.x, b.y)
      mctx.stroke()
    }
    if (pts.length === 1) {
      mctx.fillStyle = 'rgba(0,0,0,1)'
      mctx.beginPath()
      mctx.arc(pts[0].x, pts[0].y, BRUSH / 2, 0, Math.PI * 2)
      mctx.fill()
    }
    mctx.filter = 'none'

    // 2) draw the nebula (object-fit: cover) and keep only what the mask covers
    const w = canvas.width
    const h = canvas.height
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
    const iw = image.naturalWidth * scale
    const ih = image.naturalHeight * scale
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(image, (w - iw) / 2, (h - ih) / 2, iw, ih)
    ctx.globalCompositeOperation = 'destination-in'
    ctx.drawImage(m, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
  })

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 h-full w-full opacity-70 mix-blend-screen"
    />
  )
}
