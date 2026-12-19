import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadStatsEnv, root } from './stats-env.mjs'

export function configuredServices(env) {
  const groups = [
    { service: 'spotify', credentials: ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET', 'SPOTIFY_REFRESH_TOKEN'], account: 'SPOTIFY_USER_ID' },
    { service: 'steam', credentials: ['STEAM_API_KEY'], account: 'STEAM_ID' },
  ]
  const configured = []
  for (const { service, credentials, account } of groups) {
    if (!credentials.some((key) => env[key]?.trim())) continue
    const missing = [...credentials, account].filter((key) => !env[key]?.trim())
    if (missing.length) throw new Error(`${service}: missing ${missing.join(', ')}. Add these in Vercel's Production environment variables.`)
    configured.push(service)
  }
  return configured
}

export function buildVercel(env = process.env, run = (command, args) => spawnSync(command, args, { cwd: root, env, stdio: 'inherit' })) {
  function execute(command, args) {
    const result = run(command, args)
    if (result.error || result.status !== 0) throw new Error('Vercel build stopped. Check the preceding sync/build message; the existing deployment is unchanged.')
  }
  const services = configuredServices(env)
  if (!services.length) console.log('No stats credentials configured; building with the checked-in snapshots.')
  for (const service of services) execute(process.execPath, ['scripts/sync-stats.mjs', service])
  execute(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'])
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { loadStatsEnv(); buildVercel() }
  catch (error) { console.error(error.message); process.exitCode = 1 }
}
