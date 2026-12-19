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
const { BRIDGE_DECK, BRIDGE_RADIUS, BRIDGE_LENGTH, TUNNEL_MOUTH, TUNNEL_END, TUNNEL_HIDE, TUNNEL_RADIUS, TUNNEL_SPRING, TRAIN_HALF_LENGTH, terrainHeight, trackPoint, trackCoordinates, trainDistances } = require('../src/scene/terrain.ts')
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
  assert(html.length > 200, `${title}: visible content`)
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
])
assert.equal(bookFixture[1].yearReading, 'currently reading')
assert.equal(bookFixture[1].bookName, 'In progress')
assert.equal(bookFixture[2].yearReading, 2026)
const bookHtml = renderToStaticMarkup(React.createElement(BookSections, { books: bookFixture }))
assert(bookHtml.indexOf('id="currently-reading"') < bookHtml.indexOf('id="year-2026"'))
assert(bookHtml.indexOf('id="year-2026"') < bookHtml.indexOf('id="year-2025"'))
assert.equal((bookHtml.match(/id="year-2025"/g) || []).length, 1)
assert(bookHtml.includes('2 books'))
assert(bookHtml.includes('1 book'))
assert(bookHtml.indexOf('Sample book') < bookHtml.indexOf('Another book from 2025'))
assert(bookHtml.includes('Author &amp; Co.'))
const emptyBooks = renderToStaticMarkup(React.createElement(BookSections, { books: [] }))
assert(emptyBooks.includes('Nothing on the nightstand right now.'))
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
const index = readFileSync(resolve(root, 'dist/index.html'), 'utf8')
const scriptPath = index.match(/<script[^>]*src="\.([^\"]+)"/)?.[1]
const stylePath = index.match(/<link[^>]*href="\.([^\"]+\.css)"/)?.[1]
assert(scriptPath, 'built JavaScript entry')
assert(stylePath, 'built stylesheet')
for (const file of [scriptPath, stylePath, '/favicon.svg', '/fonts/merriweather-latin.woff2', '/fonts/merriweather-italic-latin.woff2', '/fonts/OFL.txt']) assert(existsSync(resolve(root, `dist${file}`)), file)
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
console.log('These are server-rendering and asset checks, not browser interaction or visual tests.')
process.exit(0)
