import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fetchSpotifyStats, fetchSteamStats } from './stats-api.mjs'
import { loadStatsEnv, root, saveRefreshToken, storedRefreshToken } from './stats-env.mjs'

loadStatsEnv()
const selected = process.argv[2] || 'all'
if (!['all', 'spotify', 'steam'].includes(selected)) {
  console.error('Usage: npm run stats:sync -- [all|spotify|steam]')
  process.exit(1)
}
let completed = 0
let failed = false
for (const service of ['spotify', 'steam']) {
  if (selected !== 'all' && selected !== service) continue
  try {
    let data
    if (service === 'spotify') {
      const clientId = process.env.SPOTIFY_CLIENT_ID
      const clientSecret = process.env.SPOTIFY_CLIENT_SECRET
      const refreshToken = clientId && (storedRefreshToken(clientId) || process.env.SPOTIFY_REFRESH_TOKEN)
      if (!clientId || !clientSecret || !refreshToken) {
        console.log('Spotify skipped: add private credentials and run stats:connect:spotify. See docs/STATS.md.')
        if (selected !== 'all') failed = true
        continue
      }
      const result = await fetchSpotifyStats({ clientId, clientSecret, refreshToken, expectedUserId: process.env.SPOTIFY_USER_ID, onRefreshToken: (nextToken) => {
        saveRefreshToken(clientId, nextToken)
        console.log('Spotify issued a new refresh token, saved privately to .spotify-token.local.json.')
        if (process.env.VERCEL) console.warn('Spotify rotated its refresh token. Build storage is temporary: reconnect locally and replace SPOTIFY_REFRESH_TOKEN in Vercel before the next deployment.')
        else if (process.env.CI) console.warn('Update the SPOTIFY_REFRESH_TOKEN CI secret from that private token before the next run.')
      } })
      data = result.data
    } else {
      if (!process.env.STEAM_API_KEY || !process.env.STEAM_ID) {
        console.log('Steam skipped: add STEAM_API_KEY and STEAM_ID. See docs/STATS.md.')
        if (selected !== 'all') failed = true
        continue
      }
      data = await fetchSteamStats({ apiKey: process.env.STEAM_API_KEY, steamId: process.env.STEAM_ID })
    }
    const directory = resolve(root, 'public/stats')
    mkdirSync(directory, { recursive: true })
    const target = resolve(directory, `${service}.json`)
    const temporary = `${target}.tmp`
    writeFileSync(temporary, JSON.stringify({ updatedAt: new Date().toISOString(), data }, null, 2) + '\n')
    renameSync(temporary, target)
    completed++
    console.log(`${service}: public snapshot updated.`)
  } catch (error) {
    // Errors contain service/status descriptions, never response bodies or URLs.
    console.error(`${service}: ${error.message} Previous snapshot preserved.`)
    failed = true
  }
}
if (!completed) console.log('No snapshots updated. Configure an account to begin.')
if (failed || !completed) process.exitCode = 1
