import { build } from 'esbuild'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { withBrowser,web,project } from './playwright-pure.mjs'
import { strict as assert } from 'node:assert'
const dataDir=process.argv[2]?resolve(process.argv[2]):undefined
const dest=resolve(process.argv[3]||resolve(project,'.runtime/puregs/field-qa'))
const views=process.argv.slice(4).map(Number)
await mkdir(dest,{recursive:true})
const js=await build({absWorkingDir:web,stdin:{contents:`
import {WebGLRenderer,PerspectiveCamera} from 'three'
import {setCapture,Field} from './src/pure/field.js'
const base=new URL('/vr/',location.href).href
const get=async path=>{const res=await fetch(base+path); if(!res.ok)throw Error(path);return res.json()}
const [spec,cameras]=await Promise.all(['stream.json','cameras.json'].map(get))
const renderer=new WebGLRenderer({powerPreference:'high-performance',preserveDrawingBuffer:true})
renderer.autoClear=false
document.body.appendChild(renderer.domElement)
const gl=renderer.getContext(), ex=gl.getExtension('WEBGL_debug_renderer_info')
window.gpu=ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
const cam=new PerspectiveCamera()
const field=new Field(renderer,spec,base,e=>{window.err=e;console.error(e)})
window.hash=spec.sha256
window.info=()=>field.stats
window.capture=async (i)=>{
  const d=cameras[i]
  renderer.setSize(d.width,d.height)
  setCapture(cam,d)
  field.setStreetCapture(d.kind==='street')
  field.expose(d.exposure)
  const revision=field.update(cam,'full',true)
  const t=performance.now()
  do{
    await new Promise(requestAnimationFrame)
    field.draw(cam)
    if(window.err)throw Error(window.err)
    if(performance.now()-t>120000)throw Error('wait for field '+JSON.stringify(field.stats))
  }while(!field.stats.complete||field.stats.revision!==revision)
  gl.finish()
  const error=gl.getError()
  return {state:{...field.stats},error,name:d.name.split('/').pop().split('.')[0],size:[gl.drawingBufferWidth,gl.drawingBufferHeight],
          frame:renderer.domElement.toDataURL('image/png').split(',')[1],loadMs:performance.now()-t}
}
`,resolveDir:web},bundle:true,write:false,format:'esm',target:'es2022'})
await withBrowser(async ({page,url,errors,external})=>{
  await page.route(url+'vr/qa.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0}</style><script type=module src="./qa.js"></script>'}))
  await page.route(url+'vr/qa.js',r=>r.fulfill({contentType:'text/javascript',body:js.outputFiles[0].text}))
  await page.goto(url+'vr/qa.html')
  await page.waitForFunction(()=>window.capture!==undefined)
  const report={sha256:await page.evaluate(()=>window.hash),renderer:await page.evaluate(()=>window.gpu),views:[],errors,external}
  console.log(report.renderer)
  for(const i of views.length?views:[1325,1500,1501,1502,1503,1504,1505]){
    const {frame,...r}=await page.evaluate(i=>window.capture(i),i)
    await writeFile(resolve(dest,r.name+'.png'),Buffer.from(frame,'base64'))
    console.log(r.name,r.size,r.state.draw,r.state.levels,Math.round(r.state.ms),'ms sort',Math.round(r.loadMs),'ms complete')
    report.views.push(r)
    assert.equal(r.error,0)
    assert.ok(r.state.draw>1000)
  }
  await writeFile(resolve(dest,'render.json'),JSON.stringify(report,null,2)+'\n')
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
},{dataDir})
