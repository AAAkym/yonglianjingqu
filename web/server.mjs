import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat, readdir, realpath } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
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
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    res.setHeader('Cache-Control', 'no-cache')
    if (url === '/assets/catalog.json') {
      res.setHeader('Content-Type', types['.json'])
      return res.end(
        JSON.stringify({
          models: await readdir(root + 'assets/models').catch(() => []),
          textures: await readdir(root + 'assets/textures'),
          probes: await readdir(root + 'assets/probes').catch(() => []),
          lightmaps: await readdir(root + 'assets/lightmaps').catch(() => []),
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
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const port = Number(
    process.env.PORT ??
      (args.includes('--port') ? args[args.indexOf('--port') + 1] : args.find((a) => /^\d+$/.test(a))) ??
      8765,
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
