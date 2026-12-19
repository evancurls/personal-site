import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { loadStatsEnv, saveRefreshToken } from './stats-env.mjs'
import { requestJson } from './stats-api.mjs'

loadStatsEnv()
const clientId = process.env.SPOTIFY_CLIENT_ID
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET
if (!clientId || !clientSecret) {
  console.error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.stats.local first. See docs/STATS.md.')
  process.exit(1)
}
const redirectUri = 'http://127.0.0.1:8888/callback'
const state = randomBytes(32).toString('hex')
const url = new URL('https://accounts.spotify.com/authorize')
url.search = new URLSearchParams({ client_id: clientId, response_type: 'code', redirect_uri: redirectUri, state, scope: 'user-top-read user-read-recently-played' }).toString()
let busy = false
const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store')
  response.setHeader('Referrer-Policy', 'no-referrer')
  response.setHeader('Content-Type', 'text/plain; charset=utf-8')
  const callback = new URL(request.url, redirectUri)
  if (request.method !== 'GET' || callback.pathname !== '/callback') { response.writeHead(404).end('Not found'); return }
  if (callback.searchParams.get('state') !== state || busy) { response.writeHead(400).end('Invalid or expired authorization.'); return }
  busy = true
  clearTimeout(timeout)
  try {
    const code = callback.searchParams.get('code')
    if (!code || callback.searchParams.has('error')) throw new Error('Spotify authorization was declined. Run the command again when ready.')
    const token = await requestJson('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: redirectUri }).toString(),
    }, 'Spotify authorization')
    if (typeof token.refresh_token !== 'string') throw new Error('Spotify did not return a refresh token. Revoke the app and reconnect.')
    saveRefreshToken(clientId, token.refresh_token)
    response.end('Spotify connected. You can close this tab and return to your terminal.')
    console.log('Refresh token saved privately to .spotify-token.local.json. Run npm run stats:sync -- spotify.')
  } catch (error) {
    response.writeHead(400).end('Spotify could not be connected. Return to your terminal for details.')
    console.error(error.message)
    process.exitCode = 1
  } finally { server.close() }
})
const timeout = setTimeout(() => { console.error('Authorization timed out. Run the command again.'); server.close(); process.exitCode = 1 }, 5 * 60 * 1000)
server.on('error', () => { clearTimeout(timeout); console.error('Cannot open the local callback on 127.0.0.1:8888. Check that the port is free.'); process.exitCode = 1 })
server.listen(8888, '127.0.0.1', () => {
  console.log(`Register this exact redirect URI in your Spotify app: ${redirectUri}`)
  console.log(`Open this authorization URL in your browser:\n${url.href}`)
})
