"""Run the actual local aerial viewer with external requests blocked."""
import json,sys,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parents[1]/'web/.qa/journey'
out.mkdir(parents=True,exist_ok=True)
host='http://127.0.0.1:'+os.getenv('PARK_PORT','8772')
quality='overview' if '--overview' in sys.argv else 'lite'
errors=[]
shell=os.getenv("PARK_CHROMIUM_SHELL")
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shell,channel='msedge' if '--edge' in sys.argv else None,headless=True,args=[
        '--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--force_high_performance_gpu',
        '--disable-background-timer-throttling','--disable-background-networking','--disable-extensions',
        '--js-flags=--optimize-for-size --max-semi-space-size=4',
        '--in-process-gpu','--window-size=960,610','--disable-gpu-rasterization','--disable-component-update','--disable-breakpad'])
    if os.name=='nt':
        import ctypes as c, threading
        class Stats(c.Structure):
            _fields_=[('size',c.c_uint32),('load',c.c_uint32)]+[(x,c.c_uint64)for x in ('total','free','maxCommit','avail','maxVirtual','freeVirtual','other')]
        def watch():
            while True:
                m=Stats();m.size=c.sizeof(m)
                c.windll.kernel32.GlobalMemoryStatusEx(c.byref(m))
                if m.avail<300*1024*1024:
                    print('Ending isolated preview at memory threshold',flush=True)
                    import psutil
                    for child in psutil.Process().children(recursive=True):
                        try:
                            if child.name().lower() in ('msedge.exe','chrome-headless-shell.exe','headless_shell.exe','chrome.exe'):child.kill()
                        except psutil.Error: pass
                    return
                time.sleep(.14)
        threading.Thread(target=watch,daemon=True).start()
    page=browser.new_page(viewport={'width':960,'height':610},device_scale_factor=1.5 if '--hidpi' in sys.argv else 1,locale='zh-CN')
    page.set_default_timeout(7000)
    def route(r):
        if not r.request.url.startswith((host+'/','blob:','data:')):
            errors.append('Unexpected external request');r.abort()
        elif ('/api/guide/status' in r.request.url and '--online' not in sys.argv):r.fulfill(json={'configured':False})
        else:r.continue_()
    page.route('**/*',route)
    page.on('pageerror',lambda e: (print('pageerror',str(e)[:200]),errors.append(str(e)[:250])))
    page.on('console',lambda m:print(m.type,m.text[:250],flush=True) if m.type=='error' else None)
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url[:110]) if r.status>=400 else None)
    def wait(fn):
        page.wait_for_function('()=>'+fn,timeout=45000)
    def click(sel):page.locator(sel).first.click()
    def act(key):click('[data-act="'+key+'"]:visible')
    try:
        page.goto(host+'/?check=1&view=scene&quality='+quality,wait_until='domcontentloaded')
        wait("window.pure?.world?.field?.stats?.complete&&pure.world.field.stats.draw>0&&document.querySelector('#loading.done')!==null")
        assert page.evaluate("document.body.classList.contains('clean')")
        assert not any('collider' in e for e in page.evaluate("performance.getEntriesByType('resource').map(x=>x.name)"))
        def shot(name):
            wait("pure.world.field.stats.revision===pure.world.field.revision&&pure.world.field.stats.complete&&!pure.world.tween")
            page.wait_for_timeout(450)
            stats=page.evaluate("""()=>{const w=pure.world,f=w.field;return {pixels:[w.canvas.width,w.canvas.height],draw:f.stats.draw,received:f.stats.received,levels:f.stats.levels,capacity:f.spec.total,mode:w.quality,ratio:w.renderer.getPixelRatio()}}""")
            print(name,stats,flush=True)
            assert (stats['levels'][2]>0)==(quality=='lite')
            page.screenshot(path=out/(quality+('-hidpi' if '--hidpi' in sys.argv else '')+'-'+name+'.png'))
        shot('bridge')
        if quality!='overview':
            page.evaluate("pure.world.capture(1500,40)")
            shot('canal')
            page.evaluate("pure.world.capture(1325,40)")
            shot('return')
            page.mouse.wheel(0,-223)
            page.wait_for_timeout(250)
            shot('zoom')
        if '--guide' in sys.argv:
            act('hud')
            wait("pure.ready&&!pure.world.sceneOnly&&!!pure.world.layers")
            act('journey')
            wait("pure.active==='journey'")
            shot('controls')
        assert not errors,errors
        print('PASS real Gaussian scene',quality)
    finally:browser.close()
