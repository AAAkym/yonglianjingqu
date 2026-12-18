import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PurePark,ARCH} from '../src/pure/park.mjs'
import {fitTrip,timeline,restoreState,validRoute,remainingPlan,minutesLeft} from '../src/pure/journey-core.mjs'

const data=JSON.parse(readFileSync(new URL('../public/vr/site.json',import.meta.url)))
const from='GATE_NORTH',exit='GATE_WEST',mode='balanced',stops=['S01','S02','F03','P08']
const start=1435
test('fit respects walking time, fixed first, rest, gate and midnight rollover',()=>{
  const p=new PurePark(data)
  const out=fitTrip(p,{from,stops,first:'S02',minutes:300,rest:20,exit,start})
  assert.equal(out.stops[0],'S02')
  assert.deepEqual(new Set(out.stops),new Set(stops))
  assert.equal(out.rows[0].arrive.slice(0,2),'00')
  const route=timeline(p,from,out.stops,mode,start+20)
  const back=validRoute(p,out.stops.at(-1),[exit])
  assert.equal(out.time,route.elapsed+20+back.walkMin)
  assert.equal(out.distance,route.meters+back.meters)
  assert.equal(fitTrip(p,{from,stops,minutes:10,rest:10,first:'S02'}),null)
})
test('as the budget grows the route retains at least as many stops, and never overruns',()=>{
  const p=new PurePark(data)
  let count=0
  for(const minutes of [15,30,45,60,75,95,120,200]){
    const result=fitTrip(p,{from,stops,minutes,rest:10,exit})
    if(!result){assert.equal(count,0);continue}
    assert.ok(result.time<=minutes)
    assert.ok(result.stops.length>=count)
    count=result.stops.length
    assert.deepEqual(new Set([...result.stops,...result.omitted]),new Set(stops))
  }
  assert.equal(count,4)
})
test('closed stops and a fallback viewpoint are never reported as successful visits',()=>{
  const p=new PurePark(data)
  p.facility('S02',true)
  p.facility(ARCH,true)
  assert.equal(validRoute(p,from,['F03']),null)
  const out=fitTrip(p,{from,stops,minutes:300})
  assert.deepEqual(out.omitted,['S02','F03'])
  assert.equal(fitTrip(p,{from,stops,minutes:300,first:'S02'}),null)
})
test('invalid, private or excessively long itineraries are refused',()=>{
  const p=new PurePark(data)
  for(const change of [{from:'unknown'},{mode:'constructor'},{minutes:Infinity},{rest:NaN},{exit:'S01'},{first:'A04'},
    {stops:null},{stops:['S01','S01']},{stops:['S07']},{stops:[...stops,'A04','P16','P05','P29','W01']}]){
    assert.equal(fitTrip(p,{from,stops,...change}),null)
  }
  assert.equal(validRoute(p,'S01',['__proto__']),null)
})
test('re-anchoring after a check-in preserves the deadline, gate and rest and updates the estimate',()=>{
  const p=new PurePark(data)
  const t={deadline:600000,minutes:100,rest:10,exit}
  const next=remainingPlan(p,t,'S01',stops.slice(1),mode,start)
  assert.equal(next.exit,exit)
  assert.equal(next.elapsed,t.rest+timeline(p,'S01',stops.slice(1),mode).elapsed+validRoute(p,'P08',[exit]).walkMin)
  assert.equal(minutesLeft(next,90000),9)
  assert.equal(minutesLeft(next,600001),0)
  assert.equal(minutesLeft({minutes:120}),120)
})
test('saved preview never marks a visitor as arrived, and malformed states are safe',()=>{
  const p=new PurePark(data)
  const input={version:2,confirmed:'S01',trip:{stops,origin:'S01',deadline:600000,exit,finish:'93:99'},
    visited:['S01','S01','unknown'],station:1,preview:true,arrived:true,progress:14}
  const load=changes=>restoreState(p,JSON.stringify({...input,...changes}))
  const state=load()
  assert.equal(state.arrived,false)
  assert.deepEqual(state.visited,['S01'])
  assert.equal(state.progress,14)
  assert.equal(state.trip.exit,exit)
  assert.equal(state.trip.finish,'')
  assert.deepEqual(restoreState(p,JSON.stringify(state)),state)
  assert.equal(load({station:4}).trip,undefined)
  assert.equal(load({confirmed:'unknown'}).confirmed,null)
  assert.equal(load({version:0}),null)
  assert.equal(restoreState(p,'{'),null)
})
