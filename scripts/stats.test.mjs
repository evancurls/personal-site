import test from 'node:test'
import assert from 'node:assert/strict'
import { fetchSpotifyStats, fetchSteamStats, requestJson } from './stats-api.mjs'

const steamId = '76561198190027659'
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const track = { id: 'track-one', type: 'track', name: 'A song', artists: [{ name: 'An artist' }], album: { images: [{ width: 640, url: 'https://i.scdn.co/image/cover-large' }, { width: 64, url: 'https://i.scdn.co/image/cover-small' }, { width: 300, url: 'https://i.scdn.co/image/cover' }], privateMetadata: 'discard' }, privateMetadata: 'discard' }

test('Spotify requests all three windows and projects only public fields', async () => {
  const requests = []
  const fetcher = async (url, options) => {
    requests.push({ url, options })
    if (url.includes('/api/token')) return json({ access_token: 'private-access', refresh_token: 'rotated-refresh' })
    assert.equal(options.headers.Authorization, 'Bearer private-access')
    const path = new URL(url).pathname
    if (path === '/v1/me') return json({ id: 'owner', display_name: 'A listener', email: 'private@example.com', country: 'private' })
    if (path.endsWith('/artists')) return json({ items: [{ id: 'artist-one', name: 'An artist', type: 'artist', images: [{ width: 640, url: 'https://i.scdn.co/image/artist-large' }, { width: 320, url: 'https://i.scdn.co/image/artist' }] }] })
    if (path.endsWith('/tracks')) return json({ items: [track] })
    return json({ items: [{ track, played_at: 'not published' }, { track: null }] })
  }
  const result = await fetchSpotifyStats({ clientId: 'client', clientSecret: 'private-secret', refreshToken: 'private-refresh', expectedUserId: 'owner' }, fetcher)
  assert.equal(requests.length, 9)
  assert.equal(requests[0].options.method, 'POST')
  assert.equal(new URLSearchParams(requests[0].options.body).get('grant_type'), 'refresh_token')
  assert.deepEqual(Object.keys(result.data.top), ['short_term', 'medium_term', 'long_term'])
  assert.equal(result.data.top.medium_term.tracks[0].detail, 'An artist')
  assert.equal(result.data.top.short_term.artists[0].imageUrl, 'https://i.scdn.co/image/artist')
  assert.equal(result.data.top.medium_term.tracks[0].imageUrl, 'https://i.scdn.co/image/cover')
  assert.equal(result.data.recentTracks[0].imageUrl, 'https://i.scdn.co/image/cover')
  assert.equal(result.data.recentTracks.length, 1)
  assert.equal(result.refreshToken, 'rotated-refresh')
  const published = JSON.stringify(result.data)
  for (const forbidden of ['private-access', 'rotated-refresh', 'private@example.com', 'private-secret', 'privateMetadata', 'played_at']) assert(!published.includes(forbidden))
})

test('Spotify tolerates missing artwork and discards untrusted image URLs', async () => {
  const fetcher = async (url) => {
    if (url.includes('/api/token')) return json({ access_token: 'access' })
    if (url.endsWith('/me')) return json({ id: 'owner' })
    const images = [null, { url: 'http://i.scdn.co/image/insecure' }, { url: 'https://i.scdn.co.evil.example/image/unsafe' }, { url: 'https://secret@i.scdn.co/image/unsafe' }, { url: 'https://i.scdn.co:8443/image/unsafe' }]
    return json({ items: url.includes('/artists') ? [{ id: 'missing', name: 'No image', type: 'artist' }, { id: 'untrusted', name: 'Untrusted image', type: 'artist', images }] : url.includes('/tracks') ? [{ ...track, album: { images: [{ width: 64, url: 'https://i.scdn.co/image/only-small' }] } }] : [] })
  }
  const result = await fetchSpotifyStats({}, fetcher)
  assert(result.data.top.short_term.artists.every((artist) => !('imageUrl' in artist)))
  assert.equal(result.data.top.short_term.tracks[0].imageUrl, 'https://i.scdn.co/image/only-small')
})

test('Spotify refuses to publish another account and incomplete rankings', async () => {
  await assert.rejects(fetchSpotifyStats({ expectedUserId: 'owner' }, async (url) => json(url.includes('/api/token') ? { access_token: 'token' } : { id: 'other-user' })), /account does not match/)
  await assert.rejects(fetchSpotifyStats({}, async (url) => json(url.includes('/api/token') ? { access_token: 'token' } : url.endsWith('/me') ? { id: 'owner' } : {})), /incomplete/)
})

