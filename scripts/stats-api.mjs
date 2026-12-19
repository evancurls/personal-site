/** Private API requests and public-field projections. No credentials go in snapshots. */
export async function requestJson(url, options = {}, label = 'Service', fetcher = fetch) {
  let response
  try { response = await fetcher(url, { ...options, signal: options.signal ?? AbortSignal.timeout(15000) }) }
  catch { throw new Error(`${label} request failed. Check connectivity and try again.`) }
  if (!response.ok) throw new Error(`${label} returned HTTP ${response.status}${response.status === 429 ? '; rate limited, try again later' : ''}.`)
  try { return await response.json() } catch { throw new Error(`${label} returned invalid JSON.`) }
}

function list(value, label) {
  if (!Array.isArray(value)) throw new Error(`${label} response was incomplete.`)
  return value
}
function number(value) { return Number.isFinite(value) && value >= 0 ? value : 0 }
function spotifyArtwork(images) {
  if (!Array.isArray(images)) return undefined
  const candidates = images.filter((image) => {
    try { const url = new URL(image.url); return url.protocol === 'https:' && url.hostname === 'i.scdn.co' && !url.port && !url.username && !url.password } catch { return false }
  }).sort((a, b) => number(a.width) - number(b.width))
  return (candidates.find((image) => number(image.width) >= 300) ?? candidates.at(-1))?.url
}
function spotifyItem(value) {
  if (!value?.id || !value.name) return null
  const imageUrl = spotifyArtwork(value.type === 'artist' ? value.images : value.album?.images)
  return { id: String(value.id), name: String(value.name), detail: Array.isArray(value.artists) ? value.artists.map((a) => a.name).filter(Boolean).join(', ') : '', url: `https://open.spotify.com/${value.type === 'artist' ? 'artist' : 'track'}/${encodeURIComponent(value.id)}`, ...(imageUrl ? { imageUrl } : {}) }
}

export async function fetchSpotifyStats({ clientId, clientSecret, refreshToken, expectedUserId, onRefreshToken }, fetcher = fetch) {
  const token = await requestJson('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }).toString(),
  }, 'Spotify authorization', fetcher)
  if (typeof token.access_token !== 'string') throw new Error('Spotify did not return an access token.')
  if (typeof token.refresh_token === 'string' && token.refresh_token !== refreshToken && onRefreshToken) {
    await onRefreshToken(token.refresh_token)
  }
  const get = (path) => requestJson(`https://api.spotify.com/v1/${path}`, { headers: { Authorization: `Bearer ${token.access_token}` } }, 'Spotify', fetcher)
  const me = await get('me')
  if (!me.id || (expectedUserId && me.id !== expectedUserId)) throw new Error('Spotify account does not match SPOTIFY_USER_ID. Connect the intended account.')
  const top = {}
  // Sequential requests avoid bursts against development-mode rate limits.
  for (const period of ['short_term', 'medium_term', 'long_term']) {
    const artists = await get(`me/top/artists?time_range=${period}&limit=10`)
    const tracks = await get(`me/top/tracks?time_range=${period}&limit=10`)
    top[period] = {
      artists: list(artists.items, 'Spotify artists').map(spotifyItem).filter(Boolean),
      tracks: list(tracks.items, 'Spotify tracks').map(spotifyItem).filter(Boolean),
    }
  }
  const recent = await get('me/player/recently-played?limit=10')
  return {
    data: { profile: { name: me.display_name || me.id, url: `https://open.spotify.com/user/${encodeURIComponent(me.id)}` }, top, recentTracks: list(recent.items, 'Spotify recent history').map((entry) => spotifyItem(entry.track)).filter(Boolean) },
    refreshToken: typeof token.refresh_token === 'string' ? token.refresh_token : refreshToken,
  }
}

function steamArtwork(value) {
  try {
    const url = new URL(value)
    const trusted = url.hostname.endsWith('.steamstatic.com') || ['media.steampowered.com', 'images.steamusercontent.com', 'steamcdn-a.akamaihd.net'].includes(url.hostname)
    if (!trusted || !['http:', 'https:'].includes(url.protocol) || url.port || url.username || url.password) return undefined
    url.protocol = 'https:'
    return url.href
  } catch { return undefined }
}

