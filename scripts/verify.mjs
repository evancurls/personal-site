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
const { articleExample, projectExample, pageExample } = require('../src/templates/examples.ts')
const Article = require('../src/templates/ArticleTemplate.tsx').default
const Project = require('../src/templates/ProjectTemplate.tsx').default
const SimplePage = require('../src/templates/SimplePageTemplate.tsx').default
const mainPages = ['LandingPage', 'Projects', 'Resume', 'Blog', 'Templates']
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
assert.equal(experience.reduce((sum, job) => sum + job.bullets.length, 0), 9)
for (const page of simplePages) assert(page.placeholder, `${page.title}: placeholder marked`)
for (const article of articles) assert(article.placeholder, `${article.title}: sample marked`)
assert.equal(profile.email, 'inrig003@gmail.com')
assert.equal(projects.length, 3)
assert(htmlByTitle.get('Resume').includes('over 30%'))
assert(htmlByTitle.get('Resume').includes('In Progress, Expected Winter 2026'))
assert(readFileSync(resolve(import.meta.dirname, '../public/resume.pdf')).equals(readFileSync(resolve(import.meta.dirname, '../dist/resume.pdf'))))
const validRoutes = new Set(['/', '/projects', '/experience', '/blog', '/templates', '/templates/article', '/templates/project', '/templates/page', ...projects.map((p) => `/projects/${p.slug}`), ...articles.map((a) => `/blog/${a.slug}`), ...simplePages.map((p) => `/${p.slug}`)])
for (const [title, html] of htmlByTitle) {
  for (const [, path] of html.matchAll(/href="#([^"]+)"/g)) assert(validRoutes.has(path), `${title}: link ${path} resolves`)
}
const root = resolve(import.meta.dirname, '..')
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
for (const [path, type] of [['/', 'text/html'], [scriptPath, 'text/javascript'], [stylePath, 'text/css'], ['/resume.pdf', 'application/pdf'], ['/fonts/merriweather-latin.woff2', 'font/woff2'], ['/fonts/merriweather-italic-latin.woff2', 'font/woff2']]) {
  const response = await fetch(`http://127.0.0.1:4185${path}`)
  assert.equal(response.status, 200, path)
  assert(response.headers.get('content-type').startsWith(type), path)
}
assert.equal((await fetch('http://127.0.0.1:4185/missing.txt')).status, 404)
console.log(`PASS: ${views.length} rendered pages/templates, internal links, four jobs/nine bullets, placeholders, PDF bytes, production assets, and HTTP serving.`)
console.log('These are server-rendering and asset checks, not browser interaction or visual tests.')
process.exit(0)
