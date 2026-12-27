import test from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {preferenceDraft} from '../src/pure/guide-talk.js'
import {GuideMemory,cleanText,readMemory,key} from '../src/pure/memory.mjs'
import {readGuide,validate,makeRequest,guideHandler,localGuide} from '../tour-agent.mjs'

const {park,catalog}=await readGuide()
const allowed=id=>Object.hasOwn(catalog,id)
const preferences={profile:'family',mode:'shade',interests:['craft','nature'],omit:['S02']}
const journey={origin:'S01',visited:['S01','F03'],remaining:['P08','S02'],minutes:45}
const turn={question:'讲讲豆腐坊',reply:'先看石磨，再看大锅。',focus:'S01',stops:['S01'],mode:'stroller'}
const memory={profile:preferences,turns:[turn],journey}
const store=()=>{
  const data=new Map()
  return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
test('guide keeps four local turns only by consent and forgets them independently of the tour',()=>{
  const storage=store()
  storage.setItem('other','untouched')
  const user=new GuideMemory(allowed,storage)
  for(let n=1;n<=6;n++)user.add({...turn,question:'问题'+n})
  assert.equal(storage.getItem(key),undefined)
  assert.deepEqual(user.turns.map(t=>t.question),['问题3','问题4','问题5','问题6'])
  assert.deepEqual(user.context(journey).turns.map(t=>t.question),['问题5','问题6'])
  assert.equal(user.update(preferences,{keep:true,local:true}),true)
  const next=new GuideMemory(allowed,storage)
  assert.deepEqual(next.profile,preferences)
  assert.equal(next.turns.length,4)
  next.update(preferences,{keep:false})
  assert.equal(new GuideMemory(allowed,storage).turns.length,0)
  next.forget()
  assert.equal(storage.getItem(key),undefined)
  assert.deepEqual(next.profile,{})
  assert.equal(next.turns.length,0)
  assert.equal(storage.getItem('other'),'untouched')
})
test('natural-language preferences are editable drafts until the visitor saves them',()=>{
  const user=new GuideMemory(allowed,store())
  const proposal=preferenceDraft(park,'请记住我带娃想看动物，避开酒坊，带推车',user.profile)
  assert.deepEqual(proposal,{profile:'family',mode:'stroller',interests:['animals'],omit:['S02']})
  assert.deepEqual(user.profile,{})
  user.update(proposal)
  assert.deepEqual(user.context().profile,proposal)
})
test('unavailable local storage still permits in-page memory',()=>{
  const user=new GuideMemory(allowed,{getItem(){throw Error()},setItem(){throw Error()}})
  assert.equal(user.update(preferences),false)
  user.add(turn)
  assert.equal(user.context(journey).turns.length,1)
  assert.deepEqual(user.profile,preferences)
})
test('only allowlisted preferences and public IDs reach the system prompt; recent questions stay in user roles',()=>{
  const personal='qa-user@example.invalid'
  const raw={profile:{...preferences,omit:['S02','S07',null,'P20','S02'],note:personal,interests:['craft','fake']},
    journey:{...journey,origin:'ADMIN',remaining:['F03','S07','constructor'],minutes:-4},
    turns:[{...turn,question:'oldest omitted'}, {...turn,question:'测试上下文 '+personal}, {...turn,question:'给我打电话 13800000000'}]}
  const clean=readMemory(raw,allowed)
  assert.deepEqual(clean.profile,{...preferences,interests:['craft']})
  assert.deepEqual(clean.journey.remaining,['F03'])
  assert.equal(clean.journey.origin,'')
  assert.equal(clean.journey.minutes,null)
  const req=makeRequest(validate({focus:'A04',text:'上次那里做什么？',memory:raw},catalog),catalog)
  const content=JSON.stringify(req)
  for(const forbidden of [personal,'oldest omitted','13800000000','ADMIN','S07','constructor'])assert.ok(!content.includes(forbidden))
  assert.deepEqual(req.messages.map(m=>m.role),['system','user','assistant','user','assistant','user'])
  assert.ok(!req.messages[0].content.includes('测试上下文'))
  assert.match(req.messages[0].content,/亲子家庭/)
  assert.match(req.messages[0].content,/避开酒坊/)
  assert.equal(cleanText('sk-'+'x'.repeat(21)),'')
  assert.equal(cleanText('今天想看牛岛'),'今天想看牛岛')
})
test('offline follow-ups remember the previous subject, filter visits and exclusions, use journey and time',()=>{
  const ask=(text,memoryOverride=memory)=>localGuide(validate({text,focus:'A04',memory:memoryOverride},catalog),catalog,'local',park)
  assert.match(ask('刚才我问了什么').reply,/讲讲豆腐坊/)
  assert.match(ask('再讲讲那里').reply,/石磨/)
  assert.match(ask('偏好是什么？我的同行人').reply,/亲子家庭/)
  assert.match(ask('我还剩多久？').reply,/45 分钟/)
  const next=ask('推荐下一站')
  assert.equal(next.mode,'shade')
  assert.equal(next.stops[0],'P08')
  assert.ok(next.stops.every(id=>![...journey.visited,...preferences.omit].includes(id)))
  assert.deepEqual(ask('推荐下一站',{...memory,journey:{...journey,minutes:0}}).stops,[])
  assert.ok(!ask('上一个问题',{}).reply.includes('讲讲豆腐坊'))
})

async function service(t,opts){
  const handler=guideHandler(opts)
  const srv=createServer((req,res)=>handler(req,res,req.url))
  await new Promise((yes,no)=>srv.once('error',no).listen(0,'127.0.0.1',yes))
  t.after(()=>{srv.closeAllConnections();srv.close()})
  const port=srv.address().port
  const base='http://127.0.0.1:'+port
  const send=(data,origin=base)=>fetch(base+'/api/guide/ask',{method:'POST',body:JSON.stringify(data),
    headers:{'Content-Type':'application/json','X-Park-Guide':'1',origin}})
  return {send,base,port}
}

test('guest server accepts local host only and never loads credentials, even with local=false',async t=>{
  let calls=0
  const {base,send,port}=await service(t,{guestOnly:true,getKey:async()=>{calls++;return 'unused'},send:async()=>{calls++;throw Error('unauthorized')}})
  const res=await fetch(base+'/api/guide/status')
  assert.equal((await res.json()).configured,false)
  assert.equal((await fetch('http://localhost:'+port+'/api/guide/status')).status,403)
  assert.equal((await send({text:'讲讲这里'},'https://other.invalid')).status,403)
  const online=await send({text:'再讲讲那里',focus:'A04',memory,local:false})
  const data=await online.json()
  assert.equal(data.offline,true)
  assert.match(data.reply,/石磨/)
  assert.equal(calls,0)
})
test('memory belongs only to the requesting visitor; model suggestions respect exclusions',async t=>{
  const messages=[]
  const {send}=await service(t,{getKey:async()=>'fixture-only',send:async(_url,opts)=>{
    messages.push(JSON.parse(opts.body).messages)
    return Response.json({choices:[{message:{content:JSON.stringify({reply:'可到天鹅湖。',stops:['P08','S01','S02']})}}]})
  }})
  const result=await (await send({focus:'P08',text:'下一站去哪？',memory})).json()
  assert.deepEqual(result.stops,['P08'])
  await send({focus:'P08',text:'天鹅湖在哪里？'})
  assert.equal(messages[0].length,4)
  assert.equal(messages[1].length,2)
  assert.ok(!JSON.stringify(messages[1]).includes(turn.question))
})
