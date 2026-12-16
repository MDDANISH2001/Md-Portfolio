import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import type { CloseFx, OpenFx } from '../../config/menuFx'
import { cn } from '../../lib/utils'
import { revealSwapped, runClose, runOpen, settleClosed, settleOpen, type FxContext } from './fx/menuFx'
import { arcPoints } from './orbitGeometry'

export type Corner = 'right' | 'left'

export type OrbitItem = {
  key: string
  label: string
  index?: string
  active?: boolean
  onSelect: () => void
  /** optional element beside the label (e.g. the "roles" pill on About) */
  extra?: ReactNode
  muted?: boolean
}

/** Small round buttons on the outer rim (socials). */
export type OrbitSatellite = {
  key: string
  /** degrees from the top edge: 0 = along the top, 90 = down the side */
  angle: number
  /** distance from the corner as a fraction of the radius */
  distance: number
  node: ReactNode
}

type Props = {
  corner: Corner
  radius: number
  open: boolean
  /** changing it swaps the item list in place (used for the roles on small screens) */
  listKey: string
  items: OrbitItem[]
  satellites?: OrbitSatellite[]
  heading?: string
  id?: string
  label: string
  openFx: OpenFx
  closeFx: CloseFx
  /** element the liquid animation pours out of; defaults to the corner itself */
  sourceSelector?: string
}

const DROPS = 6

/**
 * A quarter-circle that grows from a screen corner, with its items sitting on an
 * inner orbit. This is the navbar concept from the original portfolio; the way it
 * appears and disappears is chosen in `.env` (see src/config/menuFx.ts).
 */
