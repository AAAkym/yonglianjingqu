// Real 1080p moving-camera measurements. Keep timestamps, sorting lag and
// sample counts. No frame duplication, artificial delays, render mocks or scale.
import {withBrowser,project} from './playwright-pure.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'
const dataDir=process.argv[2]?resolve(process.argv[2]):undefined
const dest=resolve(process.argv[3]??resolve(project,'.runtime/puregs/perf'))
const seconds=Number(process.env.PROFILE_SECONDS||12)
const modes=(process.env.PROFILE_MODES||'auto,full,route,workshop,skyline,canal').split(',')
const scenes={auto:1325,full:1325,route:1325,workshop:1500,skyline:1504,canal:901,park:1505}
await mkdir(dest,{recursive:true})
await withBrowser(async({page,browser,url,errors,external})=>{
  page.setDefaultTimeout(120000)
  await page.goto(url+'?check=1')
  await page.waitForFunction(()=>window.pure?.ready&&pure.world.field.stats.complete)
  const environment=await page.evaluate(()=>{
    const w=pure.world,canvas=w.canvas,gl=w.renderer.getContext()
    return {gpu:w.gpu,steps:w.spec.steps,gaussians:w.spec.gaussians,hash:w.spec.sha256,
      size:[canvas.width,canvas.height],pixels:[gl.drawingBufferWidth,gl.drawingBufferHeight],
      dpr:devicePixelRatio,test:w.spec.test,ua:navigator.userAgent}
  })
  assert.deepEqual(environment.size,[1920,1080])
  assert.deepEqual(environment.pixels,environment.size)
  assert.doesNotMatch(environment.gpu,/SwiftShader|llvmpipe|software/i)
  assert.equal(environment.test,false)
  console.log('device',environment)
  const result={...environment,version:browser.version(),seconds,
    note:'Playwright, foreground, wall-clock requestAnimationFrame deltas during a continuous camera pan. Worker sort asynchronous. No dynamic resolution.',runs:[]}
  for(const mode of modes){
    if(!(mode in scenes))throw Error('unknown performance course '+mode)
    const full=mode==='full'||process.env.PROFILE_QUALITY==='full',index=scenes[mode]
    await page.evaluate(async({mode,full,index})=>{
      const w=pure.world
      pure.close()
      w.quality=full?'full':'auto'
      if(mode==='route')pure.navigate('S01',false)
      else pure.setRoute(null,null,false)
      pure.close()
      await w.capture(index,0)
      w.field.update(w.camera,w.quality,true)
    },{mode,full,index})
    await page.waitForFunction(()=>{const w=pure.world;return w.field.stats.complete&&w.field.stats.revision===w.field.revision})
    const metrics=await page.evaluate(async({mode,seconds})=>{
      const w=pure.world,gl=w.renderer.getContext()
      const reference=w.snapshot(),frames=[]
      w.renderer.info.reset()
      gl.finish()
      const start=performance.now()
      const d=await new Promise(done=>{
        let previous=null,initial=null,firstFrame=0
        const sinc=Math.sin
        const hook=(t)=>{
          const elapsed=(performance.now()-start)*.001
          const time=sinc(elapsed*.72)
          w.camera.quaternion.copy(reference.q)
          w.camera.rotateY(.054*time)
          w.camera.rotateX(.017*sinc(elapsed*1.08))
          w.camera.position.copy(reference.p)
          w.camera.position.x+=1.9*time
          w.camera.position.z+=1.6*sinc(elapsed*.84)
          if(elapsed<2.5)return
          if(previous!==null){
            const field=w.field.stats
            frames.push({dt:+(t-previous).toFixed(3),draw:field.draw,lag:w.field.revision-field.revision,
              sortedMs:+field.ms.toFixed(2),resident:field.received,complete:field.complete,revision:field.revision,
              rendered:w.renderer.info.render.calls>0})
          }else{initial=t;firstFrame=w.frameCount}
          previous=t
          if(t-initial>=seconds*1000){
            w.events.frame=null
            gl.finish()
            done({animationMs:t-initial,seen:w.frameCount-firstFrame,glError:gl.getError(),levels:w.field.stats.levels})
          }
        }
        w.events.frame=hook
      })
      const sorted=frames.map(f=>f.dt).sort((a,b)=>a-b)
      const q=p=>sorted[Math.min(sorted.length-1,Math.floor(p*sorted.length))]
      const avg=k=>frames.reduce((v,f)=>v+Number(f[k]),0)/frames.length
      const mean=1000*frames.length/d.animationMs
      const rendered=frames.filter(v=>v.rendered).length
      const actual=1000*rendered/d.animationMs
      return {mode,frames,...d,rendered,blend:w.field.stats.blend,sorter:w.field.stats.backend,fps:+actual.toFixed(2),callbackFps:+mean.toFixed(2),medianMs:q(.5),p95Ms:q(.95),p99Ms:q(.99),
        onePercentFps:+(1000/q(.99)).toFixed(2),avgDraw:Math.round(avg('draw')),maxDraw:Math.max(...frames.map(f=>f.draw)),
        meanSortMs:+avg('sortedMs').toFixed(2),meanLagFrames:+avg('lag').toFixed(2),completeRatio:+avg('complete').toFixed(4),
        resorted:new Set(frames.map(f=>f.revision)).size,
        passed:actual>=45&&q(.95)<=1000/45+.10&&d.glError===0}
    },{mode,seconds})
    const {frames,...brief}=metrics
    brief.viewIndex=index
    brief.quality=full?'full':'auto'
    console.log('measurement',JSON.stringify(brief))
    assert.equal(brief.seen,frames.length)
    assert.equal(brief.glError,0)
    assert.ok(brief.resorted>3)
    assert.ok(brief.avgDraw>0)
    await writeFile(resolve(dest,mode+'-frames.json'),JSON.stringify(frames))
    result.runs.push(brief)
    await writeFile(resolve(dest,'performance.json'),JSON.stringify(result,null,2)+'\n')
  }
  assert.deepEqual([errors,external],[[],[]])
},{dataDir})
