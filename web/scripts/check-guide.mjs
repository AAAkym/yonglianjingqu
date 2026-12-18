// Run one browser at a time. --online explicitly exercises the configured DeepSeek key.
import {spawnSync} from 'node:child_process'
import {createMeshServer} from '../server.mjs'
import {chromium} from 'playwright'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
const file=fileURLToPath(import.meta.url)
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const cases=["street","atlas","trip","services","scan","access","notice","pairing","walkthrough","exhibits","physics","guide","fallback","continuity","small"]
const args=process.argv.slice(2),one=args[0]==='--case'?args[1]:null
if(!one){
 const names=args.filter(a=>a!=='--online')
 if(!names.length&&!args.length)names.push(...cases)
 if(args.includes('--online'))names.push('online')
 const results=[]
 for(const name of names){
  if(!cases.includes(name)&&!(name==='online'&&args.includes('--online')))throw Error('Unknown scenario '+name)
  const start=Date.now()
  const run=spawnSync(process.execPath,[file,'--case',name],{stdio:'inherit',timeout:280000,windowsHide:true})
  results.push({scenario:name,seconds:Math.round((Date.now()-start)/100)/10,pass:run.status===0})
 }
 console.table(results)
 process.exit(results.every(r=>r.pass)?0:1)
}
mkdirSync('.qa',{recursive:true})
const server=createMeshServer({visitOptions:{networks:()=>[{name:'现场测试网络',address:'127.0.0.1',netmask:'255.0.0.0'}],port:0}})
const executablePath=process.env.PARK_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync)
const b=await chromium.launch({executablePath,headless:true,args:['--disable-background-networking','--disable-extensions','--mute-audio','--enable-unsafe-swiftshader','--renderer-process-limit=2','--disk-cache-size=80000000']})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const origin='http://127.0.0.1:'+server.address().port
const p=await b.newPage({viewport:{width:1280,height:820}})
const errors=[];const glb=[]
p.on('pageerror',e=>{console.log(e.message.slice(0,240),e.stack?.slice(0,420));errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!m.text().includes('WebGL'))console.log(m.type(),m.text().slice(0,180))})
p.on('request',req=>{if(req.url().endsWith('.glb'))glb.push(req.url().split('/').pop())})
p.on('requestfailed',req=>console.log('failed',req.url().slice(0,120),req.failure()?.errorText))
p.setDefaultTimeout(18000)
const screenshot=async name=>{await p.waitForTimeout(400);await p.screenshot({path:'.qa/'+name+'.jpg',quality:85,timeout:18000})}
const go=async a=>p.locator('[data-go="'+a+'"]:visible').first().click()
const sheet=()=>p.locator('#yl-sheet').innerText()
const state=()=>p.evaluate(()=>parkGuide.state)
const open=async path=>{await p.goto(origin+path,{waitUntil:'domcontentloaded'});await p.waitForSelector('#journal:not([hidden])')}
try{

console.log('→',one)
const started=Date.now()
const tests={
  async continuity(){
    await p.setViewportSize({width:390,height:850})
    await open('/p/S01');await go('confirm:S01');await go('close');await go('near');await go('street')
    await go('clock');await p.fill('#yl-limit','100');await p.selectOption('#yl-return','GATE_NORTH');await go('saveTime')
    const original=await state()
    await go('close');await go('search');await p.fill('#yl-search','S03');await go('detail:S03');await go('to:S03')
    assert.match(await sheet(),/替换当前路线/);await go('close')
    assert.deepEqual(await state(),original)
    await go('near');await go('near:卫生间');await go('first:WC03')
    const inserted=await state()
    assert.equal(inserted.deadline,original.deadline);assert.equal(inserted.exit,'GATE_NORTH')
    assert.deepEqual(inserted.stops,['WC03','S02','S09'])
    await go('clear');assert.deepEqual((await state()).stops,[])
    await go('restoreTrip');assert.deepEqual(await state(),inserted)
    await go('close');await go('scan');await p.fill('#yl-id','P20');await p.press('#yl-id','Enter')
    assert.deepEqual(await state(),inserted)
    await p.fill('#yl-id','S02');await p.press('#yl-id','Enter');await go('detail:S02')
    assert.deepEqual(await state(),inserted)
    await go('close');await go('trip');await go('studies');await go('study:1')
    for(const f of await p.locator('#yl-sheet select').all())await f.selectOption({index:1})
    await go('verifyStudy');await go('adoptStudy')
    const fixed=await state()
    await go('close');await go('search');await p.fill('#yl-search','S03')
    await go('detail:S03');await go('fav:S03');await go('close');await go('near');await go('favorites');await go('favTrip')
    assert.deepEqual(await state(),fixed)
    assert.equal(glb.length,0)
  },
  async small(){
    await p.setViewportSize({width:320,height:610})
    await open('/map');await screenshot('small')
    for(const sel of ['#yl-filters','.yl-top','.yl-rail']){
      const bounds=await p.locator(sel).boundingBox()
      assert.ok(bounds.x>=0&&bounds.x+bounds.width<=321,sel+' must fit')
    }
    await go('scan');await go('check:S01');await go('confirm:S01')
    await screenshot('smallDetail')
    await go('close');await go('near');await go('street')
    await screenshot('smallTrip')
    await go('route');await screenshot('smallRoute');await go('trip');await go('share')
    await p.waitForSelector('.fl-qr');await go('download');await go('close')
    assert.equal(glb.length,0)
  },
  async fallback(){
    await open('/p/S01');await go('confirm:S01');await go('close')
    await go('near');await go('street');await go('route')
    const original=await state()
    await go('mesh')
    await p.waitForFunction(()=>parkGuide.app?.engine.frames>6,null,{timeout:120000})
    await p.evaluate(()=>{
      const gl=parkGuide.app.engine.renderer.getContext()
      window.lostExtension=gl.getExtension('WEBGL_lose_context')
      if(!window.lostExtension)throw Error('本浏览器不支持主动丢失上下文测试')
      window.lostExtension.loseContext()
    })
    await p.waitForFunction(()=>parkGuide.graphicsLost&&parkGuide.surface==='map')
    await screenshot('fallback')
    await go('trip');assert.match(await sheet(),/酒坊/);assert.deepEqual(await state(),original)
    await p.evaluate(()=>window.lostExtension.restoreContext())
    await p.waitForFunction(()=>!parkGuide.graphicsLost)
    const frame=await p.evaluate(()=>parkGuide.app.engine.frames)
    await go('mesh')
    await p.waitForFunction(old=>parkGuide.app.engine.frames>old+3,frame,{timeout:50000})
    assert.deepEqual(await state(),original)
  },
  async street(){
    await p.setViewportSize({width:393,height:852})
    await open('/p/S01')
    await screenshot('scan')
    console.log(await sheet())
    await go('confirm:S01')
    assert.equal((await state()).start,'S01')
    await go('sound:S01');await p.waitForFunction(()=>parkGuide.player.currentTime>.06)
    await go('sound:S01');assert.ok(await p.evaluate(()=>parkGuide.player.paused))
    await screenshot('detail')
    await go('close');await go('near');await go('street')
    console.log(await state(),await sheet())
    await screenshot('trip')
    await go('route');await screenshot('route')
    assert.equal(glb.length,0)
    await go('scan');await p.fill('#yl-id','S02');await p.press('#yl-id','Enter');await go('confirm:S02')
    assert.deepEqual((await state()).stops,['S09'])
    await go('close');await go('scan');await p.fill('#yl-id','S09');await p.press('#yl-id','Enter');await go('confirm:S09')
    assert.equal((await state()).stops.length,0)
    await p.reload();await p.waitForTimeout(800);assert.equal((await state()).start,'S09')
    await p.setViewportSize({width:1360,height:850})
    await open('/map');await go('search');await p.fill('#yl-search','S01');await go('detail:S01');await screenshot('pc')
    console.log('errors',errors,glb)
  },
  async atlas(){
    await p.setViewportSize({width:390,height:844})
    await open('/map')
    await screenshot('mapA')
    await p.locator('[data-zone="作坊街"]').first().click()
    await screenshot('mapB')
    await go('layer');await screenshot('mapC')
    await go('layer');await go('scan');await go('check:S01');await go('confirm:S01')
    await screenshot('mapD')
    await go('close');await go('near');await go('street')
    await screenshot('mapE')
    const visible=await p.evaluate(()=>{
    const g=parkGuide, pts=g.atlas.lastLine.map(x=>g.atlas.map.latLngToContainerPoint(x).y)
    return {first:Math.min(...pts),last:Math.max(...pts),top:g.sheet.getBoundingClientRect().top}
    })
    assert.ok(visible.first>70&&visible.last<visible.top);assert.equal(glb.length,0)
    await go('route')
    await screenshot('mapF')
    await go('filter:wc');await screenshot('mapG')
    await p.setViewportSize({width:1340,height:810})
    await go('filter:all');await go('trip');await go('clear');await go('close');await go('all')
    await screenshot('mapH')
    console.log('js errors',errors,glb)
  },
  async trip(){
    await p.setViewportSize({width:393,height:852})
    await open('/p/S01');await go('confirm:S01');await go('close');await go('trip');await go('plan')
    await p.fill('#yl-prompt','2 大 2 小，45 分钟，推婴儿车，回北门');await go('readPlan')
    assert.equal(await p.inputValue('#yl-people'),'4');await screenshot('planning');await go('calculate');await screenshot('propose')
    assert.match(await sheet(),/4 人/);assert.match(await sheet(),/5 分钟缓冲/);
      const fit=await p.evaluate(()=>{const a=parkGuide.atlas,top=parkGuide.sheet.getBoundingClientRect().top
        return a.lastLine.every(pt=>{const y=a.map.latLngToContainerPoint(pt).y;return y>65&&y<top})})
      assert.ok(fit,'确保全段路线可见')
    await go('adopt');console.log('adopt',await state());await go('clock');await p.fill('#yl-limit','5');await go('saveTime');await screenshot('late');await go('shorter');await go('trimAccept')
    await go('studies');await go('study:1');await screenshot('study')
    for(const s of await p.locator('#yl-sheet select').all())await s.selectOption({index:1})
    await go('verifyStudy');await screenshot('studyready');await go('adoptStudy')
    assert.deepEqual((await state()).stops,['GATE_NORTH','F01','G08','F01','P03','G01','F02'])
    await go('studies');await go('study:2');assert.equal(await p.locator('[data-go=verifyStudy]').count(),0)
    await go('studies');await go('study:7')
    for(const s of await p.locator('#yl-sheet select').all())await s.selectOption({index:1})
    await go('verifyStudy');await go('adoptStudy')
    assert.equal((await state()).stops.length,9)
    await go('clear');await go('close');await go('talk')
    await p.fill('#yl-question','带娃45分钟，带着婴儿车想去戏楼');await p.press('#yl-question','Enter')
    await p.waitForFunction(()=>!parkGuide.guide.waiting)
    assert.match(await sheet(),/永联戏楼/)
    
  },
  async services(){
    await p.setViewportSize({width:390,height:844});await open('/map')
    await screenshot('all');await go('filter:wc');await screenshot('wc')
    await go('scan');await p.fill('#yl-id','S01');await p.press('#yl-id','Enter')
    await go('confirm:S01');await go('close');await go('near');await go('near:卫生间');await screenshot('nearwc')
    await go('to:WC03');assert.deepEqual((await state()).stops,['WC03']);await go('route');await screenshot('goWC');await go('shots');await screenshot('shots');await go('fav:S01')
    await go('favorites');console.log(await sheet());await go('close');await go('trip');await go('clear')
    await go('street');await screenshot('trip2');console.log('state',await state(),errors)
    
  },
  async scan(){
    await p.setViewportSize({width:390,height:844})
    await open('/p/S01')
    await go('gallery:S01');await screenshot('galleryReal')
    await go('frame:2');await screenshot('galleryModel')
    await go('dismissPicture');await go('confirm:S01')
    await go('sign:S01')
    await p.waitForSelector('.fl-qr')
    const dl=p.waitForEvent('download')
    await go('download')
    const codeFile=await dl
    await codeFile.saveAs('.qa/qr-checkin.png')
    await go('close');await go('scan')
    await p.locator('#yl-sheet input[type=file]').last().setInputFiles('.qa/qr-checkin.png')
    await p.waitForSelector('[data-view=confirm]')
    assert.match(await sheet(),/豆腐坊/)
    await screenshot('qrpass')
    await go('close');await go('search')
    await p.fill('#yl-search','S02');await go('detail:S02')
    await go('sign:S02');await go('sceneCode:S02');await p.waitForFunction(()=>parkGuide.card?.scene)
    assert.match(await p.evaluate(()=>parkGuide.card.url),/view\/S02$/)
    await screenshot('scenecode');const d2=p.waitForEvent('download')
    await go('download');await (await d2).saveAs('.qa/qr-scene.png')
    await go('close');await go('scan')
    await p.locator('#yl-sheet input[type=file]').last().setInputFiles('.qa/qr-scene.png')
    await p.waitForFunction(()=>parkGuide.surface==='mesh'&&parkGuide.app?.engine.frames>4,null,{timeout:120000})
    assert.equal(await p.evaluate(()=>parkGuide.focus),'S02')
    assert.equal((await state()).start,'S01')
    await screenshot('qr3d')
    console.log('二维码回读通过',errors,glb.length)
  },
  async access(){
    await p.setViewportSize({width:390,height:844})
    await open('/p/S01');await go('confirm:S01');await go('close');await go('near');await go('street');await go('route')
    const operator=await b.newPage({viewport:{width:1120,height:800}})
    operator.on('pageerror',e=>errors.push(e.message))
    await operator.goto(origin+'/?manage=1')
    const act=async a=>operator.locator('[data-go="'+a+'"]:visible').first().click({timeout:7500})
    const change=async k=>{await act('roadToggle:'+k);await act('commitRoad');await operator.waitForSelector('[data-view=roads]')}
    await act('roadKind:roads')
    const key='WORKSHOP_TOFU_DOOR~WORKSHOP_WINE_DOOR'
    await operator.fill('#yl-road-find','豆腐坊')
    await operator.screenshot({path:'.qa/operator.jpg',quality:86})
    await change(key)
    await p.waitForFunction(()=>parkGuide.paths.barriers.size===1,null,{timeout:8000})
    assert.ok(await p.evaluate(()=>parkGuide.paths.trace('S01',['S02']).meters>47))
    await screenshot('roadnew')
    await act('roadKind:places');await change('S02')
    await p.waitForFunction(()=>parkGuide.paths.unavailable.has('S02'),null,{timeout:8000})
    await go('trip');assert.match(await sheet(),/暂时不通/)
    await change('S02')
    await act('roadKind:roads');await change(key)
    await p.waitForFunction(()=>parkGuide.paths.unavailable.size===0&&parkGuide.paths.barriers.size===0,null,{timeout:12000})
    assert.equal(await p.evaluate(()=>parkGuide.paths.trace('S01',['S02']).meters),47)
    await go('share');await p.waitForSelector('.fl-qr')
    const qr=await p.evaluate(()=>parkGuide.card.url)
    await screenshot('code')
    await operator.goto(qr);await operator.waitForSelector('[data-view=invite]');await act('import')
    await operator.waitForSelector('[data-view=trip]');assert.deepEqual(await operator.evaluate(()=>parkGuide.state.stops),['S02','S09'])
    await go('revoke');await operator.goto(qr);await operator.waitForSelector('[data-view=invalid]')
    console.log('revoked',await operator.locator('#yl-sheet h2').innerText(),errors)
    await operator.close()
  },
  async notice(){
    await p.setViewportSize({width:390,height:844})
    await open('/p/S01');await go('confirm:S01');await go('close');await go('near');await go('street');await go('route')
    const operator=await b.newPage({viewport:{width:1120,height:800}})
    operator.on('pageerror',e=>errors.push(e.message))
    await operator.goto(origin+'/?manage=1')
    const act=async a=>operator.locator('[data-go="'+a+'"]:visible').first().click({timeout:7500})
    const change=async k=>{await act('roadToggle:'+k);await act('commitRoad');await operator.waitForSelector('[data-view=roads]')}
    
    await act('notice');await operator.selectOption('#yl-event-id','S09');await operator.selectOption('#yl-event-status','cancel')
    await operator.fill('#yl-event-at',new Date(Date.now()+9*3600000).toISOString().slice(0,16))
    await operator.selectOption('#yl-event-source','sign')
    await act('prepareEvent');await act('commitRoad')
    await operator.waitForSelector('[data-view=roads]')
    await p.waitForFunction(()=>parkGuide.paths.notices.has('S09'),null,{timeout:9000})
    await go('trip');assert.match(await sheet(),/本场取消/);assert.deepEqual((await state()).stops,['S02','S09'])
    await screenshot('programTest')
    await go('close');await go('talk')
    await p.fill('#yl-question','戏楼今天有演出吗');await p.press('#yl-question','Enter')
    await p.waitForFunction(()=>!parkGuide.guide.waiting&&parkGuide.guide.items.length>0)
    assert.match(await sheet(),/本场取消/)
    await act('withdraw:S09');await act('commitRoad');await p.waitForFunction(()=>!parkGuide.paths.notices.has('S09'),null,{timeout:9000})
    console.log('场次临时取消、问答取数、撤销，路线未变',errors)
    
  },
  async pairing(){
    await open('/p/S01');await go('confirm:S01');await go('sign:S01');await go('pairCode');await go('activate:127.0.0.1')
    await p.waitForSelector('[data-view=code]')
    const phone=await b.newPage({viewport:{width:390,height:844}})
    phone.on('pageerror',e=>{console.log('phone',e.message);errors.push(e.message)})
    phone.on('console',m=>{if(m.type()==='error')console.log('phone-error',m.text().slice(0,100))})
    phone.on('response',r=>{if(r.status()>=400)console.log('bad',r.status(),new URL(r.url()).pathname)})
    const take=async a=>phone.locator('[data-go="'+a+'"]:visible').first().click({timeout:7700})
    const url=await p.evaluate(()=>parkGuide.card.url)
    assert.match(url,/pair=/)
    const address=new URL(url).origin
    assert.equal((await fetch(address+'/app.js')).status,403)
    await phone.goto(url,{waitUntil:'domcontentloaded'})
    await take('confirm:S01');await take('sendPoint:S01')
    await go('close');await go('scan');await go('pair');await go('receive');await p.waitForSelector('[data-view=receive]')
    assert.equal(await p.innerText('#yl-sheet h2'),'豆腐坊')
    await go('close');await go('near');await go('street');await go('share');await p.waitForSelector('[data-view=code]')
    const share=await p.evaluate(()=>parkGuide.card.url)
    await phone.goto(share);await take('import');await phone.waitForSelector('[data-view=trip]')
    console.log('guest',await phone.evaluate(()=>[parkGuide.connections.info.guest,parkGuide.state.start,parkGuide.state.stops,parkGuide.guide.available,parkGuide.book.size]))
    await take('close');await take('talk');await phone.fill('#yl-question','找附近洗手间');await phone.press('#yl-question','Enter');await phone.waitForSelector('[data-view=near]')
    const guest=await phone.evaluate(async()=>{const r=await fetch('/api/park/access',{method:'POST',body:'{}',headers:{'Content-Type':'application/json','x-park-guide':'1'}});return [r.status,parkGuide.guide.items.at(-1).action.id]})
    assert.deepEqual(guest,[403,'WC03'])
    await take('detail:WC03');await take('view:WC03')
    await phone.waitForFunction(()=>parkGuide.app?.engine.frames>12||parkGuide.app?.engine.errors.length,null,{timeout:95000})
    await phone.screenshot({path:'.qa/phone.jpg',quality:88})
    assert.deepEqual(await phone.evaluate(()=>[parkGuide.app.engine.models.length,parkGuide.app.engine.errors]),[5,[]])
    await phone.close()
    await go('close');await go('scan');await go('pair');await go('deactivate');await p.waitForSelector('[data-view=scan]')
    assert.equal(await p.evaluate(()=>parkGuide.connections.info.publicBase),null)
  },
  async walkthrough(){
    await p.setViewportSize({width:1120,height:700})
    await open('/p/S01');await go('confirm:S01');await go('view:S01')
    await p.waitForFunction(()=>window.__YONGLIAN_APP__?.getState().ready&&parkGuide.surface==='mesh',null,{timeout:150000})
    console.log('loaded',glb,await p.evaluate(()=>[parkGuide.app.engine.gpu,parkGuide.app.engine.plaques.size,parkGuide.app.engine.errors]))
    await screenshot('mesh1');assert.equal(await p.evaluate(()=>parkGuide.app.engine.models.length),5); assert.ok(await p.evaluate(()=>parkGuide.app.engine.plaques.size>=3))
    
    await go('detail:S01');await go('inside:S01')
    await p.waitForFunction(()=>parkGuide.app.walk.still,null,{timeout:75000})
    await screenshot('inside');await go('endMoment')
    await go('near');await go('street');await go('route');await go('lead');await p.waitForTimeout(1000)
    await screenshot('walk2')
    await go('pauseWalk');await go('resumeWalk')
    for(const id of ['S02','S09']){
     const status=await p.evaluate(()=>{
      const g=parkGuide,w=g.app.walk
      let n=0
      while(w.autowalk&&w.mission&&n++<30000)w.guide(1/60)
      return [g.previewEnd,n,w.start,w.mission?.detours,w.mission?.remaining,w.mission?.targets?.[0]?.point]
     })
     assert.equal(status[0],id);assert.equal((await state()).stops[0],id)
     await screenshot('stop'+id)
     await go('scan');await p.fill('#yl-id',id);await p.press('#yl-id','Enter');await go('confirm:'+id)
     await go('view:'+id);await screenshot('room'+id)
     if(id==='S02'){
      await go('detail:S02');await go('inside:S02')
      await p.waitForFunction(()=>parkGuide.app.walk.still,null,{timeout:75000});await screenshot('wine');await go('endMoment')
      await go('trip');await go('route');await go('lead')
     }
    }
    assert.equal((await state()).start,'S09');assert.deepEqual((await state()).stops,[])
    
  },
  async exhibits(){
    await p.setViewportSize({width:1240,height:786});await open('/')
    p.setDefaultTimeout(22000)
    await p.waitForFunction(()=>parkGuide.app?.engine.frames>9&&parkGuide.surface==='mesh',null,{timeout:120000})
    console.log('model',await p.evaluate(()=>[parkGuide.app.engine.craftBoards,parkGuide.app.engine.galleryAdjusted,[...parkGuide.app.engine.plaques.keys()],parkGuide.app.engine.frames]))
    assert.deepEqual(await p.evaluate(()=>[parkGuide.app.engine.craftBoards,parkGuide.app.engine.galleryAdjusted,parkGuide.app.engine.plaques.size]),[4,4,8])
    await screenshot('intro3d')
    await go('intro');await screenshot('intro3d2');await go('lesson:S01')
    for(const id of ['S01','S02','S09']){
     for(let step=0;step<3;step++){
       if(step)await go('moment:'+step)
       await p.waitForFunction(([id,step])=>parkGuide.moment?.id===id&&parkGuide.moment.step===step&&parkGuide.app.walk.still,[id,step],{timeout:65000})
       await screenshot('craft'+id+step)
     }
     await go('nextCraft:'+id)
    }
    console.log('end',await p.evaluate(()=>[parkGuide.current,parkGuide.state.start,parkGuide.app.engine.errors]),errors)
    await go('close');await go('search');await p.fill('#yl-search','S02');await go('detail:S02');await go('view:S02');await screenshot('signs2')
    await p.setViewportSize({width:390,height:844});await go('lesson:S02')
    await p.waitForFunction(()=>parkGuide.moment&&parkGuide.app.walk.still,null,{timeout:65000})
    await screenshot('craftmobile');assert.equal((await state()).confirmed,false)
    
  },
  async physics(){
    await p.setViewportSize({width:1230,height:780});await open('/')
    await p.waitForFunction(()=>parkGuide.app?.engine.frames>10,null,{timeout:95000})
    await screenshot('shadow')
    await go('search');await p.fill('#yl-search','S02');await go('detail:S02');await go('view:S02')
    await screenshot('shop2')
    await p.mouse.click(616,331);await p.waitForTimeout(400)
    console.log('pick',await p.evaluate(()=>[parkGuide.current,parkGuide.focus,parkGuide.app.engine.galleryAdjusted]))
    assert.equal(await p.evaluate(()=>parkGuide.current==='place'&&parkGuide.focus==='S02'),true)
    await go('close')
    await go('walk');await p.waitForTimeout(440)
    console.log('walk',await p.evaluate(()=>[parkGuide.app.walk.mode,parkGuide.app.walk.start]))
    assert.deepEqual(await p.evaluate(()=>[parkGuide.app.walk.mode,parkGuide.app.walk.start]),['fp','WORKSHOP_WINE_DOOR']);await screenshot('walkdoor')
    
    await p.evaluate(()=>parkGuide.mesh('S02','inside'))
    await p.waitForFunction(()=>parkGuide.app.walk.still,null,{timeout:95000})
    await screenshot('galleryin')
    console.log('errors',await p.evaluate(()=>parkGuide.app.engine.errors))
    
    const report=await p.evaluate(async()=>{
     const g=parkGuide,e=g.app.engine,park=e.park,w=g.app.walk
     g.surfaceMode('map')
     const landings=Object.fromEntries(Object.values(park.nodes).map(n=>[n.id,e.ground.landing(n)]))
     const missing=Object.keys(landings).filter(k=>!landings[k])
     const failures=[],bypass=[]
     let n=0
     for(const edges of Object.values(park.adj))for(const edge of edges){
       const {from,to}=edge
       n++
       if(!landings[from]||!landings[to])continue
       w.stop();w.teleport(from)
       const route={start:from,stops:[to],nodes:[from,to],edges:[edge],mode:'balanced',meters:edge.length_m}
       if(!w.follow(route,true,false)){failures.push([from,to,'start']);continue}
       const m=w.mission
       let i=0
       while(w.autowalk&&w.mission&&++i<20000)w.guide(1/60)
       if(m.detours)bypass.push([from,to,m.detours])
       if(w.mission)failures.push([from,to,i,m.remaining,m.detours])
       if(n%8===0)await new Promise(r=>setTimeout(r,1))
     }
     return {n,missing,failures,bypass,storage:e.ground.storage,landings:Object.keys(landings).length}
    })
    writeFileSync('.qa/physics.json',JSON.stringify(report,null,2))
    console.log(report.n,report.missing,'failed',report.failures.length,report.failures.slice(0,12),report.bypass.length)
    assert.equal(report.n,246);assert.deepEqual(report.missing,[]);assert.deepEqual(report.failures,[])
  },
  async guide(){
    await p.setViewportSize({width:390,height:844})
    await open('/p/S01');await go('confirm:S01');await go('close');await go('talk')
    const ask=async q=>{
     await p.fill('#yl-question',q);await p.press('#yl-question','Enter')
     await p.waitForFunction(()=>!parkGuide.guide.waiting,null,{timeout:75000})
     const t=await p.evaluate(()=>parkGuide.guide.items.at(-1))
     console.log(q,t.method,t.provider,t.action?.type,t.action?.id)
     return t
    }
    await screenshot('talk')
    await go('preferences');await p.selectOption('#yl-mode','stroller');await p.check('#yl-keep');await go('savePrefs')
    await ask('介绍一下豆腐坊');await screenshot('answer')
    await ask('找附近洗手间');console.log('panel',await p.evaluate(()=>parkGuide.current))
    await go('close');await go('talk')
    await ask('带我去戏楼');await screenshot('invite')
    assert.equal((await state()).stops.length,0)
    await go('import');assert.deepEqual((await state()).stops,['S09'])
    await p.reload();await p.waitForSelector('#journal nav')
    await go('talk');assert.equal(await p.evaluate(()=>parkGuide.guide.memo.turns.length),3);await go('forget');await go('preferences');await go('forgetAll')
    
    assert.equal(await p.evaluate(()=>parkGuide.guide.memo.turns.length),0)
     const need=await ask('园里有母婴室吗');assert.equal(need.action.id,'N_INFO')
     const tour=await ask('带我看看酒坊的封坛')
     assert.equal(tour.action.type,'craft')
     await p.waitForFunction(()=>parkGuide.moment?.id==='S02'&&parkGuide.moment?.step===2&&parkGuide.app.walk.still,null,{timeout:90000})
     assert.equal((await state()).start,'S01');assert.deepEqual((await state()).stops,['S09'])
     await screenshot('agentJar')
  },
  async online(){
    await p.setViewportSize({width:390,height:844})
    await open('/p/S01');await go('confirm:S01');await go('close');await go('talk')
    const ask=async q=>{
     await p.fill('#yl-question',q);await p.press('#yl-question','Enter')
     await p.waitForFunction(()=>!parkGuide.guide.waiting,null,{timeout:75000})
     const t=await p.evaluate(()=>parkGuide.guide.items.at(-1))
     console.log(q,t.method,t.provider,t.action?.type,t.action?.id)
     return t
    }
    await screenshot('talk')
    await go('preferences');await p.selectOption('#yl-mode','stroller');await p.check('#yl-keep');await go('savePrefs')
    await ask('介绍一下豆腐坊');await screenshot('answer')
    await ask('找附近洗手间');console.log('panel',await p.evaluate(()=>parkGuide.current))
    await go('close');await go('talk')
    await ask('带我去戏楼');await screenshot('invite')
    assert.equal((await state()).stops.length,0)
    await go('import');assert.deepEqual((await state()).stops,['S09'])
    await p.reload();await p.waitForSelector('#journal nav')
    await go('talk');console.log('memory',await p.evaluate(()=>parkGuide.guide.memo.turns.length));await go('forget');await go('preferences');await go('forgetAll')
    await go('connection');await go('online')
    const reply=await ask('我现在想直接跳转到酒坊内部')
     assert.equal(reply.provider,'DeepSeek');assert.equal(reply.action.type,'inside')
     assert.equal(reply.action.id,'S02');assert.match(reply.method,/BGE/)
    await p.waitForFunction(()=>parkGuide.app?.walk.still,null,{timeout:75000})
    await screenshot('agentwine')
    console.log('state',await state(),errors,await p.evaluate(()=>parkGuide.app.engine.errors))
    
    assert.equal((await state()).start,'S01');assert.deepEqual((await state()).stops,['S09'])
  }
}
assert.ok(Object.hasOwn(tests,one))
await tests[one]()
assert.deepEqual(errors,[])
const engineErrors=await p.evaluate(()=>window.parkGuide?.app?.engine.errors||[])
assert.deepEqual(engineErrors,one==='fallback'?['WebGL context lost']:[])
writeFileSync('.qa/'+one+'-result.json',JSON.stringify({scenario:one,elapsedMs:Date.now()-started,engineErrors,errors,glb,ok:true},null,2))
}catch(e){console.error('Test failed',e.stack?.slice(0,650));try{await screenshot('error-'+one)}catch{}process.exitCode=1}finally{await b.close();server.closeAllConnections();server.close()}
