"""Run the actual local aerial viewer with external requests blocked."""
import json,sys,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parents[1]/'web/.qa/journey'
out.mkdir(parents=True,exist_ok=True)
host='http://127.0.0.1:'+os.getenv('PARK_PORT','8772')
quality='auto' if '--high' in sys.argv else 'lite'
errors=[]
compact='--compact' in sys.argv
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True,args=[
        '--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11','--force_high_performance_gpu',
        '--disable-background-timer-throttling','--disable-background-networking','--disable-extensions',
        '--js-flags=--optimize-for-size --max-semi-space-size=4']+
        (['--in-process-gpu','--window-size=818,585','--disable-gpu-rasterization'] if compact else []))
    if os.name=='nt':
        import ctypes as c, threading
        class Stats(c.Structure):
            _fields_=[('size',c.c_uint32),('load',c.c_uint32)]+[(x,c.c_uint64)for x in ('total','free','maxCommit','avail','maxVirtual','freeVirtual','other')]
        def watch():
            while True:
                m=Stats();m.size=c.sizeof(m)
                c.windll.kernel32.GlobalMemoryStatusEx(c.byref(m))
                if m.avail<345*1024*1024:
                    print('Ending isolated preview at memory threshold',flush=True)
                    import psutil
                    for child in psutil.Process().children(recursive=True):
                        try:
                            if child.name().lower()=='msedge.exe':child.kill()
                        except psutil.Error: pass
                    return
                time.sleep(.14)
        threading.Thread(target=watch,daemon=True).start()
    page=browser.new_page(viewport={'width':818,'height':585} if compact else {'width':1060,'height':692},device_scale_factor=1,locale='zh-CN')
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
    def snap(key,delay=380):
        page.wait_for_timeout(delay)
        page.screenshot(path=out/(quality+('-compact-' if compact else '-')+key+'.jpg'),quality=92)
        print('OK',key,flush=True)
    try:
        page.goto(host+'/?check=1&quality='+quality,wait_until='domcontentloaded')
        wait('window.pure?.ready')
        snap('new-home')
        act('journey')
        snap('manager')
        act('custom')
        act('generate')
        wait("pure.active==='trip'")
        snap('trip')
        act('nearby')
        snap('service')
        page.locator('[data-act="detour"]').first.click()
        wait("pure.active==='trip'")
        act('journey')
        act('skipStop')
        wait("pure.active==='trip'")
        act('shareTrip')
        page.wait_for_selector('.fl-qr')
        snap('share')
        act('flPreview')
        act('flDismiss')
        act('scanSpot')
        page.fill('#fl-input','S01')
        act('flResolve')
        act('flConfirm')
        wait("pure.active==='confirmed'&&!pure.world.tween")
        snap('at-tofu')
        act('photoSpots')
        snap('photo-list')
        act('journey')
        act('memory')
        snap('memory')
        act('backTalk')
        act('journey')
        act('resumeTour')
        act('startLeg')
        wait("pure.world.nav?.active&&pure.world.nav.s>1")
        act('pause')
        act('journey')
        assert page.evaluate("JSON.parse(localStorage.getItem('yl-journey-v2')).progress>0")
        act('resumeTour')
        wait("pure.world.nav?.active")
        act('pause')
        act('seeStop')
        wait("pure.visitor.preview")
        act('journey')
        assert page.evaluate("!JSON.parse(localStorage.getItem('yl-journey-v2')).arrived||JSON.parse(localStorage.getItem('yl-journey-v2')).preview")
        act('resumeTour')
        wait("pure.world.nav?.active&&!pure.visitor.preview&&!pure.visitor.arrived")
        act('pause')
        act('journey')
        assert page.evaluate("pure.visitor.journey.visited.length===1&&pure.visitor.journey.visited[0]==='S01'")
        print('PASS model preview does not confirm arrival')
        page.set_viewport_size({'width':390,'height':812})
        snap('mobile-manager')
        act('close')
        snap('mobile-view')
        assert not errors,errors
        print("PASS JOURNEY")
    except Exception:
        try:
            print(page.inner_text('body')[-350:],errors[:5])
            snap('error')
        except Exception: pass
        raise
    finally:browser.close()
