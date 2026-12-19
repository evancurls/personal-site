/**
 * Offline fallback for environments where Vite's platform binaries cannot be
 * installed. Uses the existing TypeScript dependency and production React CJS
 * entry points; the usual Vite build remains the default.
 */
import ts from 'typescript'
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync, rmSync } from 'node:fs'
import { dirname, resolve, extname, join } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const resolver = createRequire(join(root, 'package.json'))
const aliases = {
  react: ['react', 'react.production.js'],
  'react/jsx-runtime': ['react', 'react-jsx-runtime.production.js'],
  'react-dom': ['react-dom', 'react-dom.production.js'],
  'react-dom/client': ['react-dom', 'react-dom-client.production.js'],
  scheduler: ['scheduler', 'scheduler.production.js'],
}
const modules = []
const seen = new Map()
function findModule(specifier, importer) {
  if (aliases[specifier]) {
    const [pkg, file] = aliases[specifier]
    return join(dirname(resolver.resolve(`${pkg}/package.json`)), 'cjs', file)
  }
  if (!specifier.startsWith('.')) return resolver.resolve(specifier, { paths: [dirname(importer)] })
  const base = resolve(dirname(importer), specifier)
  for (const path of [base, `${base}.tsx`, `${base}.ts`, `${base}.js`, join(base, 'index.tsx'), join(base, 'index.ts'), join(base, 'index.js')]) {
    if (existsSync(path)) return path
  }
  throw new Error(`Cannot resolve ${specifier} from ${importer}`)
}
function bundle(file) {
  if (seen.has(file)) return seen.get(file)
  const id = modules.length
  seen.set(file, id)
  modules.push('')
  let code = extname(file) === '.css' ? '' : readFileSync(file, 'utf8')
  if (/\.(?:tsx?|m?js)$/.test(file)) {
    code = ts.transpileModule(code, { fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText
  }
  code = code.replaceAll('process.env.NODE_ENV', '"production"')
  code = code.replace(/require\((['"])([^'"]+)\1\)/g, (_, _quote, specifier) => `__require(${bundle(findModule(specifier, file))})`)
  modules[id] = `${id}: (module, exports) => {\n${code}\n}`
  return id
}
const entry = bundle(join(root, 'src/main.tsx'))
const output = join(root, 'dist')
rmSync(output, { recursive: true, force: true })
mkdirSync(join(output, 'assets'), { recursive: true })
cpSync(join(root, 'public'), output, { recursive: true })
writeFileSync(join(output, 'assets/app.js'), `/* Production React; licenses: third-party-licenses.txt */\n(() => {\nconst modules = {${modules.join(',\n')}};\nconst cache = {};\nfunction __require(id) { if (cache[id]) return cache[id].exports; const module = cache[id] = {exports:{}}; modules[id](module, module.exports); return module.exports; }\n__require(${entry});\n})();`)
writeFileSync(join(output, 'assets/style.css'), ['src/index.css', 'src/App.css', 'src/scene/scene.css'].map((path) => readFileSync(join(root, path), 'utf8')).join('\n').replaceAll('url("/fonts/', 'url("../fonts/'))
const html = readFileSync(join(root, 'index.html'), 'utf8').replace('<script type="module" src="/src/main.tsx"></script>', '<link rel="stylesheet" href="./assets/style.css" />\n    <script defer src="./assets/app.js"></script>')
writeFileSync(join(output, 'index.html'), html)
writeFileSync(join(output, 'third-party-licenses.txt'), ['react', 'react-dom', 'scheduler'].map((pkg) => `${pkg}\n\n${readFileSync(join(dirname(resolver.resolve(`${pkg}/package.json`)), 'LICENSE'), 'utf8')}`).join('\n\n'))
console.log(`Portable production build: ${modules.length} modules → dist/`)
