export const activityProfiles = {
  spotify: 'https://open.spotify.com/user/3o1van1xmw0mivf27zyvvotnz',
  steam: 'https://steamcommunity.com/profiles/76561198190027659/',
}

export const listeningPeriods = [
  { key: 'short_term', label: '4 weeks' },
  { key: 'medium_term', label: '6 months' },
  { key: 'long_term', label: 'Past year' },
] as const
export type ListeningPeriod = typeof listeningPeriods[number]['key']
export interface ActivityItem { id: string; name: string; detail: string; url: string }
export interface ActivityProfile { name: string; url: string }
export interface SpotifyStats {
  profile: ActivityProfile
  top: Record<ListeningPeriod, { artists: ActivityItem[]; tracks: ActivityItem[] }>
  recentTracks: ActivityItem[]
}
export interface SteamGame extends ActivityItem { minutes: number }
export interface SteamStats {
  profile: ActivityProfile
  level: number | null
  libraryVisible: boolean
  gamesOwned: number | null
  gamesPlayed: number | null
  totalMinutes: number | null
  recentMinutes: number | null
  mostPlayed: SteamGame[]
  recentGames: SteamGame[]
}
export interface StatsSnapshot<T> { updatedAt: string | null; data: T | null }

function record(value: unknown): value is Record<string, unknown> { return !!value && typeof value === 'object' && !Array.isArray(value) }
function profile(value: unknown): value is ActivityProfile { return record(value) && typeof value.name === 'string' && typeof value.url === 'string' }
function item(value: unknown): value is ActivityItem { return profile(value) && 'id' in value && typeof value.id === 'string' && 'detail' in value && typeof value.detail === 'string' }
function items(value: unknown): value is ActivityItem[] { return Array.isArray(value) && value.every(item) }
function nullableNumber(value: unknown) { return value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0) }
function game(value: unknown): value is SteamGame { return item(value) && 'minutes' in value && typeof value.minutes === 'number' && Number.isFinite(value.minutes) && value.minutes >= 0 }
function snapshot(value: unknown): value is StatsSnapshot<unknown> {
  return record(value) && 'data' in value && (value.updatedAt === null || (typeof value.updatedAt === 'string' && Number.isFinite(Date.parse(value.updatedAt))))
}
export function parseSpotifyStats(value: unknown): StatsSnapshot<SpotifyStats> {
  if (snapshot(value)) {
    const data = value.data
    if (data === null) return { updatedAt: value.updatedAt, data: null }
    if (record(data) && profile(data.profile) && record(data.top) && items(data.recentTracks)) {
      const top = data.top
      if (listeningPeriods.every(({ key }) => record(top[key]) && items(top[key].artists) && items(top[key].tracks))) return value as StatsSnapshot<SpotifyStats>
    }
  }
  throw new Error('Invalid Spotify snapshot')
}
export function parseSteamStats(value: unknown): StatsSnapshot<SteamStats> {
  if (snapshot(value)) {
    const data = value.data
    if (data === null) return { updatedAt: value.updatedAt, data: null }
    if (record(data) && profile(data.profile) && typeof data.libraryVisible === 'boolean' &&
      ['level', 'gamesOwned', 'gamesPlayed', 'totalMinutes', 'recentMinutes'].every((key) => nullableNumber(data[key])) &&
      Array.isArray(data.mostPlayed) && data.mostPlayed.every(game) && Array.isArray(data.recentGames) && data.recentGames.every(game)) return value as StatsSnapshot<SteamStats>
  }
  throw new Error('Invalid Steam snapshot')
}

/** Only service-owned HTTPS destinations become clickable. */
export function serviceLink(value: string, service: 'spotify' | 'steam'): string | undefined {
  try {
    const url = new URL(value)
    const hosts = service === 'spotify' ? ['open.spotify.com'] : ['steamcommunity.com', 'store.steampowered.com']
    return url.protocol === 'https:' && !url.username && !url.password && hosts.includes(url.hostname) ? url.href : undefined
  } catch { return undefined }
}
export function hours(minutes: number | null): string {
  return minutes === null ? '—' : `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(minutes / 60)} h`
}
