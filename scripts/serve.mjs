/** Preview the built site without downloading any development tools. */
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
const root = resolve(import.meta.dirname, '../dist')
const port = Number(process.env.PORT || 4173)
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.json': 'application/json; charset=utf-8' }
createServer((request, response) => {
  let path
  try { path = resolve(root, `.${decodeURIComponent(new URL(request.url, 'http://localhost').pathname)}`) } catch { response.writeHead(400).end(); return }
  if (path !== root && !path.startsWith(root + sep)) { response.writeHead(403).end(); return }
  if (existsSync(path) && statSync(path).isDirectory()) path = resolve(path, 'index.html')
  if (!existsSync(path) || !statSync(path).isFile()) { response.writeHead(404).end('Not found'); return }
  response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' })
  createReadStream(path).pipe(response)
}).listen(port, '0.0.0.0', () => console.log(`Preview: http://localhost:${port}`))
