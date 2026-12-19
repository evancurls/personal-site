import test from 'node:test'
import assert from 'node:assert/strict'
import { buildVercel, configuredServices } from './build-vercel.mjs'

const spotify = { SPOTIFY_CLIENT_ID: 'client', SPOTIFY_CLIENT_SECRET: 'secret', SPOTIFY_REFRESH_TOKEN: 'refresh', SPOTIFY_USER_ID: 'owner' }
const steam = { STEAM_API_KEY: 'steam-key', STEAM_ID: '76561198190027659' }

test('Vercel supports either service and previews without credentials', () => {
  assert.deepEqual(configuredServices({}), [])
  assert.deepEqual(configuredServices({ SPOTIFY_USER_ID: 'owner', STEAM_ID: steam.STEAM_ID }), [])
  assert.deepEqual(configuredServices(spotify), ['spotify'])
  assert.deepEqual(configuredServices(steam), ['steam'])
  assert.deepEqual(configuredServices({ ...spotify, ...steam }), ['spotify', 'steam'])
})

test('Incomplete credentials stop before fetching, without exposing secret values', () => {
  let ran = false
  assert.throws(() => buildVercel({ SPOTIFY_CLIENT_SECRET: 'do-not-echo-this' }, () => { ran = true }), (error) => {
    assert.match(error.message, /SPOTIFY_CLIENT_ID, SPOTIFY_REFRESH_TOKEN, SPOTIFY_USER_ID/)
    assert(!error.message.includes('do-not-echo-this'))
    return true
  })
  assert.equal(ran, false)
  assert.throws(() => configuredServices({ STEAM_API_KEY: 'key' }), /STEAM_ID/)
})

test('Snapshots refresh before the production assets are built', () => {
  const commands = []
  buildVercel({ ...spotify, ...steam }, (command, args) => { commands.push([command, ...args]); return { status: 0 } })
  assert.deepEqual(commands.map((command) => command.slice(1)), [
    ['scripts/sync-stats.mjs', 'spotify'], ['scripts/sync-stats.mjs', 'steam'], ['run', 'build'],
  ])
})

test('A failed refresh prevents publishing empty or stale stats in a new build', () => {
  const commands = []
  assert.throws(() => buildVercel(spotify, (command, args) => { commands.push(args); return { status: 1 } }), /build stopped/)
  assert.deepEqual(commands, [['scripts/sync-stats.mjs', 'spotify']])
})
