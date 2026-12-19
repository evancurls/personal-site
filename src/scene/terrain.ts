export const BRIDGE_RADIUS = 105
export const BRIDGE_DECK = 54
export const SPAN = 26
export const SPANS = 6
export const BRIDGE_LENGTH = SPAN * SPANS
// Set portals just inside the abutments so both openings face the valley.
export const TUNNEL_MOUTH = BRIDGE_LENGTH / 2 - 8
export const TUNNEL_END = 145
export const TUNNEL_HIDE = 126
export const TUNNEL_RADIUS = 3.2
export const TUNNEL_FLOOR = BRIDGE_DECK + .45
export const TUNNEL_SPRING = TUNNEL_FLOOR + 3.2
export const TRAIN_SPACING = 13
export const TRAIN_HALF_LENGTH = 6.5

export function random(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453123
  return value - Math.floor(value)
}
function smooth(value: number) { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t) }
export function noise(x: number, z: number): number {
  const ix = Math.floor(x), iz = Math.floor(z), u = smooth(x - ix), v = smooth(z - iz)
  const a = random(ix + iz * 157), b = random(ix + 1 + iz * 157)
  const c = random(ix + (iz + 1) * 157), d = random(ix + 1 + (iz + 1) * 157)
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v
}
export function fractal(x: number, z: number) {
  return noise(x, z) * .52 + noise(x * 2.03, z * 2.03) * .27 + noise(x * 4.11, z * 4.11) * .14 + noise(x * 8.17, z * 8.17) * .07
}
export function terrainHeight(x: number, z: number): number {
  const valley = Math.abs(x - Math.sin(z * .011) * 10)
  const walls = smooth((valley - 38) / 36) * 78
  const back = smooth((-z - 110) / 270)
  const ridge = 60 + 130 * fractal(x * .012 + 8, z * .009 - 7)
  const rough = (fractal(x * .032, z * .032) - .5) * (4 + walls * .12 + back * 25)
  const base = -14 + walls + back * ridge + rough + Math.sin(z * .023) * 5
  const { distance, lateral } = trackCoordinates(x, z)
  const station = Math.abs(distance)
  const cover = smooth((station - TUNNEL_MOUTH + 1.5) / 3) * (1 - smooth((station - TUNNEL_END) / 25)) * (1 - smooth((Math.abs(lateral) - 4) / 12))
  const covered = Math.max(base, base + (BRIDGE_DECK + 11 - base) * cover)
  // Excavate a short, widening approach below rail level. Leaving the original
  // hillside here would bury the wheels before the train reached the portal.
  const approach = smooth((station - TUNNEL_MOUTH + 12) / 4) * (1 - smooth((station - TUNNEL_MOUTH) / 3)) * (1 - smooth((Math.abs(lateral) - 4) / 7))
  return covered - Math.max(0, covered - TUNNEL_FLOOR + .35) * approach
}
/** Arc length is the sole source for bridge, rails, sleepers, and train placement. */
export function trackPoint(distance: number) {
  const angle = distance / BRIDGE_RADIUS
  return { x: BRIDGE_RADIUS * Math.sin(angle), y: BRIDGE_DECK, z: BRIDGE_RADIUS * (Math.cos(angle) - 1), angle }
}

export function trackCoordinates(x: number, z: number) {
  return { distance: Math.atan2(x, z + BRIDGE_RADIUS) * BRIDGE_RADIUS, lateral: Math.hypot(x, z + BRIDGE_RADIUS) - BRIDGE_RADIUS }
}

export function isTunnelCavity(x: number, y: number, z: number) {
  const { distance, lateral } = trackCoordinates(x, z), station = Math.abs(distance)
  if (station < TUNNEL_MOUTH - 1 || station > TUNNEL_END || Math.abs(lateral) >= TUNNEL_RADIUS + .15 || y < TUNNEL_FLOOR - .3) return false
  const roof = TUNNEL_SPRING + Math.sqrt(Math.max(0, TUNNEL_RADIUS ** 2 - lateral ** 2))
  return y < roof + .25
}

export function trainDistances(seconds: number) {
  const front = ((seconds * 5.2 + 124) % 420) - 210
  return Array.from({ length: 5 }, (_, car) => front - car * TRAIN_SPACING)
}
