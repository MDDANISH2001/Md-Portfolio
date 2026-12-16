/**
 * Which animation the orbit menu uses, chosen in `.env`:
 *
 *   VITE_MENU_ANIMATION=radar | supernova | sonar | liquid
 *   VITE_MENU_CLOSE_ANIMATION=radar | supernova | blackhole | liquid   (optional)
 *
 * When the close animation is not set, each opening animation uses its own
 * matching close (sonar closes as a black hole). Unknown values fall back to
 * the defaults and log a warning in development.
 */

export const OPEN_FX = ['radar', 'supernova', 'sonar', 'liquid'] as const
export const CLOSE_FX = ['radar', 'supernova', 'blackhole', 'liquid'] as const

export type OpenFx = (typeof OPEN_FX)[number]
export type CloseFx = (typeof CLOSE_FX)[number]

/** Each opening animation's own close. */
export const PAIRED_CLOSE: Record<OpenFx, CloseFx> = {
  radar: 'radar',
  supernova: 'supernova',
  sonar: 'blackhole',
  liquid: 'liquid',
}

export const FX_LABELS: Record<OpenFx | CloseFx, string> = {
  radar: 'Radar sweep',
  supernova: 'Supernova',
  sonar: 'Sonar ripple',
  blackhole: 'Black hole',
  liquid: 'Liquid',
}

const DEFAULT_OPEN: OpenFx = 'radar'

function pick<T extends string>(raw: string | undefined, allowed: readonly T[], name: string): T | undefined {
  const value = raw?.trim().toLowerCase()
  if (!value) return undefined
  // "sonar" and "blackhole" describe the same pair, so accept either for closing
  const normalised = name === 'VITE_MENU_CLOSE_ANIMATION' && value === 'sonar' ? 'blackhole' : value
  if ((allowed as readonly string[]).includes(normalised)) return normalised as T
  if (import.meta.env.DEV) {
    console.warn(`[menu] ${name}="${raw}" is not one of: ${allowed.join(', ')}. Using the default.`)
  }
  return undefined
}

const open = pick(import.meta.env.VITE_MENU_ANIMATION, OPEN_FX, 'VITE_MENU_ANIMATION') ?? DEFAULT_OPEN
const close = pick(import.meta.env.VITE_MENU_CLOSE_ANIMATION, CLOSE_FX, 'VITE_MENU_CLOSE_ANIMATION') ?? PAIRED_CLOSE[open]

export const menuFxFromEnv: { open: OpenFx; close: CloseFx } = { open, close }
