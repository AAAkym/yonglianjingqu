import {withBrowser,project} from './playwright-pure.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {resolve} from 'node:path'
const dataDir=process.argv[2]?resolve(process.argv[2]):undefined
const dest=resolve(process.argv[3]||resolve(project,'.runtime/puregs/accept'))
const proof=resolve(dest,'screens')
await mkdir(proof,{recursive:true})
const report={steps:[],started:new Date().toISOString(),passed:false}
const save=()=>writeFile(resolve(dest,'walkthrough.json'),JSON.stringify(report,null,2)+'\n')
const check=async(name,actual,condition)=>{
  const ok=Boolean(condition(actual))
  console.log(ok?'PASS':'FAIL',name,JSON.stringify(actual).slice(0,360))
  report.steps.push({name,ok,actual})
  await save()
  assert.ok(ok,name)
}
const arch='BR_01_WHITE_ARCH',timber='BR_02_TIMBER_SLUICE'
const control=(p,act,id)=>p.locator('button[data-act="'+act+'"]'+(id==null?'':'[data-id="'+id+'"]')+':visible').first()
const click=(p,act,id)=>control(p,act,id).click({timeout:18000})
const read=(p,fn,arg)=>p.evaluate(fn,arg)
const wait=(p,fn)=>p.waitForFunction(fn,null,{timeout:90000})
const ready=p=>wait(p,()=>!pure.world.tween&&!pure.world.busy&&pure.world.live&&
  (pure.world.room||pure.world.field.stats.complete&&pure.world.field.revision===pure.world.field.stats.revision))
const shot=async(p,name)=>{
  await ready(p)
  await p.screenshot({path:resolve(proof,name+'.png'),animations:'disabled',timeout:60000})
}
const open=async(p,url)=>{
  p.setDefaultTimeout(90000)
  await p.goto(url+'?check=1')
  await wait(p,()=>window.pure?.ready||document.getElementById('loading').classList.contains('fail'))
  if(!(await read(p,()=>window.pure?.ready)))throw Error(await p.locator('#progress').textContent())
  await ready(p)
}
const door=async(p,k)=>{
  await click(p,'enter',k)
  await wait(p,()=>!!pure.world.room&&!pure.world.busy)
  await check('室内资产与门扇 '+k,await read(p,()=>{
    const w=pure.world,r=w.room
    const ns=new Set(r.root.children.map(c=>c.name.slice(0,3)))
    return {id:r.id,baked:r.baked,leaves:r.leaves.length,probe:r.probe.name||!!r.probe.image,
      prefixes:[...ns],outside:w.returnPoint.mode}
  }),v=>v.id===k&&v.baked>10&&v.leaves===2&&v.probe&&v.prefixes.length===1&&v.prefixes[0]===k)
  await shot(p,k+'-inside')
  await click(p,'station','1')
  await shot(p,k+'-process')
  await click(p,'bill')
  await check('室内体验透明计价 '+k,await p.locator('#panel').innerText(),s=>s.includes(k==='S01'?'¥38':'¥58')&&s.includes('参考价'))
  await shot(p,k+'-prices')
  await click(p,'close')
  const before=await read(p,()=>pure.world.camera.position.toArray())
  await p.keyboard.down('ArrowDown')
  await p.waitForTimeout(480)
  await p.keyboard.up('ArrowDown')
  const after=await read(p,()=>pure.world.camera.position.toArray())
  await check('室内手动行走 '+k,{before,after},({before:a,after:b})=>Math.hypot(a[0]-b[0],a[2]-b[2])>.04)
  await click(p,'exit')
  await wait(p,()=>!pure.world.room&&!pure.world.busy)
  await ready(p)
  await check('出门精确恢复外景 '+k,await read(p,()=>{
    const w=pure.world,r=w.returnPoint
    return {positionError:w.camera.position.distanceTo(r.outside.p),angle:w.camera.quaternion.angleTo(r.outside.q),
      mode:w.mode,draw:w.field.stats.draw}
  }),v=>v.positionError<.0001&&v.angle<.0001&&v.draw>0&&v.mode!=='room')
}

