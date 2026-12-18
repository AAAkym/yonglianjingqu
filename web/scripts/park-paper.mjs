// A legible touring layer from the supplied PDF's Bézier curves and the
// 3D model's actual tree transforms. Map coordinates are never GPS coordinates.
import {readFile,writeFile,open} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {publicStreets,edgeUV} from '../src/guide/streets.mjs'
import {Resvg} from '@resvg/resvg-js'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const json=async p=>JSON.parse((await readFile(p,'utf8')).replace(/^\uFEFF/,''))
const source='../evidence/map/'
const hash=createHash('sha256').update(await readFile(source+'农耕园地图(1).pdf')).digest('hex')
const geometry=await json(source+'geometry.json'),roof=await json(source+'roof-candidates.json')
assert.equal(hash,geometry.source_sha256)
assert.equal(hash,roof.source_sha256)
assert.equal(geometry.width,1600)
const data=publicStreets(await json('public/data/park_spatial_contract.json'))
const {nodes,edges}=data.nav_graph
const [cx,cy]=data.coordinate_system.origin_pdf_uv,scale=data.coordinate_system.scale_m_per_pdf_unit
const file=await open('public/assets/models/park_zones_foliage_skyline.glb')
const head=Buffer.alloc(20)
await file.read(head)
const chunk=Buffer.alloc(head.readUInt32LE(12))
await file.read(chunk);await file.close()
const trees=JSON.parse(chunk.toString('utf8')).nodes.filter(n=>n.mesh!=null&&n.translation&&
 /Camphor_Tree|Weeping_Willow|Dawn_Redwood|Plum_Blossom_Tree|Osmanthus_Shrub/.test(n.name))
const pieces=[`<svg xmlns="http://www.w3.org/2000/svg" width="3250" height="4450" viewBox="150 0 1300 1780" stroke-linejoin="round" stroke-linecap="round">
<defs><pattern id="waves" width="37" height="22" patternUnits="userSpaceOnUse">
<rect width="37" height="22" fill="#a4d4d2"/><path d="M1 7q4 -2 8 0t8 0M21 18q3 -2 6 0t6 0" fill="none" stroke="#d8f2e8" stroke-width=".9" opacity=".68"/></pattern>
<pattern id="rice" width="74" height="58" patternUnits="userSpaceOnUse">
<rect width="74" height="58" fill="#dbe6cc"/><path d="m18 6l1 3 2-3m44 16l2 3 1-5M38 47l2 4 3-5" fill="none" stroke="#acc799" stroke-width="1.1" opacity=".65"/></pattern></defs>
<rect x="150" y="0" width="1300" height="1780" fill="url(#rice)"/>`]
const path=(d,fill,stroke='none',w=0,attrs='')=>{
 assert.match(d,/^[MLCZ0-9.e,\-\s]+$/i)
 pieces.push('<path d="'+d+'" fill-rule="evenodd" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+attrs+'/>')
}
const group=(name,...args)=>{for(const f of geometry.layers[name].features)path(f.d,...args)}
group('outer_roads','#e9e5d8','#c9c3af',1.2)
for(const key of ['lake','rivers']){
 group(key,'none','#bacaab',8)
 group(key,'none','#fcf0cf',4)
 group(key,'url(#waves)','#6da9a7',1.5)
}
const pond=geometry.layers.animal_island.features[0].rings[1]
path('M'+pond.map(p=>p.join(' ')).join('L')+'Z','url(#waves)','#6da9a7',1)
group('ring_road','#efe3c8','#d2bfa1',.9)
group('paving','#faf4e5','#d1c4ab',.65)
group('other_paving','#fff8e5','#d1c4ab',.7)
group('decks','#dfb984','#af885e',.7)
for(const f of geometry.layers.water_park.features){
 path(f.d,/^29a|^53a/.test(f.fill)?'#75bccc':/^bee|^d8e/.test(f.fill)?'#b9dfdf':/^a78|^eea/.test(f.fill)?'#d78c63':'#f7efdb','#84b3ba',.65)
}
let planted=0
for(const t of trees){
 const x=cx+t.translation[0]/scale,y=cy+t.translation[2]/scale
 if(x<287||x>1389||y<143||y>1648)continue
 const r=(t.scale?.[0]||1)*(/Shrub/.test(t.name)?2.1:/Redwood/.test(t.name)?3.1:4.8)
 const color=/Plum/.test(t.name)?'#ddaa84':/Willow/.test(t.name)?'#72a989':/Redwood/.test(t.name)?'#9eaf73':/Shrub/.test(t.name)?'#a5c38f':'#89b688'
 pieces.push('<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+r.toFixed(1)+')"><circle cx=".26" cy=".4" r="1.12" fill="#5e8461" opacity=".25"/><circle r="1" fill="'+color+'" stroke="#6c9a73" stroke-width=".1"/><path d="M-.7 .18Q-.77 -.6 -.17 -.7" fill="none" stroke="#fff8d1" opacity=".4" stroke-width=".22"/></g>')
 planted++
}
// Roof-colour facets are for orientation only. They are never collision geometry.
for(const f of roof.features)path(f.d,'#776456','none',0,'transform="translate(1.6 2.75)" opacity=".33"')
for(const f of roof.features)path(f.d,f.fill==='a98a7a'?'#b47857':'#e2b088','#fff0d3',.48)
const line=edges.filter(e=>!nodes[e.from].indoor&&!nodes[e.to].indoor).map(e=>{
 return 'M'+edgeUV(data,e).map(p=>p.join(' ')).join('L')
}).join('')
path(line,'none','#c3b9a7',6,'opacity=".64"')
path(line,'none','#fffdf1',4.9)
for(const e of edges)if(e.bridge_id){
 const a=nodes[e.from],b=nodes[e.to]
 const d='M'+a.u+' '+a.v+'L'+b.u+' '+b.v
 path(d,'none','#ad7950',7);path(d,'none','#fee0a7',5.5);path(d,'none','#bf8356',5,'stroke-linecap="butt" stroke-dasharray=".55 2.6"')
}
pieces.push('</svg>')
const svg=new Resvg(pieces.join(''),{font:{loadSystemFonts:false}}).render().asPng()
const dst='public/guide/'
await sharp(svg).webp({quality:89,effort:5}).toFile(dst+'walking.webp')
await sharp(svg).resize(1160).webp({quality:82}).toFile(dst+'walking-small.webp')
await writeFile(dst+'map-source.json',JSON.stringify({source:hash,facets:roof.features.length,planted,layer:'步行示意',pdf:[150,0,1450,1780],scale},null,2)+'\n')
console.log('已生成步行示意图',roof.features.length,'个原图色块和',planted,'处模型种植点')
