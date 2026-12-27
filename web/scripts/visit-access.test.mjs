import test from 'node:test'
import assert from 'node:assert/strict'
import {request} from 'node:http'
import {createPureServer} from '../pure-server.mjs'
import {localNetworks} from '../visit-access.mjs'

const ip='127.0.0.1'
const network={name:'Field test',address:ip,netmask:'255.255.255.255'}
// Never follow redirects automatically. Connect only to loopback, even if
// a response advertises a different host. Do not log temporary tokens.
function send(port,path,{method='GET',headers={},body}={}){
  return new Promise((resolve,reject)=>{
    const req=request({host:ip,port,path,method,headers,agent:false},res=>{
      const chunks=[]
      res.on('data',chunk=>chunks.push(chunk))
      res.on('error',reject)
      res.on('end',()=>{
        const bytes=Buffer.concat(chunks)
        resolve({status:res.statusCode,headers:res.headers,bytes,
          json:()=>JSON.parse(bytes.toString('utf8'))})
      })
    })
    req.setTimeout(5000,()=>req.destroy(Error('Loopback test timed out')))
    req.on('error',reject)
    req.end(body)
  })
}

async function fixture(t){
  // Cloud requests are not part of this test, even for the desktop control.
  let cloudCalls=0
  const cloud=async()=>{cloudCalls++;throw Error('No cloud requests in visitor tests')}
  t.mock.method(globalThis,'fetch',cloud)
  const server=createPureServer({guide:{getKey:async()=>'',send:cloud},
    visitOptions:{port:0,networks:()=>[network]}})
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,ip,resolve))
  t.after(async()=>{
    await new Promise(done=>server.close(done))
    assert.equal(cloudCalls,0)
  })
  const port=server.address().port
  const origin='http://'+ip+':'+port
  const visit=(endpoint,params)=>send(port,'/api/visit/'+endpoint,params)
  const control=(endpoint,headers={})=>visit(endpoint,{method:'POST',headers:{
    origin,'x-park-visit':'1','x-park-address':ip,...headers
  }})
  async function open(){
    const res=await control('open')
    assert.equal(res.status,200)
    const state=res.json()
    assert.ok(state.publicBase)
    const u=new URL(state.publicBase)
    assert.ok(u.protocol==='http:'&&u.hostname===ip&&u.port&&Number(u.port)!==port)
    assert.ok(u.searchParams.get('pair')?.length>16)
    const guest=(path,options)=>send(Number(u.port),path,options)
    const pair=async(query='')=>{
      const response=await guest('/'+u.search+query)
      assert.equal(response.status,303)
      assert.equal(response.headers['cache-control'],'no-store')
      assert.equal(response.headers['referrer-policy'],'no-referrer')
      const cookie=response.headers['set-cookie']?.[0]||''
      assert.ok(cookie.startsWith('yl_visit=')&&cookie.includes('HttpOnly')&&cookie.includes('SameSite=Lax'))
      assert.ok(!response.headers.location.includes('pair='))
      return {cookie:cookie.split(';')[0],location:response.headers.location}
    }
    return {guest,pair,u,expiresAt:state.expiresAt}
  }
  return {visit,control,origin,open}
}

test('only eligible physical private IPv4 interfaces are offered by default',()=>{
  const nic=(address,internal=false)=>[{address,internal,family:'IPv4',netmask:'255.255.255.0'}]
  const results=localNetworks({
    WiFi:nic('192.168.1.12'),Ethernet:nic('172.30.2.1'),internal:nic('10.1.0.3',true),
    docker:nic('172.17.0.1'),Tailscale:nic('10.0.0.7'),Loopback:nic(ip,true),
    vEthernet:nic('192.168.11.1'),external:nic('198.51.100.1'),other:nic('172.32.0.2')
  })
  assert.deepEqual(results.map(r=>r.name),['WiFi','Ethernet'])
})

test('desktop controls start closed and require an allowed interface and same-origin opt-in',async t=>{
  const {visit,control,origin}=await fixture(t)
  const initial=await visit('access')
  assert.equal(initial.status,200)
  assert.equal(initial.headers['cache-control'],'no-store')
  const state=initial.json()
  assert.ok(!state.guest&&!state.publicBase&&!state.expiresAt)
  assert.deepEqual(state.networks,[{name:network.name,address:ip}])
  assert.equal((await visit('open')).status,403)
  assert.equal((await visit('access',{headers:{host:'example.invalid'}})).status,403)
  assert.equal((await control('open',{'x-park-visit':'0'})).status,403)
  assert.equal((await control('open',{origin:'https://example.invalid'})).status,403)
  assert.equal((await control('open',{'sec-fetch-site':'cross-site'})).status,403)
  assert.equal((await visit('open',{method:'POST',headers:{origin}})).status,403)
  assert.equal((await control('open',{'x-park-address':'192.0.2.1'})).status,400)
  assert.ok(!(await visit('access')).json().publicBase)
})

test('pairing exchanges the invite for a cookie and preserves only the requested destination',async t=>{
  const {open}=await fixture(t)
  const {guest,pair,u}=await open()
  for(const path of ['/','/api/visit/access','/api/guide/status','/field/audio/S01.mp3','/vr/onsite.js','/?pair=wrong']){
    assert.equal((await guest(path)).status,403)
  }
  assert.equal((await guest('/'+u.search,{method:'POST'})).status,403)
  assert.equal((await guest('/vr/site.json'+u.search)).status,403)
  const p=await pair('&checkin=S01')
  assert.ok(p.location==='/?checkin=S01')
  const s=await pair('&shared=1&tour=S01%2CS02&mode=balanced&voice=1&gate=GATE_NORTH')
  const route=new URL(s.location,u.origin)
  assert.ok(route.origin===u.origin&&route.searchParams.get('tour')==='S01,S02'&&route.searchParams.get('shared')==='1')
  const headers={cookie:p.cookie}
  const page=await guest(p.location,{headers})
  assert.equal(page.status,200)
  assert.ok(page.bytes.toString().includes('/vr/onsite.js'))
  const state=(await guest('/api/visit/access',{headers})).json()
  assert.ok(state.guest&&!state.networks&&state.publicBase===u.href)
  assert.equal((await guest('/',{headers:{...headers,host:'example.invalid'}})).status,403)
})

