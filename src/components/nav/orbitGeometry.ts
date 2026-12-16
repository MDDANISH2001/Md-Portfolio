import { clamp } from '../../lib/utils'

/** Main orbit radius, derived from the viewport so the menu scales on every screen. */
export function mainRadius(vw: number, vh: number) {
  return clamp(Math.min(vw * 1.06, vh * 0.9), 330, 600)
}

/** Radius of the secondary (role) orbit in the opposite corner, or 0 when it won't fit. */
export function sideRadius(vw: number, R: number) {
  const r = Math.min(R * 0.85, vw - R - 40)
  return r >= 330 ? r : 0
}

/**
 * Points on an arc of radius `r` centred on a screen corner.
 * Rows are evenly spaced vertically (not by angle) so labels never collide
 * where the arc flattens out.
 */
export function arcPoints(count: number, r: number, from = 0.22, to = 0.92) {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const y = r * (from + (to - from) * t)
    const x = Math.sqrt(r * r - y * y)
    return { x, y }
  })
}

/** Points at fixed angles (deg, 0 = horizontal, 90 = straight down) on an arc. */
export function anglePoints(count: number, r: number, fromDeg: number, toDeg: number) {
  return Array.from({ length: count }, (_, i) => {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const a = ((fromDeg + (toDeg - fromDeg) * t) * Math.PI) / 180
    return { x: Math.cos(a) * r, y: Math.sin(a) * r }
  })
}
