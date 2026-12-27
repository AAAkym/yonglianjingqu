import { createReadStream } from 'node:fs'
import { readFile } from 'node:fs/promises'

const base = new URL('../public/', import.meta.url)
export async function warmMesh() {
  const catalog = JSON.parse(await readFile(new URL('assets/catalog.json',base),'utf8'))
  const models = catalog.models.filter(name => /^park_[a-z_]+\.glb$/.test(name))
  const files = ['index.html','styles.css','app.js','data/park_spatial_contract.json',
    ...models.map(name => 'assets/models/' + name)]
  let bytes = 0
  for (const name of files) {
    for await (const chunk of createReadStream(new URL(name,base),{highWaterMark:262144})) bytes+=chunk.length
  }
  return { models, files, bytes }
}
