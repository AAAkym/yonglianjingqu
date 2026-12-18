import { fileURLToPath,pathToFileURL } from 'node:url'
import { createPureServer } from '../pure-server.mjs'
import { resolve } from 'node:path'
import { existsSync } from 'node:fs'

export const web=fileURLToPath(new URL('../',import.meta.url))
export const project=resolve(web,'..')

export async function withBrowser(run,options={}) {
  const pw = process.env.PLAYWRIGHT_MODULE || 'playwright'
  const { chromium }=await import(pw)
  const executablePath=process.env.CHROME_PATH||[
    '/opt/google/chrome/google-chrome','/usr/bin/google-chrome','/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ...['PROGRAMFILES','PROGRAMFILES(X86)','LOCALAPPDATA'].filter(k=>process.env[k])
      .map(k=>resolve(process.env[k],'Google/Chrome/Application/chrome.exe')),
  ].find(p=>existsSync(p))
  // The optional standalone tree must run on its own server and assets.
  // Never fall through to the development checkout for a missing tile.
  const release=process.env.VR_RELEASE_DIR
  const server=release
    ? (await import(pathToFileURL(resolve(release,'web/pure-server.mjs')).href)).createPureServer()
    : createPureServer(options)
  const errors=[],external=[]
  let browser
  try {
    await new Promise((done,reject)=>{server.on('error',reject);server.listen(0,'127.0.0.1',done)})
    const url='http://127.0.0.1:'+server.address().port+'/'
    browser=await chromium.launch({executablePath,
      headless:process.env.HEADED!=='1',
      args:['--use-gl=angle',...(process.env.SOFTWARE_GL==='1'?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:
            ['--use-angle=gl','--enable-gpu']),'--ignore-gpu-blocklist','--disable-dev-shm-usage',
            '--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']})
    const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1})
    context.on('page',p=>{
      p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
      p.on('console',m=>{
        if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,1100))}
        if(process.env.VERBOSE_QA==='1')console.log(m.type(),m.text().slice(0,600))
      })
    })
    await context.route('**/*',route=>{
      const target=route.request().url()
      if(target.startsWith(url)||/^(blob:|data:)/.test(target))return route.continue()
      external.push(target);return route.abort()
    })
    return await run({page:await context.newPage(),browser,context,url,errors,external})
  } finally {
    await browser?.close()
    server.closeAllConnections()
    server.close()
  }
}
