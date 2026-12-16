import { animate, type AnimationPlaybackControls, type MotionValue } from 'motion/react'
import type { CloseFx, OpenFx } from '../../../config/menuFx'

/**
 * The orbit menu's open/close choreography.
 *
 * Every effect drives the same set of layers inside an OrbitPanel (the planet,
 * flash, shockwave, sonar rings, accretion disk, goo layer and the menu items),
 * so any opening animation can be paired with any closing one.
 *
 * Items are "pivots": zero-size boxes sitting exactly on the screen corner with
 * their label offset onto the orbit. Rotating or scaling a pivot therefore moves
 * its item around / towards the corner, which is how the spirals work.
 */

export type FxElements = {
  planet: HTMLElement
  flash: HTMLElement
  shock: HTMLElement
  ripples: HTMLElement[]
  hole: HTMLElement
  goo: SVGSVGElement
  gooMain: SVGCircleElement
  gooSource: SVGCircleElement
  drops: SVGCircleElement[]
  items: HTMLElement[]
}

export type FxContext = {
  els: FxElements
  R: number
  /** 1 for the top-right corner, -1 for the top-left */
  dir: 1 | -1
  /** goo layer geometry, in its own svg coordinates */
  corner: { x: number; y: number }
  source: { x: number; y: number }
  sweep: MotionValue<number>
  trail: MotionValue<number>
}

type Controls = AnimationPlaybackControls
type Run = (ctx: FxContext) => Controls[]

const outExpo = [0.16, 1, 0.3, 1] as const
const outQuint = [0.22, 1, 0.36, 1] as const

/** set values instantly, through motion so its value cache stays in sync */
const set = (el: Element | Element[], values: Record<string, unknown>) =>
  animate(el as HTMLElement, values as never, { duration: 0 })

const angleOf = (el: HTMLElement) => Number(el.dataset.angle ?? 0.5)
const indexOf = (el: HTMLElement) => Number(el.dataset.i ?? 0)

/** where droplets land: points spread across the visible quarter */
function dropTarget(ctx: FxContext, k: number, total: number) {
  const a = ((0.12 + (0.76 * k) / Math.max(1, total - 1)) * Math.PI) / 2
  const rr = ctx.R * (0.72 + ((k * 37) % 30) / 100)
  return { x: ctx.corner.x - ctx.dir * Math.cos(a) * rr, y: ctx.corner.y + Math.sin(a) * rr }
}

/** put every layer back to a neutral, hidden state before an opening */
export function prime(ctx: FxContext) {
  const { els } = ctx
  ctx.sweep.set(90)
  ctx.trail.set(0)
  set(els.planet, { opacity: 0, scale: 1, rotate: 0, filter: 'brightness(1)' })
  set([els.flash, els.shock, els.hole, ...els.ripples], { opacity: 0 })
  set(els.goo, { opacity: 0 })
  set(els.items, { opacity: 0, x: 0, y: 0, scale: 1, rotate: 0, filter: 'blur(0px) brightness(1)' })
}

/**
 * After an opening: drop the leftover filters. A `filter` on the planet (even
 * brightness(1)) would stop its frosted-glass backdrop blur from working.
 */
export function settleOpen(ctx: FxContext) {
  set(ctx.els.planet, { filter: 'none', opacity: 1 })
  set(ctx.els.items, { filter: 'none' })
  set(ctx.els.goo, { opacity: 0 })
  ctx.sweep.set(90)
  ctx.trail.set(0)
}

/** final state after any close */
export function settleClosed(ctx: FxContext) {
  const { els } = ctx
  set(els.planet, { opacity: 0 })
  set([els.flash, els.shock, els.hole, ...els.ripples], { opacity: 0 })
  set(els.goo, { opacity: 0 })
  set(els.items, { opacity: 0 })
  ctx.sweep.set(90)
  ctx.trail.set(0)
}

/* ───────────────────────────── openings ───────────────────────────── */

const SWEEP = 0.72

const openRadar: Run = (ctx) => {
  const { els, sweep, trail } = ctx
  sweep.set(0)
  set(els.planet, { opacity: 1, scale: 1, rotate: 0, filter: 'brightness(1)' })
  return [
    animate(sweep, 90, { duration: SWEEP, ease: 'linear' }),
    animate(trail, [1, 1, 0], { duration: SWEEP + 0.55, times: [0, SWEEP / (SWEEP + 0.55), 1] }),
    // each item lights up the moment the arm passes over it
    ...els.items.map((el) =>
      animate(
        el,
        { opacity: [0, 1], scale: [0.92, 1], filter: ['blur(3px) brightness(2.6)', 'blur(0px) brightness(1)'] },
        { duration: 0.45, delay: SWEEP * angleOf(el), ease: 'easeOut' },
      ),
    ),
  ]
}

