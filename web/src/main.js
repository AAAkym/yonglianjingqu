import {publicStreets} from './guide/streets.mjs'
import { App } from './app.js'
import { Park } from './spatial.mjs'
import { Engine } from './engine.js'
import { Journal } from './guide/journal.js'
const errors = []
addEventListener('error', (e) => errors.push(e.message))
addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)))
async function mesh(response,source,guide) {
  const park = new Park(guide?publicStreets(source):source)
  const compact = response.headers.get('X-Park-Texture-Budget') === 'compact'
  const engine = new Engine(park, document.querySelector('#park'), errors, compact)
  const canvas = document.getElementById('park')
  const loading = document.getElementById('loading')
  const recovery = document.getElementById('recovery')
  const progress = document.getElementById('progress')
  let lost = false, ready = false
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    lost = true
    guide?.contextLost()
    loading.hidden = recovery.hidden = false
    progress.textContent = '图形资源暂时不可用，正在等待浏览器恢复。'
  })
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false
    if(guide)guide.graphicsLost=false
    loading.hidden = ready
    recovery.hidden = true
    progress.textContent = '正在载入园区 3D 模型'
  })
  await engine.load(msg => { if (!lost) progress.textContent = msg })
  if (engine.lite) {
    // Give temporary geometry and image buffers a chance to retire before the first GPU upload.
    if (!lost) progress.textContent = '准备园区画面'
    await new Promise(resolve => setTimeout(resolve, 400))
  }
  const app = new App(engine)
  if(guide)guide.attach(app)
  const scene = guide?null:new URLSearchParams(location.search).get('scene')
  if (scene) app.sceneView(scene, true)
  let last = performance.now()
  function tick(now) {
    const dt = Math.max(0, (now - last) / 1000)
    last = now
    if (!lost && !document.hidden && (!guide||guide.surface==='mesh')) {
      app.tick(dt)
      engine.render(dt)
    }
    requestAnimationFrame(tick)
  }
  tick(last)
  ready = true
  loading.hidden = !lost
  document.getElementById('ui').hidden = false
  window.__YONGLIAN_APP__ = app.api()
  return app
}
async function start(){
  const response=await fetch('/data/park_spatial_contract.json')
  if(!response.ok)throw Error('Missing 3D map')
  const data=await response.json()
  if(new URLSearchParams(location.search).get('studio')==='1')return mesh(response,data)
  const g=new Journal(data,()=>mesh(response,data,g))
  window.parkGuide=g
  await g.start()
}
start().catch((e) => {
  console.error(e)
  document.querySelector('#progress').textContent = '3D 场景未能加载，请尝试轻量模式或检查浏览器的图形加速。'
  document.querySelector('#recovery').hidden = false
})
