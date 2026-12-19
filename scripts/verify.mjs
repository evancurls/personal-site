/** Dependency-light checks for content, rendered templates, and built assets. */
import assert from 'node:assert/strict'
import Module, { createRequire } from 'node:module'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import ts from 'typescript'

const require = createRequire(import.meta.url)
for (const extension of ['.ts', '.tsx']) {
  Module._extensions[extension] = (module, filename) => {
    const source = readFileSync(filename, 'utf8')
    const compiled = ts.transpileModule(source, { fileName: filename, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText
    module._compile(compiled, filename)
  }
}
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const { profile, experience, education } = require('../src/content/profile.ts')
const { projects } = require('../src/content/projects.ts')
const { articles } = require('../src/content/writing.ts')
const { simplePages } = require('../src/content/pages.ts')
const { parseBooks } = require('../src/content/books.ts')
const { BookSections } = require('../src/pages/Reading.tsx')
const { parseSpotifyStats, parseSteamStats, serviceLink, hours } = require('../src/content/activity.ts')
const { SpotifyContent } = require('../src/pages/Spotify.tsx')
const { ArtistRanking, TrackMosaic } = require('../src/components/SpotifyHighlights.tsx')
const { spotifyImageUrl } = require('../src/content/activity.ts')
const { SteamContent } = require('../src/pages/Steam.tsx')
const { SteamGameGrid, AchievementShowcase } = require('../src/components/SteamHighlights.tsx')
const { steamImageUrl, steamCoverUrl } = require('../src/content/activity.ts')
const { BRIDGE_DECK, BRIDGE_RADIUS, BRIDGE_LENGTH, TUNNEL_MOUTH, TUNNEL_END, TUNNEL_HIDE, TUNNEL_RADIUS, TUNNEL_SPRING, TRAIN_HALF_LENGTH, terrainHeight, trackPoint, trackCoordinates, trainDistances } = require('../src/scene/terrain.ts')
const { dayTimeline, formatGenevaTime, genevaDay, genevaZoneName, LAPSE_DURATION, MINUTE, solarPosition } = require('../src/scene/time.ts')
const { SceneClock } = require('../src/scene/clock.ts')
const { batchMeshes } = require('../src/scene/batch.ts')
const THREE = require('three')
const { lightFrames, lighting } = require('../src/scene/palette.ts')
const { articleExample, projectExample, pageExample } = require('../src/templates/examples.ts')
const Article = require('../src/templates/ArticleTemplate.tsx').default
const Project = require('../src/templates/ProjectTemplate.tsx').default
const SimplePage = require('../src/templates/SimplePageTemplate.tsx').default
const mainPages = ['LandingPage', 'Projects', 'Resume', 'Blog', 'Reading', 'Spotify', 'Steam', 'Templates']
const views = mainPages.map((name) => [name, React.createElement(require(`../src/pages/${name}.tsx`).default)])
for (const project of [...projects, projectExample]) views.push([project.title, React.createElement(Project, { project })])
for (const article of [...articles, articleExample]) views.push([article.title, React.createElement(Article, { article })])
for (const page of [...simplePages, pageExample]) views.push([page.title, React.createElement(SimplePage, { page })])
const htmlByTitle = new Map()
for (const [title, view] of views) {
  const html = renderToStaticMarkup(view)
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${title}: exactly one H1`)
  assert(!html.includes('undefined'), `${title}: no undefined content`)
  if (['Spotify', 'Steam'].includes(title)) assert(html.includes('role="status"') && html.includes('Loading'), `${title}: accessible loading state before client-side stats arrive`)
  else assert(html.length > 200, `${title}: visible content`)
  htmlByTitle.set(title, html)
}
assert.equal(experience.length, 4)
assert.equal(education.length, 2)
const workBulletCount = experience.reduce((sum, job) => sum + job.bullets.length, 0)
assert(workBulletCount > 0)
for (const page of simplePages) assert(page.placeholder, `${page.title}: placeholder marked`)
for (const article of articles) assert(article.placeholder, `${article.title}: sample marked`)
assert(htmlByTitle.get('LandingPage').includes(`mailto:${profile.email}`))
assert.equal(projects.length, 3)
const volleyShowcase = htmlByTitle.get('VolleyVision')
assert(volleyShowcase.includes('title="VolleyVision live application"') && volleyShowcase.includes('src="https://volley-vision.vercel.app/"'), 'VolleyVision embeds the verified live app')
assert(/<a[^>]*href="https:\/\/volley-vision\.vercel\.app\/"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/.test(volleyShowcase), 'the live app has a safe full-page launch link')
for (const project of projects.filter((project) => project.slug !== 'volleyvision')) assert(!htmlByTitle.get(project.title).includes('<iframe'), 'other projects do not inherit the VolleyVision showcase')
for (const job of experience) {
  for (const bullet of job.bullets) assert(htmlByTitle.get('Resume').includes(renderToStaticMarkup(React.createElement('li', null, bullet))), `${job.title}: work bullet renders`)
}
assert(readFileSync(resolve(import.meta.dirname, '../public/resume.pdf')).equals(readFileSync(resolve(import.meta.dirname, '../dist/resume.pdf'))))
const validRoutes = new Set(['/', '/projects', '/experience', '/blog', '/writing', '/spotify', '/steam', '/reading', '/books', '/templates', '/templates/article', '/templates/project', '/templates/page', ...projects.map((p) => `/projects/${p.slug}`), ...articles.map((a) => `/blog/${a.slug}`), ...simplePages.map((p) => `/${p.slug}`)])
for (const [title, html] of htmlByTitle) {
  for (const [, path] of html.matchAll(/href="#([^"]+)"/g)) assert(validRoutes.has(path), `${title}: link ${path} resolves`)
}
const root = resolve(import.meta.dirname, '..')
const book = { bookName: 'Sample book', bookAuthor: 'An author', yearReading: 2025 }
const bookFixture = parseBooks([
  book,
  { bookName: ' In progress ', bookAuthor: ' Author & Co. ', yearReading: ' Currently Reading ' },
  { ...book, bookName: 'Newer book', yearReading: '2026' },
  { ...book, bookName: 'Another book from 2025' },
  { ...book, bookName: 'Next book', yearReading: ' To Read ' },
  { ...book, bookName: 'Another queued book', yearReading: 'to read' },
])
assert.equal(bookFixture[1].yearReading, 'currently reading')
assert.equal(bookFixture[1].bookName, 'In progress')
assert.equal(bookFixture[2].yearReading, 2026)
assert.equal(bookFixture[4].yearReading, 'to read')
const bookHtml = renderToStaticMarkup(React.createElement(BookSections, { books: bookFixture }))
assert(bookHtml.indexOf('id="currently-reading"') < bookHtml.indexOf('id="year-2026"'))
assert(bookHtml.indexOf('id="currently-reading"') < bookHtml.indexOf('id="to-read"'))
assert(bookHtml.indexOf('id="to-read"') < bookHtml.indexOf('id="year-2026"'))
assert(bookHtml.indexOf('Next book') < bookHtml.indexOf('Another queued book'), 'the queue preserves JSON order')
assert(bookHtml.indexOf('id="year-2026"') < bookHtml.indexOf('id="year-2025"'))
assert.equal((bookHtml.match(/id="year-2025"/g) || []).length, 1)
assert(bookHtml.includes('2 books'))
assert(bookHtml.includes('1 book'))
assert(bookHtml.indexOf('Sample book') < bookHtml.indexOf('Another book from 2025'))
assert(bookHtml.includes('Author &amp; Co.'))
const emptyBooks = renderToStaticMarkup(React.createElement(BookSections, { books: [] }))
assert(emptyBooks.includes('Nothing on the nightstand right now.'))
assert(emptyBooks.includes('No books queued yet.'))
assert(emptyBooks.includes('No finished books yet.'))
for (const invalid of [null, {}, [null], [{ ...book, bookName: '' }], [{ ...book, bookAuthor: ' ' }], [{ ...book, yearReading: 'someday' }], [{ ...book, yearReading: [2026] }], [{ ...book, yearReading: 2026.5 }], [{ ...book, extra: 'unexpected' }], [{ bookName: 'Missing fields' }]]) {
  assert.throws(() => parseBooks(invalid), /books.json|Book 1/)
}
const publicBooks = parseBooks(JSON.parse(readFileSync(resolve(root, 'public/books.json'), 'utf8')))
assert.deepEqual(parseBooks(JSON.parse(readFileSync(resolve(root, 'dist/books.json'), 'utf8'))), publicBooks)
const emptySnapshot = { updatedAt: null, data: null }
for (const [service, parser, Component] of [['spotify', parseSpotifyStats, SpotifyContent], ['steam', parseSteamStats, SteamContent]]) {
  const data = JSON.parse(readFileSync(resolve(root, `public/stats/${service}.json`), 'utf8'))
  assert.deepEqual(parser(data), parser(JSON.parse(readFileSync(resolve(root, `dist/stats/${service}.json`), 'utf8'))))
  assert.throws(() => parser({ updatedAt: 'invalid', data: {} }))
  assert.throws(() => parser({ updatedAt: null, data: {} }))
  const html = renderToStaticMarkup(React.createElement(Component, { snapshot: emptySnapshot }))
  assert(html.includes('once'))
  assert(!html.includes('Last synced'), 'unconnected accounts have no fake sync date')
}
const activityItem = { id: 'one', name: 'A song & more', detail: 'An artist', url: 'https://open.spotify.com/track/one' }
const period = { artists: [{ ...activityItem, name: 'An artist', detail: '' }], tracks: [activityItem] }
const spotifyFixture = parseSpotifyStats({ updatedAt: '2026-12-18T12:00:00Z', data: { profile: { name: 'A listener', url: 'https://open.spotify.com/user/owner' }, top: { short_term: period, medium_term: period, long_term: period }, recentTracks: [activityItem] } })
assert(renderToStaticMarkup(React.createElement(SpotifyContent, { snapshot: spotifyFixture })).includes('A song &amp; more'))
const artworkItems = Array.from({ length: 10 }, (_, i) => ({ ...activityItem, id: String(i), name: `Track ${i + 1}`, imageUrl: `https://i.scdn.co/image/cover-${i}` }))
const mosaicHtml = renderToStaticMarkup(React.createElement(TrackMosaic, { items: artworkItems, empty: 'No tracks' }))
assert.equal((mosaicHtml.match(/<li>/g) || []).length, 9, 'the cover mosaic contains nine tracks')
assert.equal((mosaicHtml.match(/<img /g) || []).length, 9, 'each track includes its album artwork')
assert(!mosaicHtml.includes('Track 10'), 'the tenth track stays outside the 3x3 grid')
const recentHtml = renderToStaticMarkup(React.createElement(TrackMosaic, { items: artworkItems, recent: true, empty: 'No recent tracks' }))
assert.equal((recentHtml.match(/<li>/g) || []).length, 3, 'recent listening is a single row of three covers')
assert(recentHtml.includes('<ul') && !recentHtml.includes('Track 4'), 'recent listening preserves the first three plays without ranking them')
const artistHtml = renderToStaticMarkup(React.createElement(ArtistRanking, { items: artworkItems, empty: 'No artists' }))
assert.equal((artistHtml.match(/<li>/g) || []).length, 5, 'the artist ranking matches the five-entry reference')
assert.equal(spotifyImageUrl('https://i.scdn.co/image/cover'), 'https://i.scdn.co/image/cover')
for (const url of ['javascript:alert(1)', 'http://i.scdn.co/image/cover', 'https://i.scdn.co.evil.example/image/cover', 'https://secret@i.scdn.co/image/cover']) {
  assert.equal(spotifyImageUrl(url), undefined)
  const html = renderToStaticMarkup(React.createElement(TrackMosaic, { items: [{ ...activityItem, imageUrl: url }], empty: 'No tracks' }))
  assert(!html.includes('<img '), 'unsafe image URLs use the fallback artwork')
}
assert(!renderToStaticMarkup(React.createElement(ArtistRanking, { items: [activityItem], empty: 'No artists' })).includes('<img '), 'older snapshots without artwork remain readable')
assert.throws(() => parseSpotifyStats({ ...spotifyFixture, data: { ...spotifyFixture.data, recentTracks: [{ ...activityItem, imageUrl: 123 }] } }), /Invalid Spotify/)
const steamFixture = parseSteamStats({ updatedAt: '2026-12-18T12:00:00Z', data: { profile: { name: 'A gamer', url: 'https://steamcommunity.com/profiles/76561198190027659/' }, level: null, libraryVisible: false, gamesOwned: null, gamesPlayed: null, totalMinutes: null, recentMinutes: null, mostPlayed: [], recentGames: [] } })
assert(renderToStaticMarkup(React.createElement(SteamContent, { snapshot: steamFixture })).includes('private or unavailable'))
const gameItems = Array.from({ length: 10 }, (_, i) => ({ id: String(i + 1), name: `Game ${i + 1}`, detail: '', url: `https://store.steampowered.com/app/${i + 1}/`, minutes: 90 }))
const gameGrid = renderToStaticMarkup(React.createElement(SteamGameGrid, { games: gameItems, empty: 'No games' }))
const recentGameGrid = renderToStaticMarkup(React.createElement(SteamGameGrid, { games: gameItems, recent: true, empty: 'No games' }))
assert.equal((gameGrid.match(/<li>/g) || []).length, 9, 'most-played games form a nine-cover grid')
assert.equal((recentGameGrid.match(/<li>/g) || []).length, 3, 'recent games use one row of three covers')
assert(gameGrid.includes('library_600x900.jpg') && gameGrid.includes('1.5 h'), 'game covers retain playtime captions')
const achievementItems = Array.from({ length: 8 }, (_, i) => ({ id: `1:badge-${i}`, name: `Badge ${i + 1}`, description: 'An earned achievement.', gameName: 'A game', url: 'https://steamcommunity.com/profiles/76561198190027659/stats/1/?tab=achievements', iconUrl: 'https://cdn.akamai.steamstatic.com/steamcommunity/public/images/apps/1/icon.jpg', unlockedAt: '2026-12-18T12:00:00Z', globalPercent: i === 0 ? null : .01 }))
const showcase = { items: achievementItems, gamesChecked: 8, gamesAvailable: 2 }
const showcaseHtml = renderToStaticMarkup(React.createElement(AchievementShowcase, { showcase, connected: true }))
assert.equal((showcaseHtml.match(/<li>/g) || []).length, 6, 'six unlocked achievements are showcased')
assert(showcaseHtml.includes('&lt;0.1% of players') && showcaseHtml.includes('Some games have no public achievement data.'))
const unknownRarity = renderToStaticMarkup(React.createElement(AchievementShowcase, { showcase: { ...showcase, items: [achievementItems[0]] }, connected: true }))
assert(unknownRarity.includes('Unlocked') && !unknownRarity.includes('0%'), 'missing rarity is not displayed as zero')
assert(parseSteamStats({ ...steamFixture, data: { ...steamFixture.data, achievementShowcase: showcase } }).data.achievementShowcase)
for (const invalid of [{ ...achievementItems[0], globalPercent: 101 }, { ...achievementItems[0], unlockedAt: 'invalid' }]) assert.throws(() => parseSteamStats({ ...steamFixture, data: { ...steamFixture.data, achievementShowcase: { ...showcase, items: [invalid] } } }), /Invalid Steam/)
assert(steamImageUrl(achievementItems[0].iconUrl))
assert(steamImageUrl('https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/1/icon.jpg'), 'Steam legacy achievement CDN remains supported')
for (const invalid of ['https://steamstatic.com.evil.example/icon.jpg', 'https://secret@cdn.akamai.steamstatic.com/icon.jpg', 'javascript:alert(1)']) assert.equal(steamImageUrl(invalid), undefined)
assert.equal(steamCoverUrl('1?secret=key'), undefined)
assert.equal(hours(90), '1.5 h')
assert.equal(hours(null), '—')
assert.equal(serviceLink('javascript:alert(1)', 'spotify'), undefined)
assert.equal(serviceLink('https://open.spotify.com.evil.example/track/one', 'spotify'), undefined)
assert.equal(serviceLink('https://store.steampowered.com/app/1/', 'steam'), 'https://store.steampowered.com/app/1/')
assert(!htmlByTitle.get('LandingPage').includes('href="#/blog"'))
assert(!htmlByTitle.get('LandingPage').includes('href="#/blogroll"'))
for (let distance = -BRIDGE_LENGTH / 2; distance <= BRIDGE_LENGTH / 2; distance += 2) {
  const point = trackPoint(distance)
  assert.equal(point.y, BRIDGE_DECK, 'the train follows the level bridge deck')
  assert(Math.abs(Math.hypot(point.x, point.z + BRIDGE_RADIUS) - BRIDGE_RADIUS) < 1e-8, 'rails and carriages follow the same circular centerline')
  const next = trackPoint(distance + .001)
  assert(Math.abs(Math.hypot(next.x - point.x, next.z - point.z) - .001) < 1e-8, 'arc-length motion has constant speed')
  assert(Math.abs((next.x - point.x) / .001 - Math.cos(point.angle)) < .0001, 'carriage heading follows the track tangent')
}
for (let x = -450; x <= 450; x += 15) for (let z = -775; z <= 345; z += 15) assert(Number.isFinite(terrainHeight(x, z)))
for (let distance = -TUNNEL_END; distance <= TUNNEL_END; distance += 2) {
  const point = trackPoint(distance), local = trackCoordinates(point.x, point.z)
  assert(Math.abs(local.distance - distance) < 1e-8 && Math.abs(local.lateral) < 1e-8, 'tunnel terrain and railway use the same coordinates')
  if (Math.abs(distance) > TUNNEL_MOUTH + 3) assert(terrainHeight(point.x, point.z) >= TUNNEL_SPRING + TUNNEL_RADIUS, 'terrain covers the tunnel crown')
}
let loops = 0, previousTrain = trainDistances(0)
for (let seconds = .1; seconds < 170; seconds += .1) {
  const train = trainDistances(seconds)
  for (let car = 0; car < train.length; car++) {
    if (Math.abs(train[car]) <= TUNNEL_MOUTH + TRAIN_HALF_LENGTH) assert(Math.abs(train[car]) < TUNNEL_HIDE, 'a carriage crossing either portal remains rendered in full')
    if (train[car] < previousTrain[car]) {
      assert(Math.abs(train[car]) > TUNNEL_HIDE && Math.abs(previousTrain[car]) > TUNNEL_HIDE, 'the loop resets only while all carriages are hidden')
      if (car === 0) loops++
    } else if (Math.abs(train[car]) < TUNNEL_HIDE) assert(Math.abs(train[car] - previousTrain[car] - .52) < 1e-8, 'visible carriages move continuously through tunnel mouths')
  }
  previousTrain = train
}
assert(loops >= 2, 'exercise complete train cycles')
assert(TUNNEL_HIDE - TRAIN_HALF_LENGTH > TUNNEL_MOUTH + 40, 'carriage recycling happens deep around the tunnel bend')
assert(TUNNEL_HIDE + TRAIN_HALF_LENGTH < TUNNEL_END, 'the complete carriage fits before the closed bore end')
assert(terrainHeight(75, 180) < 93, 'camera clears foreground terrain')
assert(!existsSync(resolve(root, 'public/scenes/alpine-crossing-sunset.svg')), 'retired SVG background is removed')
// Geneva's civil day is not always 24 hours. Exercise both DST boundaries and
// repeated/missing wall hours independently of the test machine's local zone.
for (const [instant, expectedTime, zone] of [
  ['2026-12-19T23:30:00Z', '00:30', 'CET'],
  ['2026-06-19T23:30:00Z', '01:30', 'CEST'],
  ['2026-03-29T00:30:00Z', '01:30', 'CET'],
  ['2026-03-29T01:30:00Z', '03:30', 'CEST'],
  ['2026-10-25T00:30:00Z', '02:30', 'CEST'],
  ['2026-10-25T01:30:00Z', '02:30', 'CET'],
]) {
  assert.equal(formatGenevaTime(Date.parse(instant)), expectedTime)
  assert.equal(genevaZoneName(Date.parse(instant)), zone)
}
for (const [date, hoursInDay] of [['2026-03-29T12:00:00Z', 23], ['2026-10-25T12:00:00Z', 25], ['2026-12-19T12:00:00Z', 24]]) {
  const instant = Date.parse(date), { start, end } = genevaDay(instant)
  assert.equal(end - start, hoursInDay * 60 * MINUTE)
  assert.equal(formatGenevaTime(start), '00:00')
  assert.equal(formatGenevaTime(end - MINUTE), '23:59')
  const clock = new SceneClock()
  clock.preview(instant); clock.shift(-2000, 0, instant)
  assert.equal(clock.read(0, instant), start)
  clock.preview(instant); clock.shift(2000, 0, instant)
  assert.equal(clock.read(0, instant), end - MINUTE)
  clock.preview(instant); clock.toggleLapse(0, instant)
  assert(Math.abs(clock.read(LAPSE_DURATION, instant) - instant) < 1, 'a time lapse loops within the selected Geneva day')
  clock.preview(end - MINUTE); clock.toggleLapse(0, instant)
  assert.equal(clock.read(LAPSE_DURATION / (hoursInDay * 60), instant), start, 'time lapse wraps at local midnight')
  const timeline = dayTimeline(start, end)
  assert(timeline.sunrise > start && timeline.sunset < end && timeline.sunrise < timeline.sunset)
  assert(!timeline.path.includes('NaN'))
  for (let i = 0; i < timeline.ticks.length - 1; i++) assert(timeline.ticks[i].fraction < timeline.ticks[i + 1].fraction)
  assert.equal(solarPosition(start).altitude < 0, true, 'local midnight has night lighting')
  assert.equal(solarPosition(instant).altitude > 0, true, 'local midday has daylight lighting')
}
const spring = genevaDay(Date.parse('2026-03-29T12:00:00Z'))
const clock = new SceneClock(), wall = Date.parse('2026-12-19T12:00:00Z')
clock.preview(spring.start + 119 * MINUTE); clock.shift(1, 0, wall)
assert.equal(formatGenevaTime(clock.read(0, wall)), '03:00', 'scrubbing skips the nonexistent spring hour')
clock.returnToNow()
assert.equal(clock.read(100, wall), wall)
assert.equal(clock.read(200, wall + 7000), wall + 7000, 'live mode follows the wall clock')
clock.shift(.25, 200, wall)
assert.equal(clock.read(300, wall), wall + MINUTE / 4, 'fine scrolling preserves fractional minutes')
clock.toggleLapse(1000, wall)
const lapseStart = clock.read(1000, wall)
for (let frame = 1000; frame < 2500; frame += 1000 / 60) clock.read(frame, wall)
assert.equal(clock.read(2500, wall), lapseStart + 24 * MINUTE, 'playback speed depends on elapsed time rather than frame count')
clock.setHidden(true, 2500, wall)
const frozen = clock.read(2500, wall)
assert.equal(clock.read(60_000, wall), frozen, 'hidden tabs pause playback')
clock.setHidden(false, 60_000, wall)
assert.equal(clock.read(60_000, wall), frozen, 'returning to a tab does not jump ahead')
clock.toggleLapse(61_000, wall)
const paused = clock.read(61_000, wall)
assert.equal(clock.mode, 'preview')
assert.equal(clock.read(70_000, wall), paused, 'pause freezes the exact current time')
clock.toggleLapse(70_000, wall)
assert.equal(clock.read(70_000, wall), paused, 'resume preserves time without restarting the day')
clock.returnToNow()
assert.equal(clock.read(71_000, wall + 1234), wall + 1234, 'Now resumes live time immediately')
for (const frame of lighting) {
  const before = lightFrames(frame.altitude - .00001), after = lightFrames(frame.altitude + .00001)
  for (const key of ['night', 'sunIntensity', 'ambient', 'exposure', 'density']) {
    const a = before.lower[key] + (before.upper[key] - before.lower[key]) * before.mix
    const b = after.lower[key] + (after.upper[key] - after.lower[key]) * after.mix
    assert(Math.abs(a - b) < .00001, `continuous ${key} at solar elevation ${frame.altitude}`)
  }
}
// Batching must preserve local transforms, materials, and shadow boundaries.
const batchRoot = new THREE.Group(), nested = new THREE.Group()
batchRoot.position.set(13, 2, -5); batchRoot.rotation.y = .2
nested.position.set(-4, 7, 3); nested.scale.set(1, 2, .5); batchRoot.add(nested)
const batchMaterial = new THREE.MeshBasicMaterial()
const batchA = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 4), batchMaterial)
const batchB = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 3).toNonIndexed(), batchMaterial)
const batchC = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), batchMaterial)
batchA.position.set(1, 2, 3); batchB.position.set(-2, 4, 7); batchB.rotation.z = .3
batchA.castShadow = batchB.castShadow = true
batchRoot.add(batchA, batchC); nested.add(batchB)
const beforeBatch = new THREE.Box3().setFromObject(batchRoot, true)
const batched = batchMeshes(batchRoot)
const afterBatch = new THREE.Box3().setFromObject(batchRoot, true)
assert.equal(batched.length, 1, 'compatible meshes combine into one geometry')
assert(beforeBatch.min.distanceTo(afterBatch.min) < .00001 && beforeBatch.max.distanceTo(afterBatch.max) < .00001, 'batching preserves transformed world bounds')
const remaining = []
batchRoot.traverse((object) => { if (object.isMesh) remaining.push(object) })
assert.equal(remaining.length, 2, 'meshes with different shadow state remain separate')
assert(remaining.every((mesh) => mesh.material === batchMaterial), 'batching preserves shared materials')
batchRoot.position.x += 50
const movedBatch = new THREE.Box3().setFromObject(batchRoot, true)
assert(Math.abs(movedBatch.min.x - afterBatch.min.x - 50) < .00001, 'a batched carriage still follows its parent transform')
batched.forEach((geometry) => geometry.dispose())
batchA.geometry.dispose(); batchB.geometry.dispose(); batchC.geometry.dispose(); batchMaterial.dispose()
const index = readFileSync(resolve(root, 'dist/index.html'), 'utf8')
const scriptPath = index.match(/<script[^>]*src="\.([^\"]+)"/)?.[1]
const stylePath = index.match(/<link[^>]*href="\.([^\"]+\.css)"/)?.[1]
assert(scriptPath, 'built JavaScript entry')
assert(stylePath, 'built stylesheet')
for (const file of [scriptPath, stylePath, '/favicon.svg', '/fonts/merriweather-latin.woff2', '/fonts/merriweather-italic-latin.woff2', '/fonts/OFL.txt', '/licenses/suncalc.txt']) assert(existsSync(resolve(root, `dist${file}`)), file)
const stylesheet = readFileSync(resolve(root, `dist${stylePath}`), 'utf8')
for (const [, fontPath] of stylesheet.matchAll(/url\(["']?([^\s)'\"]+\.woff2)["']?\)/g)) {
  assert(existsSync(resolve(dirname(resolve(root, `dist${stylePath}`)), fontPath)), `font URL resolves: ${fontPath}`)
}
// Exercise the actual preview server in the same process and network namespace.
process.env.PORT = '4185'
await import('./serve.mjs')
await new Promise((resolve) => setImmediate(resolve))
for (const [path, type] of [['/', 'text/html'], [scriptPath, 'text/javascript'], [stylePath, 'text/css'], ['/resume.pdf', 'application/pdf'], ['/books.json', 'application/json'], ['/stats/spotify.json', 'application/json'], ['/stats/steam.json', 'application/json'], ['/fonts/merriweather-latin.woff2', 'font/woff2'], ['/fonts/merriweather-italic-latin.woff2', 'font/woff2']]) {
  const response = await fetch(`http://127.0.0.1:4185${path}`)
  assert.equal(response.status, 200, path)
  assert(response.headers.get('content-type').startsWith(type), path)
}
assert.equal((await fetch('http://127.0.0.1:4185/missing.txt')).status, 404)
console.log(`PASS: ${views.length} rendered pages/templates, internal links, ${experience.length} jobs/${workBulletCount} bullets, placeholders, PDF bytes, production assets, and HTTP serving.`)
console.log('PASS: book JSON validation, current/year grouping, newest years first, book counts, empty list, escaping, and deployed JSON.')
console.log('PASS: Spotify/Steam snapshot schemas, empty and private states, public links, navigation replacements, and deployed JSON.')
console.log('PASS: shared 3D track/tunnel geometry, continuous train cycles, hidden recycling, tunnel roof cover, finite terrain, and camera clearance.')
console.log('PASS: Geneva clock, winter/summer offsets, 23/25-hour days, time scrubbing, midnight lapse wrap, solar times, and continuous lighting.')
console.log('PASS: monotonic time playback, fine scrolling, hidden-tab pause/resume, Now, and transform/material/shadow-preserving geometry batching.')
console.log('These are server-rendering and asset checks, not browser interaction or visual tests.')
process.exit(0)
