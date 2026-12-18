import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createServer} from 'node:http'
import {readFileSync,existsSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {book,paths,index,data,retrieve,catalog} from '../guide/retrieval.mjs'
import {runAgent} from '../guide/assistant.mjs'
import {runtime} from '../guide/runtime.mjs'
import {validate} from '../tour-agent.mjs'
import {Paths,arrive,decodeEntry,doors,fresh,minutesLeft,modes,placeBook,workshop} from '../src/guide/core.mjs'
import {roadKey} from '../src/spatial.mjs'
import {syncRoads} from '../src/guide/roads.mjs'
import {merchants} from '../src/merchants.mjs'
import {nearby,shots,topics} from '../src/guide/places.mjs'
import {album} from '../src/guide/ui.js'
import {intent,localAction} from '../src/guide/intent.mjs'
import {cards,fromDocument,parseRequest,resolveCard,shorter,suggest} from '../src/guide/itinerary.mjs'
import {currentNotice,normalizeNotice} from '../src/guide/notice.mjs'
import {GuideMemory} from '../src/pure/memory.mjs'
const origin='http://127.0.0.1:8790'
const empty={roads:[],bridges:[],places:[],notices:[]}
const sample=patch=>fresh(book,{start:'S01',confirmed:true,...patch})
const input=(text,patch={})=>({text,focus:'S01',memory:{journey:{origin:'S01',remaining:[],visited:[]},profile:{},turns:[]},...patch})
const resolve=text=>decodeEntry(book,text)
const path=p=>new URL('../'+p,import.meta.url)
const bytes=p=>readFileSync(path(p))
const digest=p=>createHash('sha256').update(bytes(p)).digest('hex')
after(()=>index.close())

test('公开目录、门牌、音频与实景素材按同一编号对齐',()=>{
 assert.equal(book.size,125)
 assert.equal(data.pois.filter(p=>p.is_public).length,103)
 assert.equal(Object.keys(merchants).length,11)
 assert.equal(topics.卫生间.length,12)
 assert.equal(Object.keys(shots).length,8)
 for(const id of ['P20','C06','S07'])assert.ok(!book.has(id))
 const audio=[...book.values()].filter(p=>p.audio)
 assert.equal(audio.length,104)
 for(const o of audio){
  assert.ok(o.story);assert.ok(bytes('public/field/audio/'+o.id+'.mp3').length>1024,o.id)
 }
 for(const o of book.values()){
  assert.ok(paths.nodes[o.node]&&o.story&&o.uv.every(Number.isFinite),o.id)
  if(o.audio)assert.ok(album(o).length,o.id)
  for(const photo of album(o))assert.ok(existsSync(path('public'+photo.src)),photo.src)
 }
 assert.equal(album(book.get('S01'))[0].label,'豆腐坊门脸实拍')
 assert.match(album(book.get('S02'))[0].label,/区域参考/)
 for(const id of ['P16','S08','S04','P05','WC03'])assert.ok(book.get(id).near)
})
test('导览图和五个游客版模型能追溯到原件',()=>{
 const map=JSON.parse(bytes('public/guide/map-source.json'))
 assert.equal(map.source,digest('../evidence/map/农耕园地图(1).pdf'))
 assert.equal(map.scale,data.coordinate_system.scale_m_per_pdf_unit)
 assert.deepEqual(map.pdf,[150,0,1450,1780])
 const list=JSON.parse(bytes('public/guide/models/sources.json'))
 assert.equal(list.length,5)
 for(const m of list){
   assert.equal(m.source,digest('public/assets/models/'+m.file))
   assert.equal(m.sha256,digest('public/guide/models/'+m.file))
 }
 assert.ok(list.reduce((n,x)=>n+x.size,0)<50000000)
})
test('全园每对起终点的三类路线连续，推车路线避开禁行边',()=>{
 let checked=0
 for(const mode of Object.keys(modes))for(const a of book.values())for(const b of book.values()){
  const r=paths.trace(a.id,[b.id],mode)
  assert.ok(r&&Number.isFinite(r.meters)&&r.meters>=0,a.id+'>'+b.id)
  assert.equal(r.start,a.node);assert.equal(r.nodes.at(-1),b.node)
  assert.ok(r.edges.every((e,i)=>e.from===r.nodes[i]&&e.to===r.nodes[i+1]&&(mode!=='stroller'||e.stroller_ok)))
  checked++
 }
 assert.equal(checked,46875)
})
test('作坊街使用外门，室内模型与步行起点互不覆盖',()=>{
 assert.deepEqual(workshop,['S01','S02','S09'])
 for(const id of ['S01','S02']){
  assert.equal(book.get(id).node,doors[id])
  assert.notEqual(data.pois.find(p=>p.id===id).nearest_nav_node,doors[id])
 }
 assert.equal(paths.trace('S01',['S02']).meters,47)
 assert.equal(paths.trace('S01',['S02','S09']).meters,106.3)
 assert.equal(paths.trace('S01',['P20']),null)
 const wc=nearby(paths,sample(),topics.卫生间)
 assert.equal(wc[0].id,'WC03');assert.equal(wc[0].gap,25)
 assert.equal(nearby(paths,sample({stops:['S02']}),['WC03'])[0].detour,0)
})
test('道路双向禁行、绕行、关闭场所和恢复都清除旧路缓存',()=>{
 const p=new Paths(data,placeBook(data)),key=roadKey(doors.S01,doors.S02)
 syncRoads(p,{...empty,roads:[key]})
 for(const [a,b] of [['S01','S02'],['S02','S01']]){
  const r=p.trace(a,[b]);assert.ok(r.meters>47)
  assert.ok(!r.edges.some(x=>roadKey(x.from,x.to)===key))
 }
 syncRoads(p,{...empty,places:['S02']})
 assert.equal(p.trace('S01',['S02']),null)
 syncRoads(p,{...empty,bridges:['BR_07_WORKSHOP_INNER']})
 assert.ok(!p.trace('GATE_NORTH',['S01'])?.bridges.includes('BR_07_WORKSHOP_INNER'))
 syncRoads(p,empty);assert.equal(p.trace('S01',['S02']).meters,47)
})
test('门牌、直达场景、旧版入口、同伴邀请各自解析，拒绝混用',()=>{
 for(const value of ['s01','Ｓ０１',origin+'/p/S01',origin+'/?checkin=S01',origin+'/?onsite=1&checkin=S01'])assert.deepEqual(resolve(value),{type:'point',id:'S01'})
 assert.equal(resolve('N').id,'GATE_NORTH')
 for(const value of [origin+'/view/S02',origin+'/?poi=S02'])assert.deepEqual(resolve(value),{type:'view',id:'S02'})
 for(const value of ['S07',origin+'/p/C06',origin+'/p/S01?checkin=S02',origin+'/?checkin=S02&checkin=S01',origin+'/?join=bad','javascript:alert(1)',origin+'/?tour=S01,P20','https://a:b@example.org/p/S01'])assert.equal(resolve(value)?.type,'invalid',value)
 assert.equal(resolve(origin+'/?join='+'a'.repeat(24)).type,'join')
 assert.deepEqual(resolve(origin+'/?shared=1&tour=S01,S02,S01').ids,['S01','S02','S01'])
})
test('扫码逐次消耗下一站，防止连续重复提交提前吃掉课程',()=>{
 let s=sample({stops:['F01','F01','S02']})
 assert.equal(arrive(s,'S01'),s)
 s=arrive(s,'F01',5000);assert.deepEqual(s.stops,['F01','S02'])
 assert.equal(arrive(s,'F01',5100),s)
 s=arrive(s,'F01',15000);assert.deepEqual(s.stops,['S02'])
 s=arrive(s,'S09',16000);assert.deepEqual(s.stops,['S02'])
 assert.equal(s.start,'S09')
 assert.deepEqual(fresh(book,{stops:['S01','S07']}).stops,[])
})
test('2 大 2 小、45 分钟、推车和北门返程都参与计算',()=>{
 const s=sample(),req=parseRequest(paths,s,'2 大 2 小，45 分钟，推婴儿车，最后回到北门')
 assert.equal(req.people,4);assert.equal(req.minutes,45);assert.equal(req.mode,'stroller')
 const [plan]=suggest(paths,s,req)
 assert.equal(plan.proposed.exit,'GATE_NORTH');assert.equal(plan.proposed.buffer,5)
 assert.equal(plan.summary.visits.at(-1).id,'GATE_NORTH')
 assert.ok(plan.slack>=0&&plan.summary.elapsed+plan.slack===45)
 assert.equal(parseRequest(paths,s,'带娃').countKnown,false)
 assert.equal(parseRequest(paths,s,'一家三口，两小时').people,3)
 assert.equal(parseRequest(paths,s,'走树荫').mode,'shade')
 assert.equal(minutesLeft({deadline:45000},0),1)
 assert.equal(minutesLeft({deadline:3000},4000),0)
 assert.equal(parseRequest(paths,sample({deadline:1}),'帮我规划行程').minutes,0)
})
test('雨天只建议两间支持室内预览的作坊，时长和关闭条件不足时保留原线',()=>{
 const p=new Paths(data,placeBook(data)),s=sample({stops:['S09']})
 const req=parseRequest(p,s,'下雨，只有60分钟，想看手艺')
 const [option]=suggest(p,s,req)
 assert.deepEqual(option.proposed.stops,['S02'])
 p.unavailable.add('S02')
 assert.throws(()=>suggest(p,s,req))
 assert.deepEqual(s.stops,['S09'])
})
test('八条研学样例保留 51 次到访、重复用餐与九站长线，不用错误代号补位',()=>{
 assert.equal(cards.length,8);assert.equal(cards.flatMap(c=>c.visits).length,51)
 const choose=c=>resolveCard(c,c.visits.map(v=>v.options?.[0]),paths,sample())
 const blocked=[]
 for(const [i,c] of cards.entries()){
  if(c.visits.some(v=>!v.id&&!v.options.length)){assert.throws(()=>choose(c));blocked.push(i)}
  else assert.equal(choose(c).proposed.stops.length,c.visits.length)
 }
 assert.deepEqual(blocked,[2,5,6])
 const lunch=choose(cards[1]).proposed
 assert.deepEqual(lunch.visits.filter(v=>v.id==='F01').map(v=>v.stay),[45,70])
 assert.equal(new Set(lunch.visits.map(v=>v.visitId)).size,lunch.visits.length)
 assert.equal(choose(cards[7]).proposed.stops.length,9)
 assert.equal(shorter(paths,lunch),null)
 assert.ok(shorter(paths,sample({stops:['S02','S09']})).summary.elapsed<52)
 assert.throws(()=>resolveCard(cards[1],[],paths,sample()))
})
test('行程 JSON 导入仅读取地点和时间，编号与地点必须一致',()=>{
 const raw={plan:{schedule:[{location:'豆腐坊',duration:'45分钟',timeRange:'09:00-09:45',phone:'hidden'}]},cost:999}
 const c=fromDocument(raw,book)
 assert.equal(c.visits[0].id,'S01')
 assert.ok(!JSON.stringify(c).includes('hidden'))
 assert.equal(fromDocument({...raw,guide:{stops:['S02']}},book).visits[0].id,null)
 assert.throws(()=>fromDocument({...raw,guide:{stops:['P20']}},book))
 assert.throws(()=>fromDocument({schedule:Array(25).fill({})},book))
})

test('导游选中正确模型、具体器物和附近服务，显式否定不会移动镜头',()=>{
 const expect=(text,type,id,extra)=>{
   const q=input(text,extra)
   const {action}=localAction(q,paths,intent(q,book))
   assert.equal(action.type,type,text);if(id!==undefined)assert.equal(action.id,id,text)
   return action
 }
 assert.equal(expect('带我看看酒坊的封坛','craft','S02').step,2)
 assert.equal(expect('带我看豆腐坊的木榨','craft','S01').step,2)
 assert.equal(expect('想看看戏楼飞檐','craft','S09').step,2)
 assert.equal(expect('帮我直接跳转到酒坊内部','inside','S02').auto,true)
 assert.equal(expect('只想听豆腐坊的故事，不要跳转','answer','S01').auto,false)
 assert.equal(expect('带我去那边','answer','').auto,false)
 assert.equal(expect('带我去刚才那里','route','S09',{memory:{turns:[{focus:'S09'}]}}).id,'S09')
 assert.equal(expect('附近有母婴室吗','locate','N_INFO').auto,false)
 assert.equal(expect('可以租轮椅吗','locate','N_INFO').auto,false)
 assert.equal(expect('带娃想找最近的卫生间','nearby','WC03').auto,true)
 assert.equal(expect('我有个婴儿车','plan','').mode,'stroller')
 assert.equal(expect('我想走树荫','plan','').mode,'shade')
 assert.equal(expect('找个凉快地方坐一坐','nearby').topic,'歇脚')
 assert.equal(expect('跳转到管理用房','answer','').auto,false)
 assert.equal(expect('到物流出入口','answer','').auto,false)
})
test('关键词检索在编码器不可用时仍能查到门牌和别名',async()=>{
 const result=await retrieve('酒作坊',{engine:{find:async()=>{throw Error('unavailable')}}})
 assert.equal(result.method,'关键词');assert.equal(result.hits[0].id,'S02')
})
test('本地向量索引验收，语义与别名融合后回到对应点位',async t=>{
 const r=await retrieve('磨黄豆做豆浆')
 if(!r.method.includes('BGE')&&!process.env.GUIDE_REQUIRE_BGE)return t.skip('未安装可选的本机向量依赖')
 assert.equal(r.method,'BGE-zh + 关键词')
 assert.equal(r.hits[0].id,'S01')
 assert.ok(r.hits[0].dense>0)
 for(const [text,id] of [['白色拱桥倒影','F03'],['红绸封坛','S02'],['看卡皮巴拉','G11'],['戏楼的檐角','S09'],['磨盘上的黄豆','S01']]){
  const {hits}=await retrieve(text)
  assert.ok(hits.slice(0,3).some(h=>h.id===id),text+' '+hits.map(h=>h.id))
 }
})
test('本机记忆需要同意，四轮留存、两轮发送、敏感内容遮蔽和清除',()=>{
 const saved=new Map(),storage={setItem:(k,v)=>saved.set(k,v),getItem:k=>saved.get(k),removeItem:k=>saved.delete(k)}
 const m=new GuideMemory(id=>book.has(id),storage)
 const item={focus:'S01',question:'我的电话 13900000000',reply:'豆腐坊',mode:'balanced'}
 m.add(item);assert.equal(saved.size,0)
 m.update({mode:'shade',omit:['S07','S02']},{keep:true})
 for(let i=0;i<6;i++)m.add({...item,reply:'第'+i+'次'})
 const loaded=new GuideMemory(id=>book.has(id),storage)
 assert.equal(loaded.turns.length,4);assert.equal(loaded.context({origin:'S01'}).turns.length,2)
 assert.deepEqual(loaded.profile.omit,['S02'])
 assert.ok(!JSON.stringify([...saved]).includes('13900000000'))
 loaded.forget();assert.equal(saved.size,0)
})
test('模型只可选择已提供的只读工具，非法动作、错站、失败响应一律回落',async()=>{
 const q=validate(input('带我去酒坊'),catalog)
 const backend=(name,ids,reply)=>async(uri,options)=>{
  const sent=JSON.parse(options.body)
  assert.ok(sent.tools.some(x=>x.function.name==='craft'))
  assert.ok(sent.tools.every(x=>!['confirm','order','delete','publish','eval','openUrl'].includes(x.function.name)))
  return Response.json({choices:[{message:{tool_calls:[{function:{name,arguments:JSON.stringify({reply,ids})}}]}}]})
 }
 const getKey=async()=>'in-memory-test-fixture'
 const fail=await runAgent(q,{getKey,send:backend('publish',['S02'],'执行')})
 assert.equal(fail.offline,true);assert.equal(fail.action.id,'S02');assert.equal(fail.action.type,'route')
 const skip=await runAgent(q,{getKey,send:backend('route',['C06'],'未知')})
 assert.equal(skip.offline,true);assert.equal(skip.action.id,'S02')
 const wrong=await runAgent(q,{getKey,send:backend('route',['S01'],'到豆腐坊')})
 assert.equal(wrong.action.id,'S02')
 const valid=await runAgent(q,{getKey,send:backend('route',['S02'],'去酒坊')})
 assert.equal(valid.action.id,'S02');assert.equal(valid.call,'route');assert.equal(valid.provider,'DeepSeek')
 let sent=false
 const block=await runAgent(input('现在酒坊价格多少钱'),{getKey,send:async()=>{sent=true}})
 assert.equal(block.offline,true);assert.equal(sent,false)
 assert.equal((await runAgent(q,{getKey,send:async()=>new Response(null,{status:429})})).reason,'busy')
})
test('场次有效期与场所关闭彼此独立，过期信息不再用于问答',()=>{
 const now=Date.now(),id='S09',p=new Paths(data,book)
 const n=normalizeNotice(id,{status:'cancel',at:now+160000,source:'sign'},now)
 assert.ok(n)
 syncRoads(p,{...empty,notices:[n]})
 assert.ok(p.trace('S01',[id]))
 assert.match(localAction(input('戏楼有演出吗'),p).reply,/本场取消/)
 assert.equal(currentNotice(p,id,n.until),null)
 assert.equal(normalizeNotice(id,{status:'next',at:now-10,source:'desk'},now),null)
 assert.equal(normalizeNotice(id,{status:'next',at:now+2000,source:'rumour'},now),null)
 assert.equal(normalizeNotice('S07',{status:'pause',duration:30,source:'desk'},now),null)
})


async function fixture(t){
 let now=Date.now()
 const p=new Paths(data,book)
 const directory=mkdtempSync(join(tmpdir(),'yl-guide-'))
 const file=join(directory,'access.json')
 const handle=runtime(p,{now:()=>now,file})
 const server=createServer((req,res)=>handle(req,res,new URL(req.url,origin)))
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const url='http://127.0.0.1:'+server.address().port
 t.after(()=>{server.closeAllConnections();server.close();rmSync(directory,{recursive:true,force:true})})
 async function api(path,data,headers={}){
  const r=await fetch(url+'/api/park/'+path,{method:data?'POST':'GET',
    headers:{origin:url,'x-park-guide':'1','Content-Type':'application/json',...headers},body:data?JSON.stringify(data):undefined})
  return {status:r.status,body:await r.json()}
 }
 return {api,p,file,now,tick:ms=>now+=ms}
}
test('本地通行记录持久化、拒绝旧版本写入、跨站请求和无效编号',async t=>{
 const {api,p,file}=await fixture(t)
 const command={kind:'roads',version:0,id:roadKey(doors.S01,doors.S02),closed:true}
 assert.equal((await api('access',command,{origin:'https://invalid.example'})).status,403)
 assert.equal((await api('access',{...command,id:'bad'})).status,400)
 assert.equal((await api('access',command)).status,200)
 assert.equal((await api('access',command)).status,409)
 assert.equal((await api('access')).body.version,1)
 assert.ok(p.trace('S01',['S02']).meters>47)
 const restored=new Paths(data,book)
 runtime(restored,{file});assert.equal(restored.trace('S01',['S02']).meters,p.trace('S01',['S02']).meters)
 assert.equal((await api('access',{...command,closed:false,version:1})).status,200)
 assert.equal(p.trace('S01',['S02']).meters,47)
})
test('邀请仅发站序、偏好和可选起点，不带个人记录，支持撤销和到期',async t=>{
 const {api,tick}=await fixture(t)
 const payload={ids:['F01','S01','F01'],mode:'shade',visited:['A04'],turns:['private'],nickname:'secret'}
 const {body:s,status}=await api('share',payload)
 assert.equal(status,201);assert.equal(s.key.length,24)
 const route='share/'+s.key
 const {body:view}=await api(route)
 assert.deepEqual(view.ids,payload.ids);assert.equal(view.includesOrigin,false)
 assert.deepEqual(Object.keys(view).sort(),['exit','from','ids','includesOrigin','mode','until'])
 assert.equal((await api(route,{owner:'invalid'})).status,403)
 assert.equal((await api(route,{owner:s.owner})).status,200)
 assert.equal((await api(route)).status,410)
 const {body:second}=await api('share',{...payload,from:'S09'})
 assert.equal((await api('share/'+second.key)).body.from,'S09')
 tick(7200001)
 assert.equal((await api('share/'+second.key)).status,410)
 assert.equal((await api('share',{ids:['C06'],mode:'balanced'})).status,400)
})
test('现场活动接口过滤来源、到期自动撤下，不影响开放状态',async t=>{
 const {api,tick,p}=await fixture(t)
 const command={kind:'notice',id:'S01',version:0,notice:{status:'pause',source:'desk',duration:30,extra:'ignored'}}
 assert.equal((await api('access',command)).status,200)
 assert.ok(!JSON.stringify((await api('access')).body).includes('ignored'))
 assert.equal(p.unavailable.size,0)
 assert.equal((await api('access')).body.notices.length,1)
 tick(1800001);assert.deepEqual((await api('access')).body.notices,[])
})