test('guest can read mobile UI, public stops and narration, but cannot open admin or full model routes',async t=>{
  const {guest,pair,u}=await (await fixture(t)).open()
  const {cookie}=await pair()
  for(const path of ['/','/vr/onsite.html','/vr/onsite.js','/vr/onsite.css','/vr/site.json','/vr/style.css',
    '/vr/visitor.css','/vr/journey.css','/vr/guide-memory.css','/vr/field-link.css','/vr/explore.css',
    '/vr/jsQR.js','/field/stories.json','/field/source/tofu.jpg']){
    assert.equal((await guest(path,{headers:{cookie},method:'HEAD'})).status,200,path)
  }
  const audio=await guest('/field/audio/S01.mp3',{headers:{cookie,range:'bytes=0-48'}})
  assert.equal(audio.status,206)
  assert.equal(audio.bytes.length,49)
  assert.equal(audio.headers['content-type'],'audio/mpeg')
  for(const path of ['/pure.html','/vr/guide.js','/vr/tiles/overview.gsz','/vr/yanxue-sync','/vr/rooms/workshops.glb',
    '/tour-agent.mjs','/api/visit/open','/api/visit/close','/draco/draco_decoder.js']){
    assert.equal((await guest(path,{headers:{cookie}})).status,403,path)
  }
  assert.equal((await guest('/field/unknown.json',{headers:{cookie}})).status,404)
  assert.equal((await guest('/api/visit/close',{method:'POST',headers:{cookie,origin:u.origin,'x-park-visit':'1'}})).status,403)
  assert.equal((await guest('/',{headers:{cookie}})).status,200)
})

test('the mobile guide stays local even with a request for online service',async t=>{
  const {guest,pair,u}=await (await fixture(t)).open()
  const {cookie}=await pair()
  const state=await guest('/api/guide/status',{headers:{cookie}})
  assert.equal(state.status,200)
  assert.ok(state.json().configured===false)
  const ask=(overrides={})=>guest('/api/guide/ask',{method:'POST',headers:{
    cookie,origin:u.origin,'x-park-guide':'1','content-type':'application/json',...overrides},
    body:JSON.stringify({focus:'S01',text:'讲讲这里',local:false,fallback:false})})
  assert.equal((await ask({origin:'https://example.invalid'})).status,403)
  assert.equal((await ask({'x-park-guide':'0'})).status,403)
  const result=await ask()
  assert.equal(result.status,200)
  const answer=result.json()
  assert.ok(answer.offline===true&&answer.reason==='local'&&answer.reply.includes('石磨'))
})

test('a phone can send a published spot explicitly, readable only on the desktop for two minutes',async t=>{
  const {open,visit,control}=await fixture(t)
  const {guest,pair,u}=await open()
  const {cookie}=await pair()
  const post=(id,extras={})=>guest('/api/visit/point',{method:'POST',headers:{
    cookie,origin:u.origin,'x-park-visit':'1','x-park-point':id,...extras
  }})
  const read=async()=> (await visit('point')).json()
  assert.deepEqual(await read(),{active:true,point:null})
  assert.equal((await post('constructor')).status,403)
  assert.equal((await post('S01',{cookie:''})).status,403)
  assert.equal((await post('S01',{origin:'https://example.invalid'})).status,403)
  assert.equal((await post('S01')).status,200)
  assert.equal((await guest('/api/visit/point',{headers:{cookie}})).status,403)
  assert.deepEqual(await read(),{active:true,point:'S01'})
  assert.equal((await post('S02')).status,200)
  assert.deepEqual(await read(),{active:true,point:'S02'})
  const later=Date.now()+120001
  t.mock.method(Date,'now',()=>later)
  assert.deepEqual(await read(),{active:true,point:null})
  await control('close')
  assert.deepEqual(await read(),{active:false,point:null})
})

test('expired invitations and session cookies are denied before the timer runs',async t=>{
  const {open}=await fixture(t)
  const {guest,pair,u,expiresAt}=await open()
  const {cookie}=await pair()
  const remaining=expiresAt-Date.now()
  assert.ok(remaining>7_100_000&&remaining<=7_200_000)
  t.mock.method(Date,'now',()=>expiresAt+1)
  assert.equal((await guest('/'+u.search)).status,403)
  assert.equal((await guest('/',{headers:{cookie}})).status,403)
  assert.equal((await guest('/api/visit/access',{headers:{cookie}})).status,403)
})

test('close is idempotent and reopening invalidates the previous invite and cookie',async t=>{
  const {open,visit,control}=await fixture(t)
  const original=await open()
  const first=await original.pair()
  const duplicate=await open()
  assert.ok(original.u.href===duplicate.u.href)
  assert.equal((await control('close')).status,200)
  assert.ok(!(await visit('access')).json().publicBase)
  assert.equal((await control('close')).status,200)
  const next=await open()
  assert.ok(next.u.search!==original.u.search)
  assert.equal((await next.guest('/'+original.u.search)).status,403)
  assert.equal((await next.guest('/',{headers:{cookie:first.cookie}})).status,403)
  const fresh=await next.pair()
  assert.equal((await next.guest('/',{headers:{cookie:fresh.cookie}})).status,200)
})
