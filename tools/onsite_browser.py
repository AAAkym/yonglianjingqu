"""Offline companion and QR handoff acceptance on two independent browser profiles."""
import json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=root/'web/.qa/journey'
out.mkdir(parents=True,exist_ok=True)
# Use real HTTP listeners bound only to this computer for both sides.
fixture="""import {createPureServer} from './web/pure-server.mjs'
const host='127.0.0.1'
const s=createPureServer({guide:{getKey:async()=>''},visitOptions:{port:0,networks:()=>[{name:'Loopback test',address:host,netmask:'255.0.0.0'}]}})
s.listen(0,host,()=>console.log('http://'+host+':'+s.address().port+'/'))
"""
server=subprocess.Popen(['node','--input-type=module','-e',fixture],cwd=root,stdout=subprocess.PIPE,text=True)
base=server.stdout.readline().strip()
assert base.startswith("http://127.0.0.1:")
errors=[]
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='msedge',headless=True,args=['--disable-gpu','--no-proxy-server','--disable-background-networking','--js-flags=--optimize-for-size'])
  def profile():
   p=browser.new_page(viewport={'width':390,'height':812},locale='zh-CN')
   p.set_default_timeout(5500)
   p.on('pageerror',lambda e:(errors.append(str(e)[:100]),print('Error',str(e)[:100])))
   p.on('response',lambda r:errors.append([r.status,r.url.split('?')[0]]) if r.status>=400 else None)
   return p
  owner=profile()
  page=owner
  def act(k,tail=''):
   page.locator('[data-act="'+k+'"]'+tail+':visible').first.click()
  def fill(k,v):page.locator(k).fill(v)
  def see(key):
   page.wait_for_selector('#panel[data-view="'+key+'"]')
  def snap(k):
   page.wait_for_timeout(120)
   page.screenshot(path=out/(k+'.jpg'),quality=90)
   print(k,flush=True)
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector('.scroller').scrollWidth<=document.querySelector('.scroller').clientWidth+2"),k
  try:
   owner.goto(base+'?onsite=1&check=1&tour=S01,S02,F03,P08',wait_until='domcontentloaded')
   see('trip')
   snap('my-trip')
   act('journey');see('journey')
   snap('journey')
   act('adjustTour')
   fill('#replan [name=minutes]','100')
   page.select_option('#replan [name=rest]','10')
   page.select_option('#replan [name=first]','S01')
   page.select_option('#replan [name=exit]','GATE_NORTH')
   act('tryFit');see('fit')
   snap('adjusted')
   act('applyFit');see('trip')
   assert page.evaluate('pure.visitor.trip.stops[0]==="S01"&&pure.visitor.trip.elapsed<=100')
   act('journey');act('memory')
   page.select_option('#guide-memory [name=profile]','family')
   page.select_option('#guide-memory [name=mode]','stroller')
   page.check('#guide-memory [name=local]')
   page.check('#guide-memory [name=keep]')
   act('saveGuide')
   fill('#question','我喜欢看手艺，还要去哪一站？');act('submitQuestion')
   page.wait_for_selector('#talk-reply article')
   page.goto(base+'?onsite=1&check=1')
   see('journey')
   assert page.evaluate('pure.visitor.talk.preferences().mode==="stroller"')
   act('resumeTour');see('trip')
   act('shareTrip');page.wait_for_selector('.fl-qr')
   snap('share-offline')
   act('connectPhone')
   page.wait_for_selector('#access-ip')
   act('enablePhone');page.wait_for_selector('.visit-access .fl-qr')
   act('shareTrip');page.wait_for_selector('.fl-qr')
   url=owner.evaluate('pure.visitor.fieldLink.card.url')
   assert 'pair=' in url and 'shared=1' in url
   act('journey');act('connectPhone')
   act('spotCode')
   page.select_option('#fl-point','S01')
   page.wait_for_selector('.fl-qr')
   with page.expect_download() as poster:act('flDownload')
   png=poster.value.path().read_bytes()
   assert png[:4]==b'\x89PNG'
   act('journey');act('connectPhone')
   page.wait_for_selector('#received-spot')
   page=profile()
   page.goto(url)
   see('shareTrip')
   snap('invite')
   act('flConfirm');see('trip')
   act('startLeg');see('onsiteLeg')
   snap('leg')
   act('scanSpot')
   page.locator('#fl-scan input[type=file]').last.set_input_files({'name':'spot.png','mimeType':'image/png','buffer':png})
   page.wait_for_selector('[data-act=flConfirm]')
   assert '传统豆腐坊' in page.inner_text('#panel')
   print('PASS downloaded point poster decoded locally as S01')
   snap('confirm')
   act('flConfirm');see('confirmed')
   snap('connected')
   assert not owner.locator('#received-spot [data-act=spot]').count()
   act('sendPoint')
   owner.wait_for_selector('#received-spot [data-id="S01"]')
   owner.locator('#received-spot [data-id="S01"]').click()
   owner.wait_for_selector('#panel[data-view=poi]')
   assert owner.evaluate('pure.visitor.trip.stops[0]==="S01"&&!pure.visitor.journey.confirmed')
   print('PASS explicit send to computer without changing the host trip')
   page.reload();see('journey')
   assert '传统豆腐坊' in page.inner_text('#panel')
   act('nearby');see('nearby')
   snap('nearby')
   act('photoSpots');see('photoSpots')
   snap('photos')
   act('photoSave')
   act('askPark');fill('#question','这是什么地方？');act('submitQuestion')
   page.wait_for_selector('#talk-reply article')
   snap('guest-guide')
   assert not any('DEEPSEEK' in x for x in page.evaluate('Object.values(localStorage)'))
   page=owner
   act('journey');act('resumeTour');see('trip')
   act('scanSpot');fill('#fl-input','S01');act('flResolve');act('flConfirm');see('confirmed')
   assert page.evaluate('pure.visitor.trip.exit==="GATE_NORTH"&&pure.visitor.trip.rest===10&&pure.visitor.trip.deadline>Date.now()')
   act('journey');act('adjustTour')
   assert page.input_value('#replan [name=exit]')=='GATE_NORTH'
   assert page.input_value('#replan [name=rest]')=='10'
   act('journey');act('memory');act('forgetGuide')
   assert not page.evaluate('pure.visitor.talk.preferences().profile')
   act('journey');act('resumeTour')
   for _ in range(8):
    if not page.evaluate('!!pure.visitor.trip'):break
    nxt=page.evaluate('pure.visitor.journey.target()')
    assert nxt
    act('scanSpot');fill('#fl-input',nxt);act('flResolve');act('flConfirm');see('confirmed')
   act('backGate','[data-id=GATE_NORTH]');see('onsiteLeg')
   assert '北门' in page.inner_text('#panel')
   print('PASS return to selected gate after confirming final stop')
   act('journey');act('connectPhone');act('disablePhone')
   page.wait_for_selector('#access-ip')
   assert not errors,errors
   print('PASS local-only mobile session and guest handoff')
  except Exception:
   print(page.locator('body').inner_text()[:360],errors[:4])
   page.screenshot(path=out/'error.jpg',quality=88)
   raise
  finally:browser.close()
finally:
 server.terminate()
 server.wait()
