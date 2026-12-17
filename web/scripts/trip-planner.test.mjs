import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import data from '../public/data/park_spatial_contract.json' with {type:'json'}
import {Park} from '../src/spatial.mjs'
import {entrances,options,stories,publicStop} from '../src/tour.mjs'
import {readDemand,recommendations,schedule,exportTrip,profiles,topics} from '../src/trip-planner.mjs'
import {parseYanxue} from '../src/yanxue-bridge.mjs'
const park=new Park(data)
const defaults=readDemand(park,'')
test('source is pinned to the two audited upstream Git blobs',()=>{
  for(const [file,sha] of [['auto-extract','47a0a9c46122f5ad239214f25b98c8fad6d9b7a3'],['resource-match','422996054724d2c361b069c20471a809dd06c3b2']]){
    const data=readFileSync(new URL('../vendor/yanxue-pricing-lab/demand-'+file+'.ts',import.meta.url))
    assert.equal(createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),sha)
  }
})
test('recognize school, group, precise time window, interests and west gate',()=>{
  const school=readDemand(park,'小学三年级 40 人，北门出发，上午 9 点到 11 点，想看农耕和非遗。')
  assert.equal(school.profile,'primary_low')
  assert.equal(school.people,40)
  assert.equal(school.minutes,120)
  assert.equal(school.gate,'GATE_NORTH')
  assert.deepEqual(school.interests,['farm','craft'])
  const family=readDemand(park,'下午两点西门出发，一家四口玩两个半小时，推车，想去牛岛再到摩天轮')
  assert.equal(family.gate,'GATE_WEST')
  assert.equal(family.mode,'stroller')
  assert.equal(family.start,'14:00')
  assert.equal(family.minutes,150)
  assert.equal(family.people,4)
  assert.deepEqual(family.pins,['F03','A04'])
  assert.equal(readDemand(park,'上午九点半到十一点十五分想观察水豚').minutes,105)
  assert.equal(readDemand(park,'1个半小时').minutes,90)
  assert.equal(readDemand(park,'一小时二十分钟').minutes,80)
  assert.equal(readDemand(park,'下午2:00至2:45').minutes,45)
  assert.equal(readDemand(park,'半小时').minutes,30)
})
test('accept upstream demand input without loading private resources',()=>{
  const d=readDemand(park,{audienceProfile:'primary_high',peopleCount:37,durationHours:2.5,startTime:'10:30',
    specialConstraints:'需要少坡',planDirections:['非遗传承/文化手作','自然科普/生态探究'],selectedInternalCaseIds:['S07']})
  assert.equal(d.profile,'primary_high')
  assert.deepEqual(d.interests,['craft','nature'])
  const best=recommendations(park,d)[0]
  assert.ok(best.rows[0].wait===10 && best.elapsed<=150)
  assert.ok(!best.route.stops.includes('S07'))
  assert.equal(best.route.mode,'stroller')
  assert.deepEqual(best.missed,[])
})
test('routes for all 10 audiences × 8 themes × 2 gates × 3 walking modes honor time and access',()=>{
  let n=0
  for(const profile of Object.keys(profiles))for(const interest of Object.keys(topics)){
    for(const gate of entrances)for(const mode of Object.keys(options)){
      const d={...defaults,profile,gate,mode,interests:[interest],people:profile.startsWith('primary')?40:3}
      const plans=recommendations(park,d)
      assert.ok(plans.length)
      for(const p of plans){
        assert.ok(p.elapsed>0&&p.slack>=0&&p.elapsed+p.slack===d.minutes)
        assert.equal(p.route.start,gate)
        assert.equal(p.route.mode,mode)
        assert.ok(p.rows.length>=1 && p.rows.length<=8)
        assert.deepEqual(p.route.stops,[...new Set(p.rows.map(r=>r.id))])
        assert.ok(p.route.stops.every(id=>publicStop(park,id)))
        assert.deepEqual(p.missed,[])
        assert.equal(p.elapsed,p.rows.reduce((sum,r)=>sum+r.walk+r.stay+r.wait,0))
        if(mode==='stroller')assert.ok(p.route.edges.every(e=>e.stroller_ok))
        if(profile==='elderly_leisure')assert.ok(p.rows.every(r=>r.walk>=Math.ceil(r.meters/48)))
      }
      if(plans[1])assert.ok(plans[1].route.meters<plans[0].route.meters)
      n++
    }
  }
  assert.equal(n,480)
})
test('different themes lead to different POIs and explicit pins are preserved in order',()=>{
  const named=readDemand(park,'西门出发，2小时，只去牛岛和摩天轮')
  assert.deepEqual(recommendations(park,named)[0].route.stops,['F03','A04'])
  assert.ok(recommendations(park,readDemand(park,'想拍照，避开牛岛')).every(p=>!p.route.stops.includes('F03')))
  const farm=recommendations(park,{...defaults,interests:['farm']})[0]
  const animals=recommendations(park,{...defaults,interests:['animals']})[0]
  assert.ok(!farm.route.stops.some(id=>animals.route.stops.includes(id)))
  const withPins={...defaults,pins:['P08','S03'],minutes:200}
  for(const p of recommendations(park,withPins))assert.deepEqual(p.route.stops.slice(0,2),withPins.pins)
})
test('no avoidable return to the west in the family example',()=>{
  const d=readDemand(park,'亲子3人2小时，西门出发，带推车，想看小动物和手艺')
  const main=recommendations(park,d)[0]
  const permutations=list=>list.length===1?[list]:list.flatMap(s=>permutations(list.filter(x=>x!==s)).map(rest=>[s,...rest]))
  const shortest=Math.min(...permutations(main.route.stops).map(ids=>park.route(d.gate,ids,d.mode).meters))
  assert.equal(main.route.meters,shortest)
})
test('budget overflow is surfaced and an edit can restore a feasible timetable',()=>{
  const d={...defaults,minutes:45}
  const full=schedule(park,d,['S01','P08'],{S01:44,P08:15})
  assert.ok(full.slack<0)
  const shorter=schedule(park,d,['S01','P08'],{S01:10,P08:5})
  assert.ok(shorter.slack>=0)
  assert.throws(()=>schedule(park,d,['S01'],{S01:0}))
  assert.throws(()=>recommendations(park,{...defaults,minutes:15,interests:['craft']}))
  for(const bad of [{people:0},{minutes:-5},{start:'26:00'},{start:'23:50'},{profile:'__proto__'},{gate:'C06'},{mode:'constructor'},{pins:['P20']},{interests:[]}]){
    assert.throws(()=>recommendations(park,{...defaults,...bad}))
  }
})
test('the exported visitor plan can be read back for all 104 stops, including duplicate labels',()=>{
  for(const id of Object.keys(stories)){
    const trip=schedule(park,defaults,[id])
    const payload=exportTrip(trip)
    const restored=parseYanxue(JSON.stringify(payload),park)
    assert.deepEqual(restored.stops,[id])
    assert.equal(restored.schedule[0].minutes,trip.rows[0].stay)
    assert.equal(restored.demand.audienceProfile,defaults.profile)
    assert.equal(restored.demand.durationHours,2)
    assert.equal(restored.demand.startTime,'09:00')
    assert.equal(payload.plan.schedule.length,1)
    assert.doesNotMatch(JSON.stringify(payload),/selectedInternalCaseIds|warehouse|userId|pricingEstimate/)
  }
})
