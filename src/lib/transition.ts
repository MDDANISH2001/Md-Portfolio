import { motionValue } from 'motion/react'
import { create } from 'zustand'

/**
 * 0 → 1 warp intensity, read every frame by the starfield. Route changes drive it,
 * so the stars stretch into hyperspace streaks while the pages swap.
 */
export const warp = motionValue(0)

export type Rect = { top: number; left: number; width: number; height: number }

/** How the next page should arrive. */
export type Intent = { kind: 'warp' } | { kind: 'zoom'; rect: Rect }

interface TransitionState {
  intent: Intent
  /** set right before navigating; reset once the new page has mounted */
  setIntent: (intent: Intent) => void
}

export const useTransitionStore = create<TransitionState>((set) => ({
  intent: { kind: 'warp' },
  setIntent: (intent) => set({ intent }),
}))

export function rectOf(el: Element): Rect {
  const r = el.getBoundingClientRect()
  return { top: r.top, left: r.left, width: r.width, height: r.height }
}