test('A rotated Spotify token is saved even if a later data request fails', async () => {
  let saved
  await assert.rejects(fetchSpotifyStats({ refreshToken: 'old', onRefreshToken: (token) => { saved = token } }, async (url) => url.includes('/api/token') ? json({ access_token: 'access', refresh_token: 'new' }) : json({}, 403)), /HTTP 403/)
  assert.equal(saved, 'new')
})

function steamFetcher({ library, recent, level = 15 }) {
  return async (url) => {
    assert.equal(new URL(url).hostname, 'api.steampowered.com')
    if (url.includes('GetPlayerSummaries')) return json({ response: { players: [{ steamid: steamId, personaname: 'A gamer', realname: 'private', loccityid: 123 }] } })
    if (url.includes('GetOwnedGames')) return json({ response: library })
    if (url.includes('GetRecentlyPlayedGames')) return json({ response: recent })
    return json({ response: { player_level: level } })
  }
}

test('Steam computes hours from the complete library and sorts both lists', async () => {
  const result = await fetchSteamStats({ apiKey: 'private-key', steamId }, steamFetcher({
    library: { game_count: 3, games: [{ appid: 1, name: 'First', playtime_forever: 60 }, { appid: 2, name: 'Most played', playtime_forever: 600 }, { appid: 3, name: 'Unplayed', playtime_forever: 0 }] },
    recent: { total_count: 2, games: [{ appid: 1, name: 'First', playtime_2weeks: 10 }, { appid: 2, name: 'Most recent', playtime_2weeks: 120 }] },
  }))
  assert.equal(result.gamesOwned, 3)
  assert.equal(result.gamesPlayed, 2)
  assert.equal(result.totalMinutes, 660)
  assert.equal(result.recentMinutes, 130)
  assert.equal(result.mostPlayed[0].name, 'Most played')
  assert.equal(result.recentGames[0].minutes, 120)
  assert.equal(result.mostPlayed.length, 2)
  for (const forbidden of ['private-key', 'realname', 'loccityid']) assert(!JSON.stringify(result).includes(forbidden))
})

test('Steam showcases only earned achievements, prioritizes rarity, and bounds per-game requests', async () => {
  const games = Array.from({ length: 12 }, (_, i) => ({ appid: i + 1, name: `Game ${i + 1}`, playtime_forever: (12 - i) * 60, img_icon_url: 'a'.repeat(40) }))
  const base = steamFetcher({ library: { game_count: games.length, games }, recent: { total_count: 3, games: [games[11], games[10], games[1]].map((game, i) => ({ ...game, playtime_2weeks: 30 - i })) } })
  const checked = []
  const names = ['A', 'B', 'C', 'D', 'E', 'F', 'LOCKED']
  const fetcher = async (url) => {
    const parsed = new URL(url), app = parsed.searchParams.get('appid') || parsed.searchParams.get('gameid')
    if (url.includes('GetPlayerAchievements')) {
      checked.push(app)
      return json({ playerstats: ['1', '2'].includes(app) ? { success: true, achievements: app === '1' ? names.map((apiname, i) => ({ apiname, achieved: apiname === 'LOCKED' ? 0 : 1, unlocktime: 1700000000 + i })) : [{ apiname: 'BOSS', achieved: 1, unlocktime: 1700000000 }] } : { success: false } })
    }
    if (url.includes('GetSchemaForGame')) return json({ game: { availableGameStats: { achievements: (app === '1' ? names : ['BOSS']).map((name) => ({ name, displayName: `Achievement ${name}`, description: 'Earned by playing.', icon: name === 'B' ? 'https://evil.example/icon.jpg' : 'http://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/1/icon.jpg', privateMetadata: 'discard' })) } } })
    if (url.includes('GetGlobalAchievementPercentagesForApp')) return json({ achievementpercentages: { achievements: app === '1' ? names.map((name, i) => ({ name, percent: i === 0 ? '0' : i === 6 ? .001 : i * 10 })) : [{ name: 'BOSS', percent: .1 }] } })
    return base(url)
  }
  const result = await fetchSteamStats({ apiKey: 'private-key', steamId }, fetcher)
  assert.equal(checked.length, 8)
  assert.equal(new Set(checked).size, 8, 'overlapping recent/most-played games are checked once')
  assert.deepEqual(checked.slice(0, 3), ['12', '11', '2'], 'recent games receive priority')
  assert.equal(result.achievementShowcase.gamesAvailable, 2)
  assert.equal(result.achievementShowcase.items.length, 6)
  assert.equal(result.achievementShowcase.items[0].name, 'Achievement A')
  assert.equal(result.achievementShowcase.items[0].globalPercent, 0)
  assert.equal(result.achievementShowcase.items[1].name, 'Achievement BOSS')
  assert(!result.achievementShowcase.items.some((item) => item.name.includes('LOCKED')))
  assert(result.achievementShowcase.items[0].iconUrl.startsWith('https://steamcdn-a.akamaihd.net/'))
  assert(!('iconUrl' in result.achievementShowcase.items.find((item) => item.name === 'Achievement B')))
  assert.equal(result.mostPlayed[0].iconUrl, `https://media.steampowered.com/steamcommunity/public/images/apps/1/${'a'.repeat(40)}.jpg`)
  for (const forbidden of ['private-key', 'privateMetadata', 'realname', 'loccityid']) assert(!JSON.stringify(result).includes(forbidden))
})