const openSupernova: Run = (ctx) => {
  const { els, dir } = ctx
  set(els.planet, { opacity: 1, scale: 0, rotate: 0, filter: 'brightness(1.8)' })
  return [
    animate(els.flash, { opacity: [0, 1, 0], scale: [0.2, 1.3, 1.8] }, { duration: 0.5, times: [0, 0.25, 1] }),
    animate(els.shock, { opacity: [0.95, 0], scale: [0.04, 1.4] }, { duration: 0.8, ease: [0.2, 0.7, 0.3, 1] }),
    // under-damped spring: the planet swells past its size and settles back
    animate(els.planet, { scale: 1 }, { type: 'spring', stiffness: 190, damping: 13, delay: 0.06 }),
    animate(els.planet, { filter: 'brightness(1)' }, { duration: 0.7, delay: 0.1 }),
    // items launch from the corner and swing into orbit
    ...els.items.map((el) =>
      animate(
        el,
        { opacity: [0, 1, 1], scale: [0, 1.08, 1], rotate: [dir * 46, dir * -5, 0] },
        { duration: 0.8, delay: 0.16 + indexOf(el) * 0.05, ease: outQuint },
      ),
    ),
  ]
}

const openSonar: Run = (ctx) => {
  const { els } = ctx
  set(els.planet, { opacity: 0, scale: 0.02, rotate: 0, filter: 'brightness(1)' })
  return [
    ...els.ripples.map((el, k) =>
      animate(el, { opacity: [0.9, 0], scale: [0.02, 1.18] }, { duration: 1.05, delay: k * 0.14, ease: [0.2, 0.75, 0.3, 1] }),
    ),
    // the last ripple becomes the planet
    animate(
      els.planet,
      { opacity: 1, scale: 1 },
      { scale: { duration: 0.9, delay: 0.26, ease: outExpo }, opacity: { duration: 0.35, delay: 0.26 } },
    ),
    ...els.items.map((el) =>
      animate(
        el,
        { opacity: [0, 1], scale: [0.6, 1], filter: ['blur(8px)', 'blur(0px)'] },
        { duration: 0.6, delay: 0.44 + indexOf(el) * 0.05, ease: outQuint },
      ),
    ),
  ]
}

const openLiquid: Run = (ctx) => {
  const { els, R, corner, source } = ctx
  set(els.planet, { opacity: 0, scale: 1, rotate: 0, filter: 'brightness(1)' })
  set(els.goo, { opacity: 1 })
  set(els.gooMain, { cx: source.x, cy: source.y, r: 0 })
  set(els.gooSource, { cx: source.x, cy: source.y, r: 28 })
  const n = els.drops.length
  return [
    // the blob pours out of the menu button and settles over the corner, wobbling
    animate(els.gooMain, { cx: corner.x, cy: corner.y }, { duration: 0.6, ease: [0.33, 1, 0.68, 1] }),
    animate(els.gooMain, { r: R }, { type: 'spring', stiffness: 105, damping: 10, mass: 1 }),
    animate(els.gooSource, { r: 0 }, { duration: 0.45, delay: 0.45, ease: 'easeIn' }),
    ...els.drops.map((d, k) => {
      const t = dropTarget(ctx, k, n)
      return animate(
        d,
        { cx: [source.x, t.x], cy: [source.y, t.y], r: [0, 13 + (k % 3) * 6, 0] },
        { duration: 0.75, delay: 0.04 + k * 0.045, ease: [0.2, 0.8, 0.3, 1] },
      )
    }),
    // once the liquid has settled, swap it for the real (blurred, ringed) planet
    animate(els.planet, { opacity: 1 }, { duration: 0.35, delay: 0.72 }),
    animate(els.goo, { opacity: 0 }, { duration: 0.3, delay: 1 }),
    ...els.items.map((el) =>
      animate(
        el,
        { opacity: [0, 1], y: [-30, 5, 0], filter: ['blur(6px)', 'blur(0px)'] },
        { duration: 0.65, delay: 0.32 + indexOf(el) * 0.06, ease: outQuint },
      ),
    ),
  ]
}

/* ───────────────────────────── closings ───────────────────────────── */

const closeRadar: Run = (ctx) => {
  const { els, sweep, trail } = ctx
  const from = sweep.get()
  const dur = 0.5 * (from / 90) + 0.05
  return [
    animate(trail, [1, 1, 0], { duration: dur + 0.2, times: [0, 0.8, 1] }),
    animate(sweep, 0, { duration: dur, ease: 'linear' }),
    // the arm retreats towards the top edge, so items near the side vanish first
    ...els.items.map((el) =>
      animate(el, { opacity: 0, filter: 'blur(4px) brightness(2)' }, { duration: 0.18, delay: dur * (1 - angleOf(el)) * 0.9 }),
    ),
  ]
}

const closeSupernova: Run = (ctx) => {
  const { els, dir } = ctx
  const n = els.items.length
  return [
    ...els.items.map((el) =>
      animate(
        el,
        { opacity: 0, scale: 0, rotate: dir * 46 },
        { duration: 0.38, delay: (n - 1 - indexOf(el)) * 0.025, ease: [0.55, 0, 1, 0.45] },
      ),
    ),
    // a little anticipation, then everything implodes into the corner
    animate(
      els.planet,
      { scale: [null, 1.06, 0], filter: ['brightness(1)', 'brightness(1.3)', 'brightness(2.2)'] },
      { duration: 0.55, times: [0, 0.3, 1], ease: 'easeIn', delay: 0.08 },
    ),
    animate(els.shock, { opacity: [0, 0.8, 0], scale: [1.25, 0.5, 0] }, { duration: 0.5, delay: 0.1, ease: 'easeIn' }),
    animate(els.flash, { opacity: [0, 0.9, 0], scale: [1.1, 0.6, 0.1] }, { duration: 0.4, delay: 0.52 }),
  ]
}

