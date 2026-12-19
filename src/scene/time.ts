import { getPosition, getTimes } from 'suncalc'

export const GENEVA_ZONE = 'Europe/Zurich'
const LATITUDE = 46.2044
const LONGITUDE = 6.1432
export const MINUTE = 60_000
export const LAPSE_DURATION = 90_000

const partsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: GENEVA_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
})
const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: GENEVA_ZONE, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
})
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: GENEVA_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const zoneFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: GENEVA_ZONE, timeZoneName: 'short' })
const dateFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: GENEVA_ZONE, day: 'numeric', month: 'long', year: 'numeric' })

function localParts(timestamp: number) {
  const parts = Object.fromEntries(partsFormatter.formatToParts(timestamp).map(({ type, value }) => [type, value]))
  return { year: +parts.year, month: +parts.month, day: +parts.day, hour: +parts.hour, minute: +parts.minute, second: +parts.second }
}

// Midnight and the six-hour tick marks are unambiguous on Swiss DST transition days.
function wallTime(year: number, month: number, day: number, hour = 0) {
  const wall = Date.UTC(year, month - 1, day, hour)
  let instant = wall
  for (let i = 0; i < 3; i++) {
    const p = localParts(instant)
    const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - instant
    instant = wall - offset
  }
  return instant
}

export function genevaDay(timestamp: number) {
  const { year, month, day } = localParts(timestamp)
  const next = new Date(Date.UTC(year, month - 1, day + 1))
  return {
    start: wallTime(year, month, day),
    end: wallTime(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate()),
  }
}

export function formatGenevaTime(timestamp: number, seconds = false) {
  return (seconds ? clockFormatter : timeFormatter).format(timestamp)
}
export function formatGenevaDate(timestamp: number) { return dateFormatter.format(timestamp) }
export function genevaZoneName(timestamp: number) {
  return zoneFormatter.formatToParts(timestamp).find(({ type }) => type === 'timeZoneName')?.value ?? GENEVA_ZONE
}
export function solarPosition(timestamp: number) { return getPosition(new Date(timestamp), LATITUDE, LONGITUDE) }

export function dayTimeline(start: number, end: number) {
  const middle = (start + end) / 2
  const p = localParts(middle)
  const solar = getTimes(new Date(middle), LATITUDE, LONGITUDE)
  const fraction = (timestamp: number) => (timestamp - start) / (end - start)
  const ticks = [0, 6, 12, 18, 24].map((hour) => ({
    label: hour === 24 ? '24' : String(hour).padStart(2, '0'),
    fraction: hour === 24 ? 1 : fraction(wallTime(p.year, p.month, p.day, hour)),
  }))
  const points = Array.from({ length: 97 }, (_, i) => {
    const altitude = solarPosition(start + (end - start) * i / 96).altitude
    return `${i ? 'L' : 'M'}${(i / 96 * 600).toFixed(2)},${(52 - Math.max(0, altitude) / 70 * 44).toFixed(2)}`
  }).join(' ')
  return { sunrise: solar.sunrise?.getTime() ?? null, sunset: solar.sunset?.getTime() ?? null, ticks, path: points, fraction }
}
