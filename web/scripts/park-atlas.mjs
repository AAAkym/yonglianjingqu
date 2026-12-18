import sharp from 'sharp'
import {readFile, mkdir, copyFile, readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const path='../evidence/map/'
const pdf=await readFile(path+'农耕园地图(1).pdf')
assert.equal(createHash('sha256').update(pdf).digest('hex'),'17b58153c3c0e8ff842fcee96f16a9c974911f40aa91d88b00df131d5bef980c','New PDF requires registration')
const meta=await sharp(path+'page-4800.png').metadata()
assert.equal(meta.width,4800)
await mkdir('public/guide',{recursive:true})
// All positions refer to the entire page at width 1600. Retain the map and compass,
// omit the printed lists and QR outside the map. See atlas.js for matching bounds.
await sharp(path+'page-4800.png').extract({left:450,top:0,width:3900,height:5340}).resize(2600).webp({quality:89}).toFile('public/guide/park.webp')
await sharp(path+'page-1600.png').extract({left:150,top:0,width:1300,height:1780}).webp({quality:82}).toFile('public/guide/overview.webp')
await copyFile('node_modules/leaflet/LICENSE','licenses/leaflet-LICENSE.txt')
await copyFile('node_modules/leaflet/dist/leaflet.css','public/guide/leaflet.css')
const dir='../evidence/raw_2026/aerial_hd/'
const photos=await readdir(dir)
for(const [i,zone] of ['workshops','rides','water','pet','fields','south'].entries()){
  const name=photos.find(f=>f.startsWith(i+'_')&&f.endsWith('.jpg'))
  if(!name)throw Error('缺少航拍原图 '+zone)
  await sharp(dir+name).resize({width:1920,withoutEnlargement:true}).webp({quality:89}).toFile('public/guide/field-'+zone+'.webp')
}
console.log('Park map ready')
