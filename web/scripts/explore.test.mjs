import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {PurePark,ARCH} from '../src/pure/park.mjs'
import {vistas} from '../src/pure/content.js'
import {photos} from '../src/pure/trails.mjs'
import {Explore} from '../src/pure/explore.js'
import {walkingChoices,validOrigin,merchantIds,services,photoGuide} from '../src/pure/explore-data.mjs'
import {entrances,nodeOf,publicStop} from '../src/tour.mjs'

const source=JSON.parse(readFileSync(new URL('../public/vr/site.json',import.meta.url)))
const island='F03'
test('Service destinations are published places or marked gate plazas',()=>{
  const p=new PurePark(source)
  for(const id of services){
    assert.ok(publicStop(p,id)||entrances.includes(id))
    assert.ok(p.route('GATE_NORTH',[id]),id)
  }
  for(const from of ['S07','WORKSHOP_WINE_INDOOR','unknown','constructor','__proto__']){
    assert.equal(validOrigin(p,from),false)
    assert.deepEqual(walkingChoices(p,{from,ids:services}),[])
  }
  const rows=walkingChoices(p,{from:'P16',ids:['S07','unknown','constructor','P05','P05','P16']})
  assert.deepEqual(rows.map(r=>r.id),['P05'])
})

test('A shop across the river ranks behind the shorter actual walking route',()=>{
  const p=new PurePark(source)
  const [restaurant,stove]=walkingChoices(p,{from:'P16',ids:merchantIds})
  assert.deepEqual([restaurant.id,restaurant.meters,restaurant.minutes],['P05',182.3,3])
  assert.deepEqual([stove.id,stove.meters,stove.minutes],['C04',269.8,4])
  assert.equal(stove.bridges.length,1)
  assert.equal(restaurant.bridges.length,0)
  p.facility('P05',true)
  assert.equal(walkingChoices(p,{from:'P16',ids:merchantIds})[0].id,'C04')
})

test('Order by the extra walking length to rejoin an active itinerary',()=>{
  const p=new PurePark(source),from='P16',next='P08'
  const rows=walkingChoices(p,{from,ids:services,next})
  assert.equal(rows[0].id,'P05')
  assert.equal(rows[0].extra,0)
  for(const row of rows){
    const direct=p.route(nodeOf(p,from),[next])
    const via=p.route(nodeOf(p,from),[row.id,next])
    assert.ok(Math.abs(row.extra-(via.meters-direct.meters))<.11)
  }
  const alternatives=walkingChoices(p,{from,ids:['S01'],mode:'stroller'})
  assert.equal(alternatives[0].meters,p.route(nodeOf(p,from),['S01'],'stroller').meters)
  assert.equal(alternatives[0].nearNode,'WORKSHOP_TOFU_DOOR')
})

test('Shot cards link existing visitor points, local photos and real camera IDs',()=>{
  const p=new PurePark(source)
  for(const [id,shot] of Object.entries(photoGuide)){
    assert.ok(publicStop(p,id))
    assert.ok(vistas.some(item=>item[0]===shot.camera))
    assert.ok(existsSync(new URL('../public/field/source/'+photos[id]+'.jpg',import.meta.url)))
    assert.ok(p.route('GATE_NORTH',[id]))
  }
  p.facility(ARCH,true)
  assert.deepEqual(p.itinerary('GATE_NORTH',[island]).stops,['COW_OVERLOOK'])
  assert.deepEqual(walkingChoices(p,{from:'GATE_NORTH',ids:[island]}),[])
})

test('The two views reuse the same route origin but only the aerial viewer shows captures',()=>{
  const p=new PurePark(source)
  const rendered=[]
  const g={style:'balanced',panel:(key,title,kicker,body,footer)=>rendered.push(body+footer),navigate:id=>{g.destination=id}}
  const v={p,g,journey:{origin:()=> 'P16',target:()=>'P08'}}
  const e=new Explore(v)
  e.bind=()=>{}
  e.action('nearby')
  assert.match(rendered.at(-1),/data-act="detour" data-id="P05"[^>]*data-from="P16"/)
  assert.match(rendered.at(-1),/卫生间.*未标注/)
  e.action('serviceKind','出入口')
  assert.match(rendered.at(-1),/data-act="exploreRoute" data-id="GATE_NORTH"/)
  e.action('exploreRoute','P05')
  assert.equal(g.start,'PET_TRAIN_PLATFORM')
  assert.equal(g.destination,'P05')
  e.action('photoSpots')
  assert.match(rendered.at(-1),/data-act="capture"/)
  v.fieldMode=true
  e.action('photoSelect','S01')
  assert.doesNotMatch(rendered.at(-1),/data-act="capture"/)
  assert.match(rendered.at(-1),/传统豆腐坊门前青石街/)
  assert.equal(e.action('detour','F01'),false)
})