export function OrbitPanel({
  corner,
  radius: R,
  open,
  listKey,
  items,
  satellites = [],
  heading,
  id,
  label,
  openFx,
  closeFx,
  sourceSelector,
}: Props) {
  const right = corner === 'right'
  const side = right ? 'right' : 'left'
  const dir: 1 | -1 = right ? 1 : -1
  const compact = R < 480
  const r = R * (compact ? 0.64 : 0.7)
  const pts = arcPoints(items.length, r, compact ? 0.26 : 0.22)
  const fontSize = Math.max(16, R * 0.045)
  const reduced = useReducedMotion() ?? false
  const gooId = useId().replace(/:/g, '')

  const scope = useRef<HTMLElement>(null)
  const running = useRef<AnimationPlaybackControls[]>([])
  const wasOpen = useRef(false)

  /* ── radar: one motion value (0–90°) drives the mask, the arm and its glow ── */
  const sweep = useMotionValue(90)
  const trail = useMotionValue(0)
  const mask = useTransform(sweep, (s) => {
    if (s >= 90) return 'none'
    return right
      ? `conic-gradient(from ${270 - s - 1.5}deg at 50% 50%, transparent 0deg, #000 1.5deg, #000 ${s + 1.5}deg, transparent ${s + 1.5}deg)`
      : `conic-gradient(from 90deg at 50% 50%, #000 0deg, #000 ${Math.max(0, s - 1.5)}deg, transparent ${s}deg)`
  })
  const glow = useTransform(sweep, (s) =>
    right
      ? `conic-gradient(from ${270 - s}deg at 50% 50%, rgba(103,232,249,0.42) 0deg, rgba(103,232,249,0) 34deg, transparent 360deg)`
      : `conic-gradient(from ${90 + s - 34}deg at 50% 50%, rgba(103,232,249,0) 0deg, rgba(103,232,249,0.42) 34deg, transparent 34deg)`,
  )
  const armRotate = useTransform(sweep, (s) => (right ? 180 - s : s))

  // goo layer geometry (svg user space)
  const S = Math.round(R * 1.2)
  const cornerPt = { x: right ? S : 0, y: 0 }

  const context = (): FxContext | null => {
    const root = scope.current
    if (!root) return null
    const q = <T extends Element>(sel: string) => root.querySelector(sel) as T
    const qa = <T extends Element>(sel: string) => Array.from(root.querySelectorAll(sel)) as T[]

    // where the liquid comes from: the centre of the source element, relative to the corner
    let source = cornerPt
    const src = sourceSelector ? document.querySelector(sourceSelector) : null
    if (src) {
      const b = src.getBoundingClientRect()
      const vw = document.documentElement.clientWidth
      const fromCorner = right ? vw - (b.left + b.width / 2) : b.left + b.width / 2
      source = { x: right ? S - fromCorner : fromCorner, y: b.top + b.height / 2 }
    }

    return {
      els: {
        planet: q('[data-fx="planet"]'),
        flash: q('[data-fx="flash"]'),
        shock: q('[data-fx="shock"]'),
        ripples: qa('[data-fx="ripple"]'),
        hole: q('[data-fx="hole"]'),
        goo: q('[data-fx="goo"]'),
        gooMain: q('[data-fx="goo-main"]'),
        gooSource: q('[data-fx="goo-source"]'),
        drops: qa('[data-fx="drop"]'),
        items: qa('[data-orbit-item]'),
      },
      R,
      dir,
      corner: cornerPt,
      source,
      sweep,
      trail,
    }
  }

  // run the choreography whenever the panel opens or closes
  useEffect(() => {
    if (open === wasOpen.current) return
    wasOpen.current = open
    const ctx = context()
    if (!ctx) return
    running.current.forEach((c) => c.stop())
    const controls = open ? runOpen(openFx, ctx, reduced) : runClose(closeFx, ctx, reduced)
    running.current = controls
    Promise.all(controls).then(() => {
      // only settle if nothing newer has started meanwhile
      if (running.current !== controls) return
      if (open) settleOpen(ctx)
      else settleClosed(ctx)
    })
    // context() reads the latest props; the effect should only fire on open/close
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // stop everything on unmount
  useEffect(() => () => running.current.forEach((c) => c.stop()), [])

  const state = open ? 'open' : 'closed'

  return (
    <nav
      ref={scope}
      id={id}
      aria-label={label}
      aria-hidden={!open}
      inert={!open}
      className={cn('fixed top-0 z-50 size-0', right ? 'right-0' : 'left-0', !open && 'pointer-events-none')}
    >
      {/* sonar ripples */}
      {[0, 1, 2].map((k) => (
        <div
          key={k}
          data-fx="ripple"
          aria-hidden
          className="absolute rounded-full border-2 border-aqua-300/70 shadow-[0_0_40px_rgba(103,232,249,0.35),inset_0_0_40px_rgba(103,232,249,0.2)]"
          style={{ width: R * 2, height: R * 2, top: -R, [side]: -R, opacity: 0 }}
        />
      ))}

      {/* the planet */}
      <div
        data-fx="planet"
        className="absolute"
        style={{ width: R * 2, height: R * 2, top: -R, [side]: -R, opacity: 0 }}
      >
        <motion.div className="absolute inset-0 rounded-full" style={{ maskImage: mask, WebkitMaskImage: mask }}>
          <div
            className="absolute inset-0 overflow-hidden rounded-full border border-white/10 shadow-[inset_0_0_120px_rgba(4,5,13,0.9),0_0_120px_rgba(37,99,235,0.35)] backdrop-blur-2xl"
            style={{
              background:
                'radial-gradient(circle at center, rgba(37,99,235,0.92) 0%, rgba(30,58,175,0.88) 38%, rgba(49,30,129,0.86) 70%, rgba(12,17,48,0.92) 100%)',
            }}
          >
            {[0.3, 0.7, 0.92].map((k, i) => (
              <div
                key={k}
                className={cn('absolute rounded-full border', i === 1 ? 'border-white/25' : 'border-dashed border-white/10')}
                style={{ inset: R * (1 - k) }}
              />
            ))}
            {/* a satellite riding the item orbit */}
            <motion.div
              className="absolute"
              style={{ inset: R * 0.3 }}
              animate={open && !reduced ? { rotate: right ? 360 : -360 } : { rotate: 0 }}
              transition={open ? { duration: 24, repeat: Infinity, ease: 'linear' } : { duration: 0 }}
            >
              <span className="absolute top-1/2 left-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua-300 shadow-[0_0_16px_4px_rgba(103,232,249,0.7)]" />
            </motion.div>
            <div className="grain absolute inset-0 opacity-[0.12] mix-blend-overlay" />
          </div>
          {/* radar afterglow behind the arm */}
          <motion.div className="absolute inset-0 rounded-full" style={{ background: glow, opacity: trail }} />
        </motion.div>
      </div>

      {/* radar arm */}
      <motion.div
        aria-hidden
        className="absolute top-0 left-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-aqua-300 via-aqua-300/80 to-aqua-300/0 shadow-[0_0_18px_3px_rgba(103,232,249,0.55)]"
        style={{ width: R, rotate: armRotate, opacity: trail, y: -1 }}
      />

      {/* supernova: flash + shockwave */}
      <div
        data-fx="flash"
        aria-hidden
        className="absolute rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(165,243,252,0.6)_30%,rgba(59,130,246,0)_70%)]"
        style={{ width: R, height: R, top: -R / 2, [side]: -R / 2, opacity: 0 }}
      />
      <div
        data-fx="shock"
        aria-hidden
        className="absolute rounded-full border-[3px] border-white/80 shadow-[0_0_60px_10px_rgba(103,232,249,0.45),inset_0_0_60px_rgba(167,139,250,0.4)]"
        style={{ width: R * 2, height: R * 2, top: -R, [side]: -R, opacity: 0 }}
      />

      {/* black hole: accretion disk */}
      <div
        data-fx="hole"
        aria-hidden
        className="absolute rounded-full"
        style={{
          width: R * 0.6,
          height: R * 0.6,
          top: -R * 0.3,
          [side]: -R * 0.3,
          opacity: 0,
          background:
            'radial-gradient(circle, #000 0 34%, transparent 36%), conic-gradient(from 0deg, #f472b6, #fbbf24, #22d3ee, #a78bfa, #f472b6)',
          boxShadow: '0 0 60px 12px rgba(167,139,250,0.55), 0 0 120px 30px rgba(244,114,182,0.25)',
          maskImage: 'radial-gradient(circle, #000 58%, transparent 72%)',
          WebkitMaskImage: 'radial-gradient(circle, #000 58%, transparent 72%)',
        }}
      />

      {/* liquid: gooey svg blob */}
      <svg
        data-fx="goo"
        aria-hidden
        className="absolute top-0 overflow-visible"
        style={{ [side]: 0, opacity: 0 }}
        width={S}
        height={S}
        viewBox={`0 0 ${S} ${S}`}
      >
        <defs>
          <filter id={`goo-${gooId}`} x="0" y="0" width={S} height={S} filterUnits="userSpaceOnUse">
            <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
          <radialGradient id={`goo-fill-${gooId}`} cx={cornerPt.x} cy={cornerPt.y} r={R} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#2563eb" />
            <stop offset="0.38" stopColor="#1e3aaf" />
            <stop offset="0.7" stopColor="#311e81" />
            <stop offset="1" stopColor="#0c1130" />
          </radialGradient>
        </defs>
        <g filter={`url(#goo-${gooId})`} fill={`url(#goo-fill-${gooId})`}>
          <circle data-fx="goo-main" cx={cornerPt.x} cy={cornerPt.y} r={0} />
          <circle data-fx="goo-source" cx={cornerPt.x} cy={cornerPt.y} r={0} />
          {Array.from({ length: DROPS }, (_, k) => (
            <circle key={k} data-fx="drop" cx={cornerPt.x} cy={cornerPt.y} r={0} />
          ))}
        </g>
      </svg>

      {heading && (
        <ul aria-hidden>
          <Pivot right={right} angle={0.05} index={0}>
            <p
              className="absolute font-mono text-[11px] tracking-[0.3em] whitespace-nowrap text-aqua-300/80 uppercase"
              style={{ top: R * 0.1, [side]: R * 0.2 }}
            >
              {heading}
            </p>
          </Pivot>
        </ul>
      )}

      <AnimatePresence mode="wait" custom={open}>
        <ItemList key={listKey} open={open} dir={dir}>
          {items.map((item, i) => (
            <Pivot key={item.key} right={right} angle={Math.atan2(pts[i].y, pts[i].x) / (Math.PI / 2)} index={i}>
              <div
                className={cn('absolute flex -translate-y-1/2 items-center gap-3', !right && 'flex-row-reverse')}
                style={{ top: pts[i].y, [side]: pts[i].x - 5 }}
              >
                {/* extras sit on the inner side of the dot, toward the corner, where there is always room */}
                {item.extra && (
                  <div className={cn('absolute top-1/2 -translate-y-1/2', right ? 'left-full ml-4' : 'right-full mr-4')}>
                    {item.extra}
                  </div>
                )}
                <button
                  type="button"
                  onClick={item.onSelect}
                  className={cn(
                    'group flex items-baseline gap-2 font-display font-semibold whitespace-nowrap transition-colors',
                    !right && 'flex-row-reverse',
                    item.active ? 'text-white' : item.muted ? 'text-white/55 hover:text-white' : 'text-white/80 hover:text-white',
                  )}
                  style={{ fontSize }}
                  aria-current={item.active ? 'page' : undefined}
                >
                  {item.index && <span className="font-mono text-[11px] font-normal text-aqua-300/70">{item.index}</span>}
                  <motion.span
                    className={cn(
                      'inline-block [text-shadow:0_0_24px_rgba(103,232,249,0)] group-hover:[text-shadow:0_0_24px_rgba(103,232,249,0.8)]',
                      item.active && 'text-cosmic',
                    )}
                    whileHover={{ x: -8 * dir }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  >
                    {item.label}
                  </motion.span>
                </button>
                {/* the dot sitting exactly on the orbit */}
                <span className="relative flex size-2.5 shrink-0">
                  {item.active && state === 'open' && (
                    <motion.span
                      className="absolute inset-0 rounded-full bg-aqua-300"
                      animate={{ scale: [1, 2.6], opacity: [0.7, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                    />
                  )}
                  <span
                    className={cn(
                      'relative size-2.5 rounded-full border',
                      item.active ? 'border-aqua-300 bg-aqua-300' : 'border-white/60 bg-space-900',
                    )}
                  />
                </span>
              </div>
            </Pivot>
          ))}
        </ItemList>
      </AnimatePresence>

      {satellites.length > 0 && (
        <ul>
          {satellites.map((s, i) => {
            const a = (s.angle * Math.PI) / 180
            const x = Math.cos(a) * R * s.distance
            const y = Math.sin(a) * R * s.distance
            return (
              <Pivot key={s.key} right={right} angle={s.angle / 90} index={items.length + i}>
                <div className="absolute" style={{ [side]: x, top: y, translate: right ? '50% -50%' : '-50% -50%' }}>
                  {s.node}
                </div>
              </Pivot>
            )
          })}
        </ul>
      )}
    </nav>
  )
}

/** A zero-size box on the corner; rotating or scaling it swings its item around the corner. */
function Pivot({ right, angle, index, children }: { right: boolean; angle: number; index: number; children: ReactNode }) {
  return (
    <li
      data-orbit-item
      data-angle={angle.toFixed(3)}
      data-i={index}
      className={cn('absolute top-0 size-0 list-none', right ? 'right-0' : 'left-0')}
      style={{ opacity: 0, transformOrigin: '0 0' }}
    >
      {children}
    </li>
  )
}

/** One list of items. A list that mounts while the panel is open (an in-place swap) reveals itself. */
function ItemList({ open, dir, children }: { open: boolean; dir: 1 | -1; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null)
  const openAtMount = useRef(open)

  useLayoutEffect(() => {
    if (!openAtMount.current || !ref.current) return
    const controls = revealSwapped(Array.from(ref.current.querySelectorAll<HTMLElement>('[data-orbit-item]')), dir)
    return () => controls.forEach((c) => c.stop())
  }, [dir])

  return (
    <motion.ul
      ref={ref}
      // closing: stay put so the close animation can play on these items; swapping: fade out quickly
      exit="exit"
      variants={{
        exit: (stillOpen: boolean) =>
          stillOpen
            ? { opacity: 0, x: dir * -24, filter: 'blur(6px)', transition: { duration: 0.2 } }
            : { opacity: 0, transition: { delay: 0.9, duration: 0 } },
      }}
    >
      {children}
    </motion.ul>
  )
}
