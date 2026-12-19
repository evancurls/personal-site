// Continuous keyframes indexed by solar elevation (degrees above the horizon).
// All scene elements use the same interpolation, including haze and train windows.
export const lighting = [
  { altitude: -18, sky: '#091320', horizon: '#26394d', fog: '#152738', sun: '#a9c5e6', sunIntensity: .8, ambient: .38, exposure: .65, density: .0024, grain: .065, night: 1 },
  { altitude: -8, sky: '#17253b', horizon: '#465264', fog: '#304254', sun: '#a9c5e6', sunIntensity: .65, ambient: .5, exposure: .72, density: .0022, grain: .06, night: .75 },
  { altitude: -1, sky: '#596477', horizon: '#d9b29b', fog: '#8d929f', sun: '#ffbe87', sunIntensity: 1.25, ambient: .95, exposure: .82, density: .0019, grain: .055, night: .12 },
  { altitude: 6, sky: '#708497', horizon: '#e3baa4', fog: '#a2a8ad', sun: '#ffd3a4', sunIntensity: 2.7, ambient: 1.35, exposure: .9, density: .0018, grain: .05, night: 0 },
  { altitude: 25, sky: '#7f9caf', horizon: '#c8cdd0', fog: '#a6b4ba', sun: '#ffecd0', sunIntensity: 3.1, ambient: 1.65, exposure: .95, density: .0015, grain: .045, night: 0 },
  { altitude: 70, sky: '#7196b0', horizon: '#c8cdd0', fog: '#a6b4ba', sun: '#fff0dc', sunIntensity: 3.2, ambient: 1.65, exposure: .95, density: .0015, grain: .045, night: 0 },
]

export function lightFrames(altitude: number) {
  const index = lighting.findIndex((frame) => frame.altitude >= altitude)
  const upper = lighting[index === -1 ? lighting.length - 1 : index]
  const lower = lighting[Math.max(0, (index === -1 ? lighting.length - 1 : index) - 1)]
  const progress = Math.max(0, Math.min(1, (altitude - lower.altitude) / (upper.altitude - lower.altitude || 1)))
  return { lower, upper, mix: progress * progress * (3 - 2 * progress) }
}
