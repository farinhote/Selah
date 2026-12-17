import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { respond } from './ai.js'
if (!process.argv.includes('--production')) await import('./build.js')

const assets = { '/': 'index.html', '/app.js': 'app.js', '/app.css': 'app.css' }
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' }
const server = http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (req.method === 'POST' && req.url === '/api') {
    res.setHeader('Content-Type', 'application/json')
    if (
      !req.headers['content-type']?.startsWith('application/json') ||
      req.headers['sec-fetch-site'] === 'cross-site'
    )
      return res.writeHead(403).end('{}')
    try {
      let raw = ''
      req.setEncoding('utf8')
      for await (const part of req) {
        raw += part
        if (raw.length > 90000) return res.writeHead(413).end('{}')
      }
      const [status, data] = await respond(
        JSON.parse(raw),
        process.env.DEEPSEEK_API_KEY,
      )
      return res.writeHead(status).end(JSON.stringify(data))
    } catch {
      return res.writeHead(400).end('{}')
    }
  }
  if (req.method !== 'GET' || !Object.hasOwn(assets, req.url))
    return res.writeHead(404).end()
  const file = assets[req.url]
  try {
    const content = await readFile(new URL('./dist/' + file, import.meta.url))
    res
      .writeHead(200, {
        'Content-Type': types[file.split('.').pop()] + '; charset=utf-8',
      })
      .end(content)
  } catch {
    res.writeHead(404).end()
  }
})
server.listen(
  Number(process.env.PORT || 3000),
  process.env.HOST || '127.0.0.1',
  () => console.log('Selah listening on port', server.address().port),
)
