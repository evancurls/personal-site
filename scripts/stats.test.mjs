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
