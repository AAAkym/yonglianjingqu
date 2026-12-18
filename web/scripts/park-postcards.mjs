import {chromium} from 'playwright'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {server} from '../server.mjs'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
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
p.setDefaultTimeout(8500)
const screenshot=async name=>{await p.waitForTimeout(350);await p.screenshot({path:'.qa/'+name+'.jpg',quality:85,timeout:18000})}
const go=async a=>p.locator('[data-go="'+a+'"]:visible').first().click()
const sheet=()=>p.locator('#yl-sheet').innerText()
const state=()=>p.evaluate(()=>parkGuide.state)
const open=async path=>{await p.goto(origin+path,{waitUntil:'domcontentloaded'});await p.waitForSelector('#journal:not([hidden])')}
try{
await p.setViewportSize({width:1392,height:846})
await open('/map')
await p.evaluate(()=>parkGuide.mesh('S01'))
await p.waitForFunction(()=>parkGuide.app?.engine.frames>5&&parkGuide.surface==='mesh',null,{timeout:85000})
const clean=async (id,step)=>{
  await p.evaluate(([id,step])=>{if(step!==null)parkGuide.go('moment',String(step))},[id,step])
  if(step!==null)await p.waitForFunction(()=>parkGuide.app.walk.still)
  await p.evaluate(()=>{parkGuide.clean();document.getElementById('yl-restore').hidden=true})
  await p.waitForTimeout(400)
  await p.locator('#park').screenshot({path:'public/guide/scene-'+id+'.jpg',quality:90,timeout:15000})
  await p.evaluate(()=>parkGuide.clean())
}
for(const id of ['S01','S02','S09']){
 if(id!=='S01')await p.evaluate(id=>parkGuide.mesh(id),id)
 await clean(id,null)
 await p.evaluate(id=>parkGuide.lesson(id),id)
 await p.waitForFunction(id=>parkGuide.moment?.id===id&&parkGuide.app.walk.still,id,{timeout:65000})
 await clean(id+'-inside',id==='S09'?2:0)
 await p.evaluate(()=>parkGuide.endMoment())
}
assert.deepEqual(errors,[]);console.log('3D 游览对照图 6 张')
}catch(e){console.error('Test failed',e.stack?.slice(0,650));try{await screenshot('error')}catch{}process.exitCode=1}finally{await b.close();server.closeAllConnections();server.close()}
