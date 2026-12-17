// Validate the portable, file:// album with the production photographs.
import {strict as assert} from 'node:assert'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const base=resolve(process.argv[2])
const out=resolve(process.argv[3])
const data=JSON.parse(await readFile(resolve(base,'scores.json'),'utf8'))
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/opt/google/chrome/google-chrome',
  headless:true,args:['--disable-gpu','--disable-dev-shm-usage']})
const result={external:[],errors:[],views:[],hash:data.sha256}
try{
  const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1})
  page.on('pageerror',e=>result.errors.push(e.message))
  await page.route(/^https?:/,route=>{result.external.push(route.request().url());return route.abort()})
  await page.goto(pathToFileURL(resolve(base,'index.html')).href)
  const tabs=page.locator('nav button')
  assert.equal(await tabs.count(),6)
  for(let i=0;i<6;i++){
    await tabs.nth(i).click()
    await page.evaluate(async()=>Promise.all([...document.images].map(a=>a.decode())))
    await page.locator('#fit').click()
    const n=String(i+1).padStart(2,'0')
    await page.screenshot({path:resolve(out,n+'-fit.png'),fullPage:true})
    const title=await page.locator('#title').innerText()
    const size=await page.evaluate(()=>[...document.images].map(m=>[m.naturalWidth,m.naturalHeight]))
    assert.deepEqual(size,[[2000,1500],[2000,1500]])
    await page.locator('#native').click()
    await page.waitForFunction(()=>[...document.images].every(m=>m.clientWidth===2000&&m.clientHeight===1500))
    const test=await page.evaluate(async()=>{
      const [a,b]=document.querySelectorAll('.view')
      await new Promise(requestAnimationFrame)
      a.scrollTo(320,174)
      for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)
      return [a.scrollLeft,a.scrollTop,b.scrollLeft,b.scrollTop]
    })
    assert.deepEqual(test,[320,174,320,174])
    if(i===0)await page.screenshot({path:resolve(out,n+'-native.png')})
    result.views.push({title,size,sync:test})
    console.log(n,title,'ok')
  }
  await page.locator('#fit').click()
  await page.setViewportSize({width:390,height:844})
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert.ok(overflow<2,'mobile overflow '+overflow)
  assert.deepEqual([result.errors,result.external],[[],[]])
  await writeFile(resolve(out,'album-qa.json'),JSON.stringify(result,null,2)+'\n')
}finally{await browser.close()}
