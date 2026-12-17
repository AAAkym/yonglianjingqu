import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createPureServer } from '../pure-server.mjs'
import { readGuide, sanitize, validate } from '../tour-agent.mjs'

async function preview(t,options={}) {
  const guide={getKey:async()=>'',send:async()=>{throw Error('unavailable')},...options}
  const app=createPureServer({guide})
  await new Promise((resolve,reject)=>app.once('error',reject).listen(0,'127.0.0.1',resolve))
  t.after(()=>{app.closeAllConnections();app.close()})
  const origin='http://127.0.0.1:'+app.address().port
  const get=(path,options)=>fetch(origin+path,options)
  const ask=(data,headers={})=>get('/api/guide/ask',{
    method:'POST',headers:{origin,'content-type':'application/json','X-Park-Guide':'1',...headers},
    body:JSON.stringify(data)
  })
  return {get,ask}
}

test('narration matches all public points of the original Gaussian map',async()=>{
  const {catalog,park}=await readGuide()
  const ids=Object.values(park.pois).filter(p=>p.is_public).map(p=>p.id)
  assert.deepEqual(Object.keys(catalog).sort(),[...ids,'WEST_PIER_HUB'].sort())
  for(const p of Object.values(catalog))assert.ok(p.story.length>=24)
  const input=validate({text:'带推车去牛岛',focus:'P20',stops:['S01','C06','S01','toString','S07']},catalog)
  assert.deepEqual(input.context,['S01'])
  assert.equal(input.focus,'')
  assert.throws(()=>sanitize({choices:[{message:{content:'{}'}}]},catalog))
})

test('original routes stay private, narration supports single-range streaming',async t=>{
  const {get}=await preview(t)
  for(const url of ['/','/vr/site.json','/vr/yanxue_routes.json','/field/stories.json','/field/source/tofu.jpg']) {
    const res=await get(url,{method:'HEAD'})
    assert.equal(res.status,200,url)
  }
  for(const url of ['/field/park-map.png','/field/source/tofu.mp4','/tour-agent.mjs','/index.html','/server.mjs','/app.js'])
    assert.equal((await get(url)).status,404,url)
  const file='/field/audio/S01.mp3'
  const audio=await readFile(new URL('../public'+file,import.meta.url))
  const res=await get(file,{headers:{range:'bytes=30-80'}})
  assert.equal(res.status,206)
  assert.equal(res.headers.get('content-type'),'audio/mpeg')
  assert.equal(res.headers.get('content-range'),'bytes 30-80/'+audio.length)
  assert.deepEqual(Buffer.from(await res.arrayBuffer()),audio.subarray(30,81))
  const tail=await get(file,{headers:{range:'bytes=-70'}})
  assert.deepEqual(Buffer.from(await tail.arrayBuffer()),audio.subarray(-70))
  const invalid=await get(file,{headers:{range:'bytes='+audio.length+'-'}})
  assert.equal(invalid.status,416)
  assert.equal(invalid.headers.get('content-range'),'bytes */'+audio.length)
})

test('explicit local guide uses no credentials or cloud requests and respects exclusions',async t=>{
  let calls=0
  const {ask}=await preview(t,{getKey:async()=>{calls++;return ''}})
  const local=async text=>(await ask({text,focus:'S01',local:true})).json()
  const story=await local('讲讲这里')
  assert.equal(story.offline,true)
  assert.equal(story.reason,'local')
  assert.match(story.reply,/石磨/)
  const route=await local('推车先去牛岛，再去摩天轮，不要去豆腐坊')
  assert.equal(route.mode,'stroller')
  assert.deepEqual(route.stops,['F03','A04'])
  const suggested=await local('西门出发，带孩子玩一个小时，推荐路线')
  assert.ok(suggested.stops.length>0)
  assert.ok(suggested.stops.length<=5)
  assert.deepEqual((await local('怎么去管理用房')).stops,[])
  assert.equal(calls,0)
})

test('browser API rejects cross-origin requests, accidental credentials and oversized payloads',async t=>{
  let calls=0
  const {get,ask}=await preview(t,{getKey:async()=>{calls++;return ''}})
  const q={text:'讲讲豆腐坊',fallback:true}
  assert.equal((await get('/api/guide/status',{headers:{origin:'https://example.org'}})).status,403)
  assert.equal((await ask(q,{origin:'https://example.org'})).status,403)
  assert.equal((await ask(q,{'X-Park-Guide':'0'})).status,403)
  assert.equal((await ask(q,{'content-type':'text/plain'})).status,415)
  assert.equal((await ask({text:'sk-'+'z'.repeat(32)})).status,400)
  assert.equal((await ask({text:'z'.repeat(6000)})).status,413)
  assert.equal(calls,0)
  assert.equal((await ask({text:q.text})).status,503)
  assert.equal((await (await ask(q)).json()).reason,'offline')
})

test('mock provider receives public catalog only and gracefully falls back on failure',async t=>{
  const fixture='test-only-private-value'
  let upstream=200
  const {get,ask}=await preview(t,{getKey:async()=>fixture,send:async(url,options)=>{
    assert.equal(url,'https://api.deepseek.com/chat/completions')
    assert.equal(options.redirect,'error')
    assert.ok(!options.body.includes(fixture))
    for(const id of ['P20 ','C06 ','S07 '])assert.ok(!options.body.includes(id))
    if(upstream!==200)return new Response('hidden provider diagnostic',{status:upstream})
    const content=JSON.stringify({reply:'看入口的石磨。',stops:['S01','S07','S01','P20'],mode:'unsupported'})
    return Response.json({choices:[{message:{content}}]})
  }})
  const status=await get('/api/guide/status')
  assert.equal(status.headers.get('cache-control'),'no-store')
  const state=await status.json()
  assert.equal(state.configured,true)
  assert.ok(!JSON.stringify(state).includes(fixture))
  const q={text:'讲讲豆腐坊',focus:'S01',fallback:true}
  const live=await (await ask(q)).json()
  assert.equal(live.provider,'DeepSeek')
  assert.deepEqual(live.stops,['S01'])
  assert.equal(live.mode,'balanced')
  upstream=401
  const fallback=await (await ask(q)).json()
  assert.equal(fallback.reason,'auth')
  assert.equal(fallback.provider,'本地导览')
  assert.match(fallback.reply,/石磨/)
  assert.ok(!JSON.stringify(fallback).includes('diagnostic'))
  for(let i=0;i<10;i++)assert.equal((await ask(q)).status,200)
  assert.equal((await (await ask(q)).json()).reason,'busy')
  assert.equal((await (await ask({...q,local:true})).json()).reason,'local')
})
