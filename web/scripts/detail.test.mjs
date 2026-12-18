import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera} from 'three'
import {setCapture,cameraData} from '../src/pure/field.js'
import {detailAtlas,detailBudget,displayRatio,DetailWindow,PageUploads} from '../src/pure/detail.mjs'
import {Envelope} from '../src/pure/flight.mjs'

const read=name=>JSON.parse(readFileSync(new URL('../public/vr/'+name+'.json',import.meta.url)))
const catalog=read('stream'),views=read('cameras')
const cam=i=>cameraData(setCapture(new PerspectiveCamera(),views[i],960/610),610,'lite')

test('DPR follows the display within a per-mode pixel budget, without undersampling CSS',()=>{
  assert.equal(displayRatio(1536,864,1.25,'lite'),1.25)
  assert.equal(displayRatio(390,844,3,'lite'),2)
  assert.equal(displayRatio(960,610,1.5,'overview'),1)
  assert.equal(displayRatio(3840,2160,1.5,'lite'),1)
  assert.ok(displayRatio(1600,960,2,'lite')**2*1600*960<=2700001)
})

test('fixed detail pages stay in bounds across flight, zoom and late requests',()=>{
  for(const n of [detailBudget('lite',960,'SwiftShader'),detailBudget('lite',390,'gpu'),detailBudget('lite',960,'gpu')]){
    const spec=detailAtlas(structuredClone(catalog),n)
    assert.ok(spec.total<catalog.total/3)
    const pages=new DetailWindow(spec)
    for(const t of spec.tiles)t.cache=[{offset:t.offset[0]}]
    let stale=0
    for(const id of [1325,1500,143,1505,490,1325]){
      const prev=spec.tiles.filter(t=>t.demand===2)
      pages.select(cam(id))
      for(const tile of prev)if(tile.demand!==2){
        stale++
        assert.equal(pages.take(tile),null)
      }
      const active=spec.tiles.filter(t=>t.demand===2)
      assert.ok(active.length>0&&active.length<=n)
      for(const t of active)if(!t.cache[2]){
        const off=pages.take(t)
        assert.ok(off>=spec.count[0]&&off+t.count[2]<=spec.total)
        t.cache[2]={offset:off}
      }
      const cached=spec.tiles.filter(t=>t.cache[2])
      assert.ok(cached.length<=n)
      assert.equal(new Set(cached.map(t=>t.cache[2].offset)).size,cached.length)
      assert.ok(active.every(t=>t.cache[2]))
      assert.ok(active.reduce((sum,t)=>sum+t.count[2],0)>active.reduce((sum,t)=>sum+t.count[0],0))
    }
    assert.ok(stale>0)
  }
})

test('overview mode allocates only the immutable first layer',()=>{
  const s=detailAtlas(catalog,0)
  assert.equal(s.overviewOnly,true)
  assert.equal(s.total,catalog.count[0])
  assert.equal(s.gaussians,s.total)
  assert.equal(catalog.total,catalog.count.reduce((a,b)=>a+b))
})

test('GPU slot replacement waits for the matching sort even when frames coalesce',()=>{
  const q=new PageUploads(),writes=[]
  const draw=()=>q.flush((val,id)=>writes.push([id,val]))
  q.stage(17,'lake')
  draw()
  assert.deepEqual(writes,[])
  q.commit()
  q.stage(17,'bridge')
  draw()
  assert.deepEqual(writes,[[17,'lake']])
  q.commit()
  q.stage(18,'canal')
  q.commit()
  q.stage(17,'shop')
  q.commit()
  draw()
  assert.deepEqual(writes,[[17,'lake'],[17,'shop'],[18,'canal']])
  q.stage(34,'deferred')
  q.clear()
  q.commit()
  draw()
  assert.equal(writes.length,3)
})

test('default point framing stays close to the original camera lens',()=>{
  const envelope=new Envelope(views),park=read('site')
  for(const p of park.pois.filter(p=>p.is_public)){
    const f=envelope.focus(p.three_pos,p.id==='S01'||p.id==='S02'?88:103)
    const src=envelope.poses[f.source]
    const zoom=Math.tan(src.fov*Math.PI/360)/Math.tan(f.fov*Math.PI/360)
    assert.ok(zoom<=1.18)
  }
})
