import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {PurePark} from '../src/pure/park.mjs'
import {FieldLink} from '../src/pure/field-link.js'
import {decodeFieldInput,decodeFieldLink,encodeFieldLink,pointAllowed,
  previewRoute,qrPattern,shareSnapshot,signCode,signId} from '../src/pure/field-code.mjs'
import {entrances,pier,stories} from '../src/tour.mjs'

const site=JSON.parse(readFileSync(new URL('../public/vr/site.json',import.meta.url),'utf8'))
const park=new PurePark(site)
const base='http://192.0.2.50:8773/?pair=demo-ticket&debug=1&ignored=yes#private'
const trip={gate:'GATE_WEST',voice:false,mode:'shade',origin:'F03',stops:['S01','S02']}
const encode=item=>encodeFieldLink(park,base,item)
const query=s=>new URLSearchParams(s)
test('All public signs, gates and the pier use round-trip short codes',()=>{
  const ids=[...new Set([...Object.keys(stories),...entrances,pier])]
  assert.equal(new Set(ids.map(signCode)).size,ids.length)
  for(const id of ids){
    const item={type:'point',id}
    assert.ok(pointAllowed(park,id),id)
    assert.equal(signId(park,'  '+signCode(id).toLowerCase()+'  '),id)
    assert.deepEqual(decodeFieldInput(park,encode(item)),item)
    assert.ok(!encode(item).includes('debug='))
  }
  assert.equal(signId(park,'ｓ０１'),'S01')
  assert.equal(decodeFieldInput(park,'W').id,'GATE_WEST')
  assert.equal(decodeFieldInput(park,'N').id,'GATE_NORTH')
})
test('Share a bounded public itinerary with the invitation, excluding profile, title, communications and app flags',()=>{
  const url=encode({type:'trip',trip:{...trip,title:'must-not-travel',memory:'private',chat:['a'],visited:['A04'],rows:['private']}})
  const u=new URL(url)
  assert.deepEqual([...u.searchParams.keys()],['pair','shared','tour','gate','origin','mode','voice'])
  assert.equal(u.hash,'')
  assert.equal(u.searchParams.get('pair'),'demo-ticket')
  assert.deepEqual(decodeFieldInput(park,url),{type:'trip',trip})
  assert.ok(previewRoute(park,trip)?.meters>0)
  assert.equal(decodeFieldLink(park,query('spot=S01')),null)
  assert.equal(decodeFieldLink(park,query('tour=S01,S02')),null)
})
test('Reject ambiguous links, private IDs, dangerous schemes, untrusted credentials and hidden access parameters',()=>{
  for(const bad of ['constructor','__proto__','LOGISTICS_GATE','S07','food','javascript:alert(1)','data:text/plain,x','file:///a?checkin=S01','https://usr:pw@example.invalid/?checkin=S01','x'.repeat(2200)])
    assert.equal(decodeFieldInput(park,bad),null)
  const url=encode({type:'trip',trip})
  for(const invalid of [url+'&checkin=S01',url+'&tour=A04',url.replace('shared=1','shared=3'),
    url.replace('voice=0','voice=yes'),url.replace('shade','constructor'),url.replace('F03','S07'),
    url.replace('GATE_WEST','S01'),url.replace('S02','S01'),url.replace('S02','S07'),
    'https://example.invalid/?checkin=S07','https://example.invalid/?checkin=S01&checkin=S02']){
    assert.equal(decodeFieldInput(park,invalid)?.type,'invalid')
  }
  assert.equal(shareSnapshot(park,{...trip,stops:Object.keys(stories).slice(0,9)}),null)
  assert.throws(()=>encodeFieldLink(park,'javascript:alert(1)',{type:'point',id:'S01'}))
})
test('Import requires confirmation and revalidates newly closed stops',()=>{
  const hits=[]
  const local=new PurePark(site)
  const panel=new FieldLink({
    p:local,g:{panel:()=>{},close:()=>{}},
    journey:{confirmSpot:id=>hits.push(id),importShared:data=>hits.push(data.stops.join(','))}
  })
  panel.preview({type:'point',id:'F03'})
  assert.deepEqual(hits,[])
  panel.action('flDismiss')
  panel.action('flConfirm')
  assert.deepEqual(hits,[])
  panel.preview({type:'point',id:'S01'})
  assert.equal(hits.length,0)
  panel.action('flConfirm')
  panel.action('flConfirm')
  assert.deepEqual(hits,['S01'])
  panel.preview({type:'trip',trip})
  panel.action('flConfirm')
  assert.deepEqual(hits,['S01','S01,S02'])
  panel.preview({type:'trip',trip})
  local.facility('S01',true)
  panel.action('flConfirm')
  assert.deepEqual(hits,['S01','S01,S02'])
  assert.equal(signId(local,'S01'),null)
})
test('The photo decoder recovers the original data from the locally generated QR pattern',()=>{
  const jsSource=readFileSync(new URL('../public/vr/jsQR.js',import.meta.url),'utf8')
  const self={}
  runInNewContext(jsSource,{self})
  for(const item of [{type:'point',id:'S01'},{type:'trip',trip:{...trip,stops:['S01','S02','A04','F03','P16','S08','S09',pier]}}]){
    const url=encode(item)
    const {size,black,svg}=qrPattern(url),stride=5,side=size*stride
    const pixels=new Uint8ClampedArray(side*side*4).fill(255)
    for(const [x,y] of black){
      assert.ok(x>=4&&y>=4&&x<size-4&&y<size-4)
      for(let j=0;j<stride;j++)for(let i=0;i<stride;i++){
        const index=((y*stride+j)*side+x*stride+i)*4
        pixels.fill(0,index,index+3)
      }
    }
    assert.match(svg,/role="img"/)
    assert.equal(self.jsQR(pixels,side,side)?.data,url)
  }
})
