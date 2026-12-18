// Validate the offline road survey with independent expectations from the site contract.
import {strict as assert} from 'node:assert'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const [site,base,out]=process.argv.slice(2).map(p=>resolve(p))
const data=JSON.parse(await readFile(site,'utf8'))
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const nodes=Object.values(data.nav_graph.nodes).filter(n=>n.kind!=='indoor')
const missing=nodes.filter(n=>n.grade_observation==null||n.canopy_observation==null)
const {slope_and_canopy_nodes:complete}=data.survey
assert.equal(nodes.length-missing.length,complete)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/opt/google/chrome/google-chrome',
  headless:true,args:['--disable-gpu','--disable-dev-shm-usage']})
const report={field:data.survey.field_sha256,outdoor:nodes.length,complete,missing:missing.length,errors:[],external:[],layouts:[]}
try{
  const page=await browser.newPage({viewport:{width:1220,height:890},deviceScaleFactor:1})
  page.on('pageerror',e=>report.errors.push(e.message))
  await page.route(/^https?:/,r=>{report.external.push(r.request().url());return r.abort()})
  await page.goto(pathToFileURL(resolve(base,'index.html')).href)
  assert.deepEqual(report.errors,[])
  const buttons=page.locator('#list button')
  assert.equal(await buttons.count(),nodes.length)
  assert.equal(await page.locator('#pins g').count(),nodes.length)
  await page.screenshot({path:resolve(out,'desktop.png'),fullPage:true})
  for(const [filter,count]of [['grade',complete],['lacks',missing.length]]){
    await page.locator('[data-filter="'+filter+'"]').click()
    assert.equal(await buttons.count(),count)
  }
  const csv=await readFile(resolve(base,'缺测点位.csv'),'utf8')
  assert.equal(csv.trim().split(/\r?\n/).length,missing.length+1)
  for(const n of missing)assert.ok(csv.includes(','+n.id+','))
  const d=page.waitForEvent('download')
  await page.locator('a[download]').click()
  assert.equal((await d).suggestedFilename(),'缺测点位.csv')
  await page.locator('[data-filter=all]').click()
  const test=nodes.find(n=>n.id==='BR_01_WHITE_ARCH_CROWN')
  const query=page.locator('#search')
  await query.fill(test.id)
  assert.equal(await buttons.count(),1)
  const info=await page.locator('#info').innerText()
  assert.ok(info.includes(test.label)&&info.includes(test.id))
  if(test.slope_deg!=null)assert.ok(info.includes(test.slope_deg.toFixed(2)+'°'))
  await query.fill('不存在的节点')
  assert.equal(await buttons.count(),0)
  await query.fill('')
  for(const [width,height]of [[1220,890],[820,920],[390,844],[360,740]]){
    await page.setViewportSize({width,height})
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    report.layouts.push({width,height,overflow})
    assert.ok(overflow<=0)
    if(width===390)await page.screenshot({path:resolve(out,'mobile.png'),fullPage:true})
  }
  assert.deepEqual(report.errors,[])
  assert.deepEqual(report.external,[])
  report.passed=true
  console.log(JSON.stringify(report))
}finally{
  await browser.close()
  await writeFile(resolve(out,'coverage-qa.json'),JSON.stringify(report,null,2)+'\n')
}
