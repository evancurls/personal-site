import { existsSync, readFileSync, writeFileSync, chmodSync } from 'node:fs'
import { resolve } from 'node:path'

export const root = resolve(import.meta.dirname, '..')
export const tokenPath = resolve(root, '.spotify-token.local.json')
export function loadStatsEnv() {
  const file = resolve(root, '.env.stats.local')
  if (existsSync(file)) process.loadEnvFile(file)
}
export function storedRefreshToken(clientId) {
  if (!existsSync(tokenPath)) return null
  try {
    const value = JSON.parse(readFileSync(tokenPath, 'utf8'))
    return value?.clientId === clientId && typeof value.refreshToken === 'string' ? value.refreshToken : null
  } catch { throw new Error('The private Spotify token file could not be read. Reconnect Spotify.') }
}
export function saveRefreshToken(clientId, refreshToken) {
  writeFileSync(tokenPath, JSON.stringify({ clientId, refreshToken }) + '\n', { mode: 0o600 })
  chmodSync(tokenPath, 0o600)
}
