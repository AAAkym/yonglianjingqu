"""Local acceptance. Run python -X utf8 -B tools/offline_check.py [folder].
Windows Chrome (or Edge) and Playwright Python. No server and no remote requests.
Outputs are grouped in .runtime/offline-check under the project root.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys
from urllib.parse import urlsplit, unquote
from urllib.request import url2pathname
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / '.runtime' / 'offline-check'
args = argparse.ArgumentParser(description=__doc__)
args.add_argument("folder", nargs="?", type=Path, default=HERE.parent)
args.add_argument("--channel", default="chrome", choices=["chrome","msedge","chromium"])
opt = args.parse_args()
ROOT = opt.folder.resolve()
ENTRY = ROOT / "打开离线导览.html"
if not ENTRY.exists():
    ENTRY = ROOT / "离线导览.html"
OUT.mkdir(parents=True,exist_ok=True)
report = dict(success=False, entry=ENTRY.name, protocol="file://", offline=True,
    channel=opt.channel, scope="桌面浏览器，离线预渲染导览、站点全景和链接。未测试 Blender 实时漫游，未访问外部网站。",
    checks={}, errors=[], console_errors=[], network_failures=[], missing_links=[],
    warnings=[], media_cancellations=[], external_links_skipped=[], videos={})
errors=report["errors"]
local_files=set()

def require(condition, msg):
    if not condition:
        raise AssertionError(msg)

def shorten(url):
    return unquote(url).replace(unquote(ROOT.as_uri())+'/', '')[:250]

def failed_request(req):
    line=f"{req.resource_type} {shorten(req.url)} {req.failure}"
    # Chromium cancels in-flight range reads when a playing video is closed or seeks.
    group="media_cancellations" if req.resource_type=='media' and req.failure=='net::ERR_ABORTED' else "network_failures"
    report[group].append(line)

def console(msg):
    if msg.type in ('error','warning'):
        info=f"{shorten(msg.location.get('url',''))} {msg.text[:400]}"
        report['console_errors' if msg.type=='error' else 'warnings'].append(info)

def link(url):
    parts=urlsplit(url)
    if parts.scheme in ('data','blob'):
        return
    if parts.scheme != 'file':
        report['external_links_skipped'].append(shorten(url))
        return
    path=Path(url2pathname(parts.path)).resolve()
    local_files.add(path)
    if not path.is_relative_to(ROOT) or not path.exists() or (path.is_file() and path.stat().st_size==0):
        report['missing_links'].append(shorten(url))

def links(p):
    urls=p.evaluate("""() => [...document.querySelectorAll('[href],[src],[poster]')].flatMap(el=>
        ['href','src','poster'].map(k=>el.getAttribute(k)).filter(Boolean)
        .map(value=>new URL(value,document.baseURI).href)).filter(u=>!u.startsWith('data:'))""")
    for url in urls: link(url)
    missing=p.evaluate("""() => Array.from(document.links).filter(el=>el.hash && el.href.split('#')[0]===location.href.split('#')[0] && !document.getElementById(decodeURIComponent(el.hash.slice(1)))).map(el=>el.href)""")
    report['missing_links'].extend(shorten(x) for x in missing)
    return len(urls)

def images(p,selector):
    result=p.eval_on_selector_all(selector,"""async imgs=>Promise.all(imgs.map(async img=>{
        img.loading='eager';
        try{await img.decode(); return img.naturalWidth>0 && img.naturalHeight>0 ? '' : img.src}
        catch{return img.src||'empty image'}
    }))""")
    require(not any(result),f"decode error: {[shorten(x) for x in result if x][:8]}")
    return len(result)

def shot(p,name):
    p.screenshot(path=OUT/(name+'.png'),timeout=5000)

def close_modal():
    if page.is_visible('#modal'):
        page.click('#close')

def check(name,run):
    try:
        close_modal()
        result=run()
        report['checks'][name]=True if result is None else result
        print('OK',name,result if result is not None else '',flush=True)
    except Exception as exc:
        errors.append(f"{name}: {str(exc)[:700]}")
        print('FAIL',errors[-1],flush=True)
        try: shot(page,'failed-'+name)
        except Exception: pass

def plate(key):
    page.wait_for_selector('#busy',state='hidden')
    require(not page.is_visible('#modal'),f"{key} failed to open")
    data=page.locator('#plate').evaluate("el=>[el.src,el.complete,el.naturalWidth,el.naturalHeight]")
    require(shorten(data[0])==f'renders/final/{key}.png' and all(data[1:]),f"{key} got {data}")
    require(page.is_hidden('#panorama'),"panorama overlay on still")
    link(data[0])

def start():
    require(page.url.startswith('file:///') and not page.evaluate('navigator.onLine'),"not file:// offline")
    require(len(places)==12 and page.locator('#strip button').count()==12,'expected 12 spots')
    links(page)
    plate('A00')
    require(images(page,'#strip img')==12,'strip incomplete')
    shot(page,'home')
    page.click('#clean')
    page.click('#restore')
    page.click('#overview')
    plate('G00')
    page.click('#home')
    plate('A00')
    return page.title()

def spots():
    page.click('#home')
    for i,name in enumerate(places):
        page.click('#mapBtn')
        require(page.locator('.maplist button').count()==12 and page.locator('.marker').count()==12,'map choices')
        if not i:
            links(page)
            shot(page,'map')
        sel=('.marker' if i%2==0 else '.maplist button')+f'[data-spot="{i}"]'
        page.locator(sel).click()
        require(page.inner_text('#name')==name,f"map {i} wrong name")
        plate(f'A{i:02}')
    page.click('#strip button:nth-child(3)')
    plate('A02')
    for mode in ('F','T'):
        page.click('#home')
        page.click(f'[data-mode="{mode}"]')
        for i,name in enumerate(places):
            if i: page.click('#next')
            plate(f'{mode}{i:02}')
            require(page.inner_text('#name')==name,f"{mode} {i} wrong name")
    return dict(map_points=12, still_views=36)

def more():
    page.click('#home')
    page.click('#more')
    links(page)
    count=images(page,'.thumbs img')
    require(count==len(extra) and count>=24,'supplementary images incomplete')
    for i,(key,name,_) in enumerate(extra):
        if i: page.click('#more')
        page.locator('.thumbs button').nth(i).click()
        plate(key)
        require(page.inner_text('#name')==name,f"extra view {key} title")
    return count

def compare():
    page.click('#home')
    for i,name in enumerate(places):
        if i: page.click('#next')
        plate(f'A{i:02}')
        page.click('#compare')
        links(page)
        require(images(page,'#body img')==2,'comparison pair missing')
        if i==0:
            page.locator('#body input[type=range]').press('ArrowRight')
            require(page.locator('.stage').evaluate("s=>s.style.getPropertyValue('--split')")=='51%','split failed')
            shot(page,'comparison')
        close_modal()
    return len(places)

def fingerprint():
    pixels=page.locator('#panorama').evaluate("""canvas=>{
        const gl=canvas.getContext('webgl'), data=new Uint8Array(48*48*4);
        gl.readPixels(canvas.width/2-24,canvas.height/2-24,48,48,gl.RGBA,gl.UNSIGNED_BYTE,data);
        return [...data]
    }""")
    require(len(set(pixels))>8,'blank WebGL output')
    return sha256(bytes(pixels)).hexdigest()

def panos():
    page.click('#home')
    page.click('button[data-mode=P]')
    seen=set()
    for i,name in enumerate(places):
        if i: page.click('#next')
        page.wait_for_selector('#busy',state='hidden')
        key=f'P{i:02}'
        link((ROOT/f'renders/panorama/web/{key}.js').as_uri())
        link((ROOT/f'renders/panorama/{key}.jpg').as_uri())
        require(page.is_visible('#panorama') and page.inner_text('#name')==name,f"{key} wrong spot or static fallback")
        before=fingerprint()
        seen.add(before)
        if not i:
            page.mouse.move(515,320)
            page.mouse.down()
            page.mouse.move(785,250,steps=4)
            page.mouse.up()
            after=fingerprint()
            require(before!=after,'panorama drag has no effect')
            page.click('#near')
            require(after!=fingerprint(),'panorama zoom has no effect')
            page.click('#far')
            shot(page,'panorama')
    require(len(seen)==12,"duplicate WebGL outputs")
    return dict(distinct_frames=len(seen),drag=True,zoom=True)

def playback(btn,expected,offset=0):
    page.click('#home')
    if offset: page.click('#compare')
    page.click(btn)
    links(page)
    page.wait_for_function("""t=>{const v=document.querySelector('video');return v && (v.error || (!v.paused && v.readyState>=2 && v.currentTime>t+.1 && !v.seeking))}""",arg=offset,timeout=12000)
    meta=page.locator('video').evaluate("""v=>({src:v.getAttribute('src'),duration:v.duration,width:v.videoWidth,
        height:v.videoHeight,position:v.currentTime,error:v.error?.message||null,frames:v.getVideoPlaybackQuality().totalVideoFrames})""")
    report['videos'][btn]=meta
    require(not meta['error'] and meta['src']==expected and meta['frames']>0 and meta['width'] and meta['height'],str(meta))
    if offset: require(abs(meta['position']-offset)<5,'wrong seek')
    if btn=='#film': shot(page,'movie')
    close_modal()
    return round(meta['duration'],2)

def document(title,selector):
    expected=ROOT/'docs'/(title+'.html')
    if not expected.is_file():
        link(expected.as_uri())
        raise AssertionError(f'missing docs/{expected.name}')
    if selector!='#docs': page.click('#guide')
    with ctx.expect_page() as loaded:
        page.locator(selector).click()
    doc=loaded.value
    try:
        doc.wait_for_load_state('load')
        require(shorten(doc.url)=='docs/'+expected.name and len(doc.inner_text('body'))>20,f"document failed {shorten(doc.url)}")
        count=links(doc)
        decoded=images(doc,'img[src]')
        is_album=title.startswith('航拍')
        shot(doc,'album' if is_album else 'manual')
        if is_album:
            n=doc.locator('#sites button').count()
            require(n>0,'no album spots')
            for i in range(n):
                doc.locator('#sites button').nth(i).click()
                links(doc)
                decoded+=images(doc,'#photo,#thumbs img')
            doc.click('#hero')
            doc.click('#dNext')
            images(doc,'#dImg')
            doc.click('#exit')
            doc.click('#plan')
            images(doc,'#dImg')
            doc.click('#exit')
            return dict(title=doc.title(),spots=n,decoded=decoded)
        return dict(title=doc.title(),refs=count,decoded=decoded)
    finally:
        doc.close()
        close_modal()

def guide():
    page.click('#home')
    page.click('#guide')
    links(page)
    require(page.locator('.resources a').count()>=3,'missing help links')
    close_modal()

try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=opt.channel,headless=True,args=['--use-angle=swiftshader'])
        report['browser_version']=browser.version
        ctx=browser.new_context(offline=True,viewport={'width':1440,'height':900},reduced_motion='reduce')
        ctx.set_default_timeout(6000)
        ctx.on('console',console)
        ctx.on('weberror',lambda e: errors.append('page error: '+str(e.error)[:500]))
        ctx.on('requestfailed',failed_request)
        page=ctx.new_page()
        page.goto(ENTRY.as_uri())
        places=page.evaluate('DATA.places.map(p=>p.name)')
        extra=page.evaluate('DATA.more')
        offset=page.evaluate('DATA.places[0].ts')
        check('home',start)
        check('guide',guide)
        check('manual',lambda:document('项目手册','#docs'))
        check('album',lambda:document('航拍对照图册','.resources a[href$="航拍对照图册.html"]'))
        check('film',lambda:playback('#film','永联农耕园·漫游.mp4'))
        check('flight',lambda:playback('#flight','evidence/flight/原片.mp4'))
        check('seek',lambda:playback('#jumpvid','evidence/flight/原片.mp4',offset))
        check('spots',spots)
        check('comparison',compare)
        check('panoramas',panos)
        check('extra',more)
        page.wait_for_timeout(300)
        ctx.close()
        browser.close()
except Exception as exc:
    errors.append(f"fatal: {exc}"[:900])
finally:
    for k,v in report.items():
        if isinstance(v,list): report[k]=list(dict.fromkeys(v))
    report['unique_local_targets']=len(local_files)
    report['success']=not any(report[k] for k in ('errors','console_errors','missing_links','network_failures'))
    (OUT/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf8')
    print('PASS' if report['success'] else 'FAIL',OUT/'report.json')
sys.exit(0 if report['success'] else 1)
