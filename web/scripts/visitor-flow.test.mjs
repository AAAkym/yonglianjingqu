import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PurePark} from '../src/pure/park.mjs'
import {itineraries,validateTrip} from '../src/pure/trails.mjs'
import {merchants} from '../src/merchants.mjs'
import {publicStop,stories} from '../src/tour.mjs'
import {exitAtlas} from '../src/pure/sort.mjs'
const json=name=>JSON.parse(readFileSync(new URL('../public/vr/'+name,import.meta.url),'utf8'))
const park=new PurePark(json('site.json'))
test('All visitor tags are public, routable, and have recorded narration',()=>{
  const ids=Object.keys(merchants)
  assert.equal(ids.length,11)
  for(const id of ids){
    assert.ok(publicStop(park,id)&&stories[id])
    assert.deepEqual(park.itinerary('GATE_NORTH',[id]).stops,[id])
    assert.ok(readFileSync(new URL('../public/field/audio/'+id+'.mp3',import.meta.url)).length>1000)
  }
})
test('The narrated walks use distinct reachable stops and reject closures and unknown IDs',()=>{
  for(const r of itineraries){
    const trip=validateTrip(park,{stops:r.ids})
    assert.deepEqual(park.itinerary(trip.gate,trip.stops).stops,r.ids)
  }
  for(const stops of [['S01','S01'],['NONE'],[],['constructor'],['S02','GATE_NORTH']])
    assert.equal(validateTrip(park,{stops}),null)
  park.facility('S01',true)
  assert.equal(validateTrip(park,{stops:['S01']}),null)
  park.facility('S01',false)
})
test('Returning from a workshop reserves non-overlapping tile ranges and keeps the source intact',()=>{
  const spec=json('stream.json')
  for(const id of ['S01','S02']){
    const after=exitAtlas(spec,park.pois[id].three_pos)
    assert.ok(after.total<=5800000)
    const ranges=after.tiles.flatMap(t=>t.offset.slice(0,t.maxLod+1).map((offset,i)=>[offset,t.count[i]]))
    let next=0
    for(const [start,size] of ranges.sort((a,b)=>a[0]-b[0])){
      assert.equal(start,next)
      next+=size
    }
    assert.equal(next,after.total)
    assert.ok(after.tiles.some(t=>t.maxLod===2))
    assert.ok(after.tiles.every(t=>t.maxLod>=1))
    assert.ok(spec.tiles.every(t=>!t.maxLod))
  }
})
