// Assemble a local acceptance page from real test evidence. Keep it outside the public server.
import {readFileSync,writeFileSync,copyFileSync,statSync,mkdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {book,data,paths} from '../guide/retrieval.mjs'
import {workshop,modes} from '../src/guide/core.mjs'
import {cards} from '../src/guide/itinerary.mjs'
import {shots} from '../src/guide/places.mjs'
import {album} from '../src/guide/ui.js'
import {merchants} from '../src/merchants.mjs'
import {syncRoads} from '../src/guide/roads.mjs'
import {roadKey} from '../src/spatial.mjs'

const [directory,tests,browserLog]=process.argv.slice(2)
if(!directory||!tests||!browserLog)throw Error('node scripts/guide-review.mjs <含 02 核对快照的项目目录> <单测日志> <含在线场景的浏览器日志>')
const dir=resolve(directory),screens=join(dir,'验收实拍')
const app=fileURLToPath(new URL('../',import.meta.url))
const read=file=>readFileSync(file,'utf8').replace(/^\uFEFF/,'')
const from=file=>join(app,file)
const json=file=>JSON.parse(read(from(file)))
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const before=JSON.parse(read(join(dir,'02-模型标签与行程核对.json')))
const unitLog=read(tests)
const count=key=>Number(unitLog.match(new RegExp('(?:^|\\s)'+key+'\\s+(\\d+)','m'))?.[1]??-1)
const checks=Object.fromEntries(['tests','pass','fail','cancelled','skipped','todo'].map(k=>[k,count(k)]))
assert.ok(checks.tests>0&&checks.tests===checks.pass&&checks.fail===0)
const online=read(browserLog).split(/\r?\n/).find(x=>x.includes('BGE-zh + 关键词 DeepSeek inside S02'))
assert.ok(online,'未找到酒坊在线实测，不生成验收结论')
const wanted={
 small:'320 像素小屏',continuity:'路线续接与撤销',street:'作坊街与讲解',atlas:'导览图与缩放',trip:'亲子行程和返门',services:'附近与拍照',scan:'码牌图片回读',access:'封路重算与恢复',notice:'现场活动时效',pairing:'同行与访客权限',walkthrough:'门口、进店与试走',exhibits:'三站九个看点',physics:'三维全路网通行',guide:'本地问答、记忆与工具',fallback:'渲染中断与恢复',online:'DeepSeek 联网跳转'
}
const scenarios=Object.entries(wanted).map(([name,title])=>{
 const path='.qa/'+name+'-result.json'
 const r=json(path)
 assert.equal(r.scenario,name)
 assert.ok(r.ok&&!r.errors.length)
 assert.deepEqual(r.engineErrors,name==='fallback'?['WebGL context lost']:[])
 return {name,title,pass:r.ok,elapsedMs:r.elapsedMs,glb:r.glb.length,injected:r.engineErrors,completed:statSync(from(path)).mtime.toISOString()}
})
const physics=json('.qa/physics.json')
assert.ok(!physics.failures.length&&!physics.missing.length)
const originals=new Map(before.catalog.map(x=>[x.id,x]))
const notes={
 S01:'门脸照片对照门牌。复核石桥后的转弯、门槛和豆腐坊外街。',
 S02:'补酒坊独立门脸与入口近照，复核石板路、进店门槛和酒坊旁的卫生间。',
 S09:'核对戏楼前广场集合面、观演范围和场次公示位置。仅展示外景。',
 S03:'与书画社共用路口，核实两块招牌的左右关系和分岔。',
 S04:'与粉条坊共用路口，核实从分岔口到书画社的末段。',
 S08:'旧随行版指向酒坊门口。核实美术馆独立入口和连廊是否通行。',
 W07:'核实海浪池对外入口和季节性开放范围，不沿水面方向指引。',
 P16:'核实下车处与商店柜台之间的可走路线。',
 SUNSHINE_LAWN_N:'草坪北侧步道仅供参考，集合位置由领队与园方核定。'
}
const rows=[...book.values()].map(o=>{
 const r=originals.get(o.id)
 if(r)assert.ok(r.name===o.name&&r.publicMesh&&r.publicField)
 const node=paths.nodes[o.node]
 const diff=r?.sameApproach===false
 return {id:o.id,name:o.name,group:o.group,kind:o.kind,merchant:!!merchants[o.id],
  workshop:workshop.includes(o.id),added:!r,diff,oldMesh:r?.meshNode||'',oldField:r?.fieldNode||'',
  node:o.node,approach:node.label,marker:o.uv,toward:[node.u,node.v],gap:o.gap,near:o.near,
  photo:album(o)[0]?.label||'',voice:!!o.audio,shot:shots[o.id]?.title||'',
  policy:notes[o.id]||(o.kind==='卫生间'?'根据图标定位。核对入口、台阶、家庭厕位和无障碍标识。':
   diff?'沿用三维中可回放的公共路口，核对旧随行入口与现场门牌。':
   o.near?'只引至可达路口。记录最后一段的走法、岔路与坡坎。':
   '核实门牌朝向、入口与公开名称，补正面照片。')}
}).sort((a,b)=>Number(b.workshop)-Number(a.workshop)||Number(b.diff)-Number(a.diff)||Number(b.merchant)-Number(a.merchant)||a.id.localeCompare(b.id))
const hidden=before.catalog.filter(x=>!book.has(x.id)).map(x=>x.id)
assert.deepEqual(hidden.sort(),['C06','P20','S07'])
assert.equal(rows.filter(o=>o.diff).length,before.metrics.diffApproach)
const list=json('public/guide/models/sources.json')
for(const f of list){
 assert.equal(hash(from('public/assets/models/'+f.file)),f.source)
 assert.equal(hash(from('public/guide/models/'+f.file)),f.sha256)
}
const models={source:list.reduce((n,f)=>n+f.originalBytes,0),visitor:list.reduce((n,f)=>n+f.size,0),files:list}
const tour=paths.review({start:'S01',stops:['S02','S09'],mode:'balanced'})
const trip={meters:paths.trace('S01',['S02','S09']).meters,minutes:tour.elapsed,first:paths.trace('S01',['S02']).meters}
syncRoads(paths,{roads:[roadKey(book.get('S01').node,book.get('S02').node)],places:[],bridges:[]})
trip.detour=paths.trace('S01',['S02']).meters
assert.ok(trip.detour>trip.first)
const courses=cards.map(c=>({name:c.name,count:c.visits.length,review:c.visits.filter(v=>!v.id).map(v=>({location:v.location,options:v.options}))}))
const result={schema:1,generated:new Date().toISOString(),scope:'本机软件验收。距离和时间为模型估算，现场点位和可达性待核对。',main:before.main,study:before.yanxue,checks,scenarios,
 online:{query:'我现在想直接跳转到酒坊内部',engine:'DeepSeek',retrieval:'BGE-zh + 关键词',action:'inside',place:'S02'},
 hashes:{app:hash(from('public/app.js')),styles:hash(from('public/guide/journal.css')),map:json('public/guide/map-source.json').source,spatial:hash(from('public/data/park_spatial_contract.json'))},
 stats:{destinations:book.size,numbered:data.pois.length,original:rows.filter(o=>!o.added).length,distinct:rows.filter(o=>o.diff).length,combinations:book.size**2*Object.keys(modes).length,voice:rows.filter(o=>o.voice).length,shops:Object.keys(merchants).length,wc:rows.filter(o=>o.kind==='卫生间').length,shots:Object.keys(shots).length},
 models,physics,trip,hidden,rows,courses}
const template=read(from('scripts/guide-review.html'))
const files=new Set([...template.matchAll(/data-frame="([A-Za-z0-9]+)"/g)].map(m=>m[1]))
assert.ok(files.size>=16)
mkdirSync(screens,{recursive:true})
result.screens=[...files].map(name=>{
 const file=name+'.jpg', src=from('.qa/'+file)
 assert.ok(statSync(src).size>1000)
 copyFileSync(src,join(screens,file))
 return {file,sha256:hash(src)}
})
writeFileSync(join(screens,'结果.json'),JSON.stringify(result,null,2)+'\n')
writeFileSync(join(dir,'03-永联智导开发验收.html'),template.replace('/*DATA*/null',()=>JSON.stringify(result).replaceAll('<','\\u003c')))
console.log(JSON.stringify({screens:files.size,stats:result.stats,trip,checks,bytes:[models.source,models.visitor]}))
