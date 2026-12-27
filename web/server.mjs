import { createServer } from 'node:http'
import { freemem } from 'node:os'
import { createReadStream } from 'node:fs'
import { stat, readdir, realpath } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { createPureServer } from './pure-server.mjs'

// Share the phone guide and its access controls. No Gaussian assets are part of the mesh site.
const companion = createPureServer()
const companionFile = /^\/vr\/(?:onsite\.(?:html|js|css)|site\.json|style\.css|visitor\.css|journey\.css|field-link\.css|guide-memory\.css|explore\.css|jsQR\.js|yanxue-sync|yanxue_routes\.json)$/
const root = fileURLToPath(new URL('./public/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.glb': 'model/gltf-binary',
  '.webp': 'image/webp',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.hdr': 'image/vnd.radiance',
}
export const server = createServer(async (req, res) => {
  try {
    const input = new URL(req.url, 'http://localhost')
    const url = decodeURIComponent(input.pathname)
    if ((url === '/' && input.searchParams.get('onsite') === '1') ||
        url.startsWith('/api/') || url.startsWith('/field/') || companionFile.test(url)) {
      companion.emit('request', req, res)
      return
    }
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
    if (url === '/favicon.ico') return res.writeHead(204).end()
    if (!['/', '/index.html', '/app.js', '/styles.css'].includes(url) &&
        !/^\/(?:assets\/(?:models|textures|probes|lightmaps)\/|data\/|draco\/|assets\/catalog\.json$)/.test(url))
      return res.writeHead(404).end()
    if (url.includes('..') || url.includes('\\')) return res.writeHead(404).end()
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('X-Yonglian-Scene', 'mesh')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (url === '/data/park_spatial_contract.json' && freemem() < 5 * 1024 ** 3)
      res.setHeader('X-Park-Texture-Budget', 'compact')
    if (url === '/assets/catalog.json') {
      res.setHeader('Content-Type', types['.json'])
      return res.end(
        JSON.stringify({
          models: (await readdir(root + 'assets/models').catch(() => [])).sort(),
          textures: (await readdir(root + 'assets/textures')).sort(),
          probes: (await readdir(root + 'assets/probes').catch(() => [])).sort(),
          lightmaps: (await readdir(root + 'assets/lightmaps').catch(() => [])).sort(),
        }),
      )
    }
    const path = await realpath(resolve(root, '.' + (url === '/' ? '/index.html' : url)))
    if (!path.startsWith(resolve(root) + sep)) throw Error()
    const file = await stat(path)
    if (!file.isFile()) throw Error()
    res.writeHead(200, {
      'Content-Type': types[extname(path)] || 'application/octet-stream',
      'Content-Length': file.size,
    })
    if (req.method === 'HEAD') return res.end()
    createReadStream(path)
      .on('error', () => res.destroy())
      .pipe(res)
  } catch {
    res.writeHead(404).end()
  }
})
server.on('close', () => companion.emit('close'))
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const port = Number(
    process.env.PORT ??
      (args.includes('--port') ? args[args.indexOf('--port') + 1] : args.find((a) => /^\d+$/.test(a))) ??
      8772,
  )
  server.listen(port, '127.0.0.1', () => {
    const url = 'http://127.0.0.1:' + server.address().port + '/'
    console.log('永联农耕园  ' + url)
    if (args.includes('--open'))
      spawn(
        process.platform === 'win32'
          ? 'explorer.exe'
          : process.platform === 'darwin'
            ? 'open'
            : 'xdg-open',
        [url],
        { stdio: 'ignore' },
      ).on('error', () => console.log(url))
  })
}
