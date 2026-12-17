import { mkdir, readdir, copyFile, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
// A renderer-only rebuild must leave concurrently exported assets untouched.
if (process.env.WEB_BUNDLE_ONLY !== '1') {
  for (const dir of ['assets/textures', 'assets/models', 'assets/probes', 'draco'])
    await mkdir('public/' + dir, { recursive: true })
  const source = '../assets/textures_pbr'
  for (const file of await readdir(source))
    if (file.startsWith('jiangnan_sky_') && file.endsWith('.hdr')) {
      await copyFile(source + '/' + file, 'public/assets/probes/' + file)
    } else if (file.endsWith('.webp')) {
      await copyFile(source + '/' + file, 'public/assets/textures/' + file)
    }
  for (const file of ['draco_decoder.wasm', 'draco_decoder.js', 'draco_wasm_wrapper.js']) {
    await copyFile('node_modules/three/examples/jsm/libs/draco/' + file, 'public/draco/' + file)
  }
}
// Static hosts use this manifest. The bundled server also discovers late exports.
await writeFile(
  'public/assets/catalog.json',
  JSON.stringify({
    models: await readdir('public/assets/models'),
    textures: await readdir('public/assets/textures'),
    probes: await readdir('public/assets/probes').catch(() => []),
    lightmaps: await readdir('public/assets/lightmaps').catch(() => []),
  }),
)
execFileSync(
  'node_modules/.bin/esbuild' + (process.platform === 'win32' ? '.cmd' : ''),
  ['src/main.js', '--bundle', '--target=es2022', '--format=esm', '--minify', '--outfile=public/app.js'],
  { stdio: 'inherit', shell: process.platform === 'win32' },
)