async function fetchAchievementShowcase(games, steamId, get) {
  const items = []
  let gamesAvailable = 0
  for (const game of games) {
    // Unsupported games and private achievements must not break library stats.
    try {
      const player = (await get('ISteamUserStats/GetPlayerAchievements/v1/', { appid: String(game.appid), l: 'english' })).playerstats
      if (player?.success !== true || !Array.isArray(player.achievements)) continue
      gamesAvailable++
      const unlocked = player.achievements.filter((entry) => entry?.achieved === 1 && typeof entry.apiname === 'string' && entry.apiname)
      if (!unlocked.length) continue
      const [schema, global] = await Promise.all([
        get('ISteamUserStats/GetSchemaForGame/v2/', { appid: String(game.appid), l: 'english' }).catch(() => null),
        get('ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/', { gameid: String(game.appid) }).catch(() => null),
      ])
      const schemaItems = schema?.game?.availableGameStats?.achievements
      const globalItems = global?.achievementpercentages?.achievements
      const definitions = new Map((Array.isArray(schemaItems) ? schemaItems : []).filter(Boolean).map((entry) => [entry.name, entry]))
      const percentages = new Map((Array.isArray(globalItems) ? globalItems : []).filter(Boolean).map((entry) => [entry.name, entry.percent]))
      for (const entry of unlocked) {
        const definition = definitions.get(entry.apiname)
        const rawPercent = percentages.get(entry.apiname)
        const percent = typeof rawPercent === 'number' || (typeof rawPercent === 'string' && rawPercent.trim()) ? Number(rawPercent) : NaN
        const iconUrl = steamArtwork(definition?.icon)
        const timestamp = typeof entry.unlocktime === 'number' && entry.unlocktime > 0 ? new Date(entry.unlocktime * 1000) : null
        items.push({
          id: `${game.appid}:${entry.apiname}`,
          name: definition?.displayName || entry.name || entry.apiname,
          description: definition?.description || entry.description || '',
          gameName: game.name || player.gameName || `Game ${game.appid}`,
          url: `https://steamcommunity.com/profiles/${steamId}/stats/${game.appid}/?tab=achievements`,
          ...(iconUrl ? { iconUrl } : {}),
          unlockedAt: timestamp && Number.isFinite(timestamp.getTime()) ? timestamp.toISOString() : null,
          globalPercent: Number.isFinite(percent) && percent >= 0 && percent <= 100 ? percent : null,
        })
      }
    } catch { /* No public achievement data for this game. */ }
  }
  items.sort((a, b) => (a.globalPercent ?? Infinity) - (b.globalPercent ?? Infinity) || (Date.parse(b.unlockedAt) || 0) - (Date.parse(a.unlockedAt) || 0) || a.id.localeCompare(b.id))
  return { items: items.slice(0, 6), gamesChecked: games.length, gamesAvailable }
}

export async function fetchSteamStats({ apiKey, steamId }, fetcher = fetch) {
  if (!/^\d{17}$/.test(steamId)) throw new Error('STEAM_ID must be a 17-digit SteamID64.')
  const get = (path, params = {}) => {
    const url = new URL(`https://api.steampowered.com/${path}`)
    url.search = new URLSearchParams({ key: apiKey, steamid: steamId, ...params }).toString()
    return requestJson(url.href, {}, 'Steam', fetcher)
  }
  const summary = await get('ISteamUser/GetPlayerSummaries/v2/', { steamids: steamId })
  const player = summary.response?.players?.find((entry) => entry.steamid === steamId)
  if (!player) throw new Error('Steam account was not found.')
  const library = (await get('IPlayerService/GetOwnedGames/v1/', { include_appinfo: '1', include_played_free_games: '1' })).response
  const recent = (await get('IPlayerService/GetRecentlyPlayedGames/v1/')).response
  if (!library || !recent) throw new Error('Steam returned an incomplete response.')
  let level = null
  try { level = (await get('IPlayerService/GetSteamLevel/v1/')).response?.player_level ?? null } catch { /* Some profiles do not expose a level. */ }
  const libraryVisible = typeof library.game_count === 'number'
  const recentVisible = typeof recent.total_count === 'number'
  if (libraryVisible && library.game_count > 0) list(library.games, 'Steam library')
  if (recentVisible && recent.total_count > 0) list(recent.games, 'Steam recent activity')
  const games = library.games ?? []
  const recentGames = recent.games ?? []
  const mostPlayed = libraryVisible ? games.filter((game) => number(game.playtime_forever) > 0).sort((a, b) => number(b.playtime_forever) - number(a.playtime_forever)).slice(0, 10) : []
  const recentlyPlayed = recentVisible ? recentGames.sort((a, b) => number(b.playtime_2weeks) - number(a.playtime_2weeks)).slice(0, 10) : []
  const candidates = [...new Map([...recentlyPlayed.slice(0, 3), ...mostPlayed].filter((game) => /^\d+$/.test(String(game.appid))).map((game) => [String(game.appid), game])).values()].slice(0, 8)
  const achievementShowcase = await fetchAchievementShowcase(candidates, steamId, get)
  const project = (game, minutes) => {
    const iconUrl = /^\d+$/.test(String(game.appid)) && typeof game.img_icon_url === 'string' && /^[a-f\d]{40}$/i.test(game.img_icon_url) ? `https://media.steampowered.com/steamcommunity/public/images/apps/${game.appid}/${game.img_icon_url}.jpg` : undefined
    return { id: String(game.appid), name: game.name || `Game ${game.appid}`, detail: '', url: `https://store.steampowered.com/app/${encodeURIComponent(game.appid)}/`, minutes: number(minutes), ...(iconUrl ? { iconUrl } : {}) }
  }
  return {
    profile: { name: player.personaname || 'Steam', url: `https://steamcommunity.com/profiles/${steamId}/` },
    level: typeof level === 'number' && level >= 0 ? level : null,
    libraryVisible,
    gamesOwned: libraryVisible ? library.game_count : null,
    gamesPlayed: libraryVisible ? games.filter((game) => number(game.playtime_forever) > 0).length : null,
    totalMinutes: libraryVisible ? games.reduce((sum, game) => sum + number(game.playtime_forever), 0) : null,
    recentMinutes: recentVisible ? recentGames.reduce((sum, game) => sum + number(game.playtime_2weeks), 0) : null,
    mostPlayed: mostPlayed.map((game) => project(game, game.playtime_forever)),
    recentGames: recentlyPlayed.map((game) => project(game, game.playtime_2weeks)),
    achievementShowcase,
  }
}