await withBrowser(async({page:p,context,url,errors,external})=>{
  const go=(act,id)=>click(p,act,id)
  try{
    await open(p,url)
    const initial=await read(p,()=>{
      const w=pure.world,c=w.collider
      return {width:w.canvas.width,height:w.canvas.height,model:w.spec.sha256,steps:w.spec.steps,count:w.spec.gaussians,
        trainingViews:w.views.length,poi:Object.keys(w.park.pois).length,nodes:Object.keys(w.park.nodes).length,
        visible:c.mesh.visible,depthColor:c.occluder.material.colorWrite,faces:c.mesh.geometry.index.count/3,
        outdoor:w.field.scene.children.map(m=>m.material.type),gpu:w.gpu,
        vr:!!navigator.xr,immersive:false,test:w.spec.test,survey:w.park.data.survey}
    })
    initial.immersive=await read(p,async()=>!!(await navigator.xr?.isSessionSupported('immersive-vr')))
    report.model=initial.model
    await check('1080p 原生实景开场',initial,v=>v.width===1920&&v.height===1080&&v.poi===106&&v.nodes>=104&&v.count>=4e6&&v.count<=8e6&&v.steps===30000&&!v.test)
    await check('室外只绘制高斯，碰撞壳无颜色',{objects:initial.outdoor,visible:initial.visible,occluder:initial.depthColor,faces:initial.faces},
      v=>!v.visible&&!v.occluder&&v.objects.length===1&&v.objects[0]==='RawShaderMaterial'&&v.faces>10000)
    await shot(p,'01-home')
    const hits=await read(p,()=>{
      const w=pure.world,c=w.collider
      const out=[]
      for(const id of ['A04','F03','S01','S02','P08','F01']){
        const target=w.park.pois[id].three_pos
        const frame=w.envelope.focus(target)
        const ray=w.ray.ray.clone()
        ray.origin.copy(frame.p)
        ray.direction.fromArray(target).sub(frame.p).normalize()
        const hit=c.pick(ray),q=hit&&w.park.nearestStop(hit.point.toArray())
        out.push({id,hit:!!hit,picked:q?.id||null,height:hit?+hit.point.y.toFixed(2):null})
      }
      return out
    })
    await check('重建表面射线拾取',hits,a=>a.some(v=>v.id===v.picked))
    await go('workshops')
    await go('offer','S01')
    await go('navigate','S01')
    await check('热门区顺路跨桥',await read(p,()=>({start:pure.world.route.start,bridges:pure.world.route.bridges,to:pure.world.route.nodes.at(-1),
      support:pure.world.nav.track.percent})),v=>v.start==='FERRIS_PLAZA'&&v.bridges.includes(timber)&&v.to==='WORKSHOP_TOFU_DOOR')
    await shot(p,'02-referral')
    await door(p,'S01')
    await check('曝光、详情、导航、虚拟进店去重',await read(p,()=>pure.campaign.report('S01')),r=>r.counts.every(n=>n===1)&&r.rate===100)
    await go('cancel')
    await go('workshops');await go('poi','S02')
    await go('navigate','S02')
    await door(p,'S02')
    await go('cancel')
    await go('home')
    await ready(p)
    await go('plan')
    await p.locator('#origin').selectOption('GATE_NORTH')
    await p.locator('#wish').fill('两大一小，孩子1米1，预算150元以内，只有3小时，不走回头路')
    await go('solve')
    await wait(p,()=>pure.active==='result')
    await check('儿童口语身高、票务与时限',await read(p,()=>{
      const a=pure.plan
      return {free:a.intent.freeChildren,gate:a.gateMax,total:a.costMax,time:a.time,solver:a.solverMs,stops:a.stops,
        distance:a.route?.meters}
    }),v=>v.free===1&&v.gate===120&&v.total<=150&&v.time<=180&&v.solver<100&&v.distance>1)
    await shot(p,'03-budget')
    await go('lead')
    await wait(p,()=>pure.world.nav?.active&&!pure.world.tween&&pure.world.nav.s>.25)
    await check('领航实际沿路移动',await read(p,()=>({distance:pure.world.nav.s,mode:pure.world.nav.kind,
        support:pure.world.nav.track.percent})),r=>r.distance>0)
    await p.keyboard.down('KeyW')
    await p.waitForTimeout(420)
    await p.keyboard.up('KeyW')
    await check('WASD 立即接管',await read(p,()=>({active:pure.world.nav?.active,paused:pure.world.nav?.paused,
        route:pure.world.route?.meters,mode:pure.world.mode})),v=>!v.active&&v.paused&&v.route>0)
    await go('resume')
    await wait(p,()=>pure.world.nav?.active)
    await go('pause')
    await go('cancel')
    await go('plan')
    await p.locator('#wish').fill('两大一小孩子一米三，150元，3小时')
    await go('solve')
    await wait(p,()=>pure.active==='result')
    await check('半价未核实时保留费用上界',await read(p,()=>[pure.plan.gateMin,pure.plan.gateMax,pure.plan.conditional]),a=>a[0]===150&&a[1]===180&&a[2])
    if(await control(p,'cancel').count())await go('cancel')
    await go('plan')
    await p.locator('#wish').fill('两位大人，预算20元，只有15分钟')
    await go('solve');await wait(p,()=>pure.active==='result')
    await check('超预算不生成误导路线',await read(p,()=>[pure.world.nav,pure.plan.route]),a=>a.every(x=>x===null))
    await go('close')
    await go('comfort')
    await p.locator('#origin').selectOption('GATE_NORTH')
    const variant=async i=>{
      await go('variant',i)
      return read(p,()=>{
        const r=pure.world.route
        return r&&{mode:r.mode,stops:r.stops,bridges:r.bridges,meters:r.meters,maxSlope:r.maxSlope,shade:r.shade,
          slopeCoverage:r.slopeCoverage,shadeCoverage:r.shadeCoverage,hit:pure.world.nav.track.percent}
      })
    }
    const normal=await variant(0)
    await check('原路线经白拱桥',normal,r=>r.bridges.includes(arch))
    const flat=await variant(1)
    await check('平坡改走木栈桥并停在对岸',flat,r=>r.bridges.includes(timber)&&!r.bridges.includes(arch)&&r.stops.includes('COW_OVERLOOK'))
    await p.locator('#panel details summary').first().click()
    await shot(p,'04-stroller')
    const shade=await variant(2)
    await check('林荫路线对比与室内停靠',shade,r=>r.mode==='shade'&&r.stops.includes('S01')&&r.shade>=normal.shade)
    await shot(p,'05-shade')
    await variant(0)
    await go('close')
    const staff=await context.newPage()
    await open(staff,url)
    const op=(act,id)=>click(staff,act,id)
    await op('ops')
    const status=()=>read(staff,()=>({badge:!document.querySelector('#simulation').hidden,team:pure.dispatch?.after.length,
      warning:pure.dispatch?.bridges[0],after:pure.dispatch?.after.map(t=>({team:t.team,delay:t.delay,bridges:t.route.bridges})),
      layers:pure.world.layers.scene.children.length}))
    await check('运营态显式模拟与峰值预警',await status(),a=>a.badge&&a.team===6&&a.warning.before===300&&a.layers>1)
    await op('congest')
    await check('白拱桥拥堵触发六班分流',await status(),a=>a.team===6&&a.warning.after<=65&&a.after.some(t=>!t.bridges.includes(arch)))
    await shot(staff,'06-dispatch')
    await op('before')
    await check('对比分流前后热力',await read(staff,()=>[pure.before,pure.world.layers.routes.length]),a=>a[0]&&a[1]===1)
    await op('after')
    await op('closure',arch)
    await check('封桥后所有班级绕行',await status(),a=>a.team===6&&a.warning.after===0&&a.after.every(t=>!t.bridges.includes(arch)))
    await wait(p,()=>pure.park.closed.has('BR_01_WHITE_ARCH'))
    await check('独立导览页无需刷新即改道',await read(p,()=>({bridges:pure.world.route?.bridges,stops:pure.world.route?.stops,
      rerouted:pure.log.some(e=>e.event==='reroute')})),a=>a.rerouted&&!a.bridges.includes(arch)&&a.stops.includes('COW_OVERLOOK'))
    await shot(staff,'07-closure')
    await op('opTab','funnel')
    await shot(staff,'08-funnel')
    await go('cancel')
    await go('workshops')
    await op('publish','S02')
    await wait(p,()=>pure.offer?.id==='S02')
    await check('跨窗口引流更新',await p.locator('#panel .offer').innerText(),s=>s.includes('酒坊')&&s.includes('演示模拟态'))
    await op('opTab','facilities')
    await op('closure','S02')
    await wait(p,()=>pure.park.status('S02')==='暂停接待')
    await check('暂停接待后撤下商户推荐',await read(p,()=>pure.offer?.id),id=>id==='S01')
    await op('opTab','dispatch')
    await op('reset')
    await wait(p,()=>!pure.park.closed.size&&!pure.park.unavailable.size)
    await staff.close()
    await p.bringToFront()
    await go('close')
    await go('home')
    await ready(p)
    const ground=await read(p,()=>{
      const w=pure.world,park=w.park
      const choices=[]
      for(const id of ['FERRIS_PLAZA','GATE_NORTH','GATE_WEST','WORKSHOP_TOFU_DOOR','WORKSHOP_WINE_DOOR',
        'BR_01_WHITE_ARCH_A','BR_02_TIMBER_SLUICE_A',...Object.keys(park.nodes).filter(id=>!park.nodes[id].indoor)]){
        const pos=w.findLanding(id)
        if(!pos)continue
        const dir=w.camera.getWorldDirection(pos.clone()).setY(0).normalize().multiplyScalar(1.3)
        const walk=w.collider.step(pos,dir)
        choices.push({id,pos:pos.toArray(),forward:walk.point.distanceTo(pos),blocked:walk.blocked})
        if(!walk.blocked&&choices.length>=4)break
      }
      return choices
    })
    await check('真实碰撞壳存在可用落脚面',ground.slice(0,12),r=>r.length>0)
    if(ground.length){
      const target=ground.find(r=>!r.blocked)||ground[0]
      await read(p,id=>pure.world.land(id,true,740),target.id)
      await ready(p)
      const orig=await read(p,()=>({pos:pure.world.foot.toArray(),q:pure.world.camera.quaternion.toArray(),mode:pure.world.mode}))
      await go('lift');await ready(p)
      await check('原地升空',await read(p,()=>[pure.world.mode,pure.world.camera.position.y]),a=>a[0]==='air'&&a[1]>10)
      await go('lift');await ready(p)
      const now=await read(p,()=>({pos:pure.world.foot.toArray(),q:pure.world.camera.quaternion.toArray(),mode:pure.world.mode}))
      await check('原位降落与朝向恢复',{orig,now},({orig:a,now:b})=>a.mode===b.mode&&
        a.pos.every((v,i)=>Math.abs(v-b.pos[i])<.001)&&a.q.every((v,i)=>Math.abs(v-b.q[i])<.0001))
      await shot(p,'09-ground')
    }
    await go('home');await ready(p)
    await p.setViewportSize({width:390,height:844})
    await go('plan')
    await shot(p,'10-mobile')
    const mobile=await read(p,()=>{
      const r=id=>{const a=document.getElementById(id).getBoundingClientRect();return [a.x,a.y,a.right,a.bottom]}
      return {dock:r('dock'),panel:r('panel'),inner:innerWidth,width:document.body.scrollWidth}
    })
    await check('手机面板与底部工具不重叠',mobile,m=>m.width===m.inner&&m.panel[3]<m.dock[1]&&m.dock[2]<=m.inner)
    await check('离线无外部请求、无脚本错误',{errors,external},a=>!a.errors.length&&!a.external.length)
    report.passed=report.steps.every(row=>row.ok)
  }catch(error){
    report.failure=String(error);report.errors=errors;report.external=external
    await p.screenshot({path:resolve(dest,'failure.png'),timeout:10000}).catch(()=>{})
    throw error
  }finally{
    report.finished=new Date().toISOString()
    await save()
  }
},{dataDir})