test('Private achievements and missing metadata do not break game stats or fabricate rarity', async () => {
  const base = steamFetcher({ library: { game_count: 2, games: [{ appid: 1, name: 'Available game', playtime_forever: 120 }, { appid: 2, name: 'Private game', playtime_forever: 60 }] }, recent: { total_count: 0 } })
  const result = await fetchSteamStats({ steamId }, async (url) => {
    if (url.includes('GetPlayerAchievements')) return url.includes('appid=1') ? json({ playerstats: { success: true, achievements: [{ apiname: 'earned', name: 'An unlock', achieved: 1, unlocktime: 0 }] } }) : json({}, 403)
    if (url.includes('GetSchemaForGame')) return json({ game: { availableGameStats: { achievements: {} } } })
    if (url.includes('GetGlobalAchievementPercentagesForApp')) return json({}, 503)
    return base(url)
  })
  assert.equal(result.totalMinutes, 180)
  assert.equal(result.achievementShowcase.gamesChecked, 2)
  assert.equal(result.achievementShowcase.gamesAvailable, 1)
  assert.equal(result.achievementShowcase.items[0].name, 'An unlock')
  assert.equal(result.achievementShowcase.items[0].globalPercent, null)
  assert.equal(result.achievementShowcase.items[0].unlockedAt, null)
})

test('Private Steam game details remain unknown, while an empty public library is zero', async () => {
  const privateStats = await fetchSteamStats({ steamId }, steamFetcher({ library: {}, recent: {} }))
  assert.equal(privateStats.libraryVisible, false)
  assert.equal(privateStats.totalMinutes, null)
  assert.equal(privateStats.recentMinutes, null)
  assert.equal(privateStats.gamesOwned, null)
  const empty = await fetchSteamStats({ steamId }, steamFetcher({ library: { game_count: 0 }, recent: { total_count: 0 } }))
  assert.equal(empty.libraryVisible, true)
  assert.equal(empty.gamesOwned, 0)
  assert.equal(empty.totalMinutes, 0)
  assert.equal(empty.recentMinutes, 0)
})

test('Malformed Steam responses and invalid IDs fail instead of publishing fake zeros', async () => {
  await assert.rejects(fetchSteamStats({ steamId: 'invalid' }, async () => { throw new Error('must not fetch') }), /17-digit/)
  await assert.rejects(fetchSteamStats({ steamId }, steamFetcher({ library: { game_count: 5 }, recent: {} })), /incomplete/)
})

test('HTTP, invalid JSON, and network errors never echo credentials or response bodies', async () => {
  await assert.rejects(requestJson('https://example.com?key=secret', {}, 'Steam', async () => json({ secret: 'private' }, 429)), /Steam returned HTTP 429/)
  await assert.rejects(requestJson('https://example.com?key=secret', {}, 'Steam', async () => { throw new Error('secret URL') }), { message: 'Steam request failed. Check connectivity and try again.' })
  await assert.rejects(requestJson('https://example.com', {}, 'Spotify', async () => new Response('broken')), /invalid JSON/)
})