const closeBlackHole: Run = (ctx) => {
  const { els, dir } = ctx
  const n = els.items.length
  return [
    // items spiral into the corner
    ...els.items.map((el) => {
      const delay = (n - 1 - indexOf(el)) * 0.03
      return animate(
        el,
        { rotate: dir * -135, scale: 0, opacity: [null, 1, 0], filter: 'blur(2px)' },
        {
          duration: 0.65,
          delay,
          ease: [0.55, 0, 0.9, 0.4],
          opacity: { duration: 0.65, delay, times: [0, 0.7, 1] },
        },
      )
    }),
    // the planet is dragged round, darkens and collapses
    animate(
      els.planet,
      { rotate: dir * -110, scale: 0, filter: 'brightness(0.25)' },
      { duration: 0.72, delay: 0.06, ease: [0.7, 0, 0.84, 0] },
    ),
    // an accretion disk flares up while it swallows everything, then winks out
    animate(
      els.hole,
      { opacity: [0, 1, 1, 0], scale: [0.2, 1, 0.75, 0], rotate: [0, dir * -260] },
      {
        duration: 0.9,
        delay: 0.12,
        times: [0, 0.35, 0.75, 1],
        rotate: { duration: 0.9, delay: 0.12, ease: 'linear' },
      },
    ),
    animate(els.flash, { opacity: [0, 0.7, 0], scale: [0.1, 0.4, 0.05] }, { duration: 0.32, delay: 0.92 }),
  ]
}

const closeLiquid: Run = (ctx) => {
  const { els, R, corner, source } = ctx
  const n = els.items.length
  set(els.goo, { opacity: 1 })
  set(els.gooMain, { cx: corner.x, cy: corner.y, r: R })
  set(els.gooSource, { cx: source.x, cy: source.y, r: 0 })
  return [
    animate(els.planet, { opacity: 0 }, { duration: 0.14 }),
    ...els.items.map((el) =>
      animate(
        el,
        { opacity: 0, y: -24, filter: 'blur(6px)' },
        { duration: 0.26, delay: (n - 1 - indexOf(el)) * 0.03 },
      ),
    ),
    // the circle drains back into the button it came from
    animate(els.gooMain, { cx: source.x, cy: source.y, r: 0 }, { duration: 0.62, delay: 0.05, ease: [0.6, 0, 0.8, 0.3] }),
    animate(els.gooSource, { r: [0, 30, 0] }, { duration: 0.75, times: [0, 0.75, 1], delay: 0.05 }),
    ...els.drops.map((d, k) => {
      const t = dropTarget(ctx, k, els.drops.length)
      return animate(
        d,
        { cx: [t.x, source.x], cy: [t.y, source.y], r: [0, 12, 0] },
        { duration: 0.5, delay: 0.05 + k * 0.035, ease: 'easeIn' },
      )
    }),
  ]
}

/* ─────────────────── reduced motion: a plain, quick fade ─────────────────── */

const openFade: Run = ({ els }) => {
  set(els.planet, { scale: 1, rotate: 0, filter: 'brightness(1)' })
  set(els.items, { scale: 1, rotate: 0, x: 0, y: 0, filter: 'blur(0px) brightness(1)' })
  return [animate(els.planet, { opacity: 1 }, { duration: 0.2 }), animate(els.items, { opacity: 1 }, { duration: 0.2 })]
}

const closeFade: Run = ({ els }) => [
  animate(els.planet, { opacity: 0 }, { duration: 0.18 }),
  animate(els.items, { opacity: 0 }, { duration: 0.18 }),
]

const OPENINGS: Record<OpenFx, Run> = {
  radar: openRadar,
  supernova: openSupernova,
  sonar: openSonar,
  liquid: openLiquid,
}

const CLOSINGS: Record<CloseFx, Run> = {
  radar: closeRadar,
  supernova: closeSupernova,
  blackhole: closeBlackHole,
  liquid: closeLiquid,
}

export function runOpen(fx: OpenFx, ctx: FxContext, reduced: boolean) {
  prime(ctx)
  return (reduced ? openFade : OPENINGS[fx])(ctx)
}

export function runClose(fx: CloseFx, ctx: FxContext, reduced: boolean) {
  return (reduced ? closeFade : CLOSINGS[fx])(ctx)
}

/** items that mount while the menu is already open (the in-place role swap) */
export function revealSwapped(items: HTMLElement[], dir: 1 | -1) {
  return items.map((el) =>
    animate(
      el,
      { opacity: [0, 1], x: [dir * 28, 0], y: 0, scale: 1, rotate: 0, filter: ['blur(6px)', 'blur(0px)'] },
      { duration: 0.42, delay: indexOf(el) * 0.05, ease: outQuint },
    ),
  )
}
