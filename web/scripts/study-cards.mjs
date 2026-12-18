// Select visitor-safe fields only. Keep source/price/operations data out of the guide.
import {readFileSync,writeFileSync} from 'node:fs'
import {placeBook,validMode} from '../src/guide/core.mjs'
const get=f=>JSON.parse(readFileSync(new URL('../public/data/'+f,import.meta.url),'utf8').replace(/^\uFEFF/,''))
const book=placeBook(get('park_spatial_contract.json'))
const source=get('yanxue_routes.json')
const mapped=new Map([
 ['北门主入口与游客中心','GATE_NORTH'],['牛岛（木楝花下）','F03'],['木楝花下（牛岛）','F03'],
 ['稻田餐厅（田野厨房）','F01'],['田野厨房（稻田餐厅）','F01'],['阳光草坪','SUNSHINE_LAWN_N'],
 ['作坊街 · 豆腐坊','S01'],['作坊街（戏楼/老街）','S09'],['永瓷工坊（作坊街）','S06'],
 ['动物表演（肥米粒萌宠乐园）','P19'],['农耕长廊（小森林营地）','C02']
])
const ambiguous={
 '肥米粒萌宠乐园（北区）':['G08','G11','G06'],'肥米粒萌宠乐园（南区）':['P26','P15','P29'],
 '小森林营地':['C01','C02','C04'],'滨水沙滩 / 亲水平台':['G01','C05'],
 '永瓷工坊 & 暨阳书画社':['S06','S04'],'作坊街（豆腐坊 / 永联美术馆）':['S01','S08'],
 '小猪跳水 & 肥米粒萌宠乐园':['P14','P19'],'小森林营地 & 农家土灶':['C04','C02']
}
const routes=source.routes.map(r=>({
 id:r.id,name:r.name,mode:validMode(r.recommendedMode)?r.recommendedMode:'balanced',
 visits:r.stops.map((s,i)=>{
  const candidate=mapped.get(s.location)||s.targetId
  const o=book.get(candidate),id=o&&(mapped.has(s.location)||o.name===s.location)?candidate:null
  const options=id?[]:(ambiguous[s.location]||[]).filter(x=>book.has(x))
  const stay=Number(s.duration.match(/\d+/)?.[0])||null
  const window=/^\d\d:\d\d[-–~]\d\d:\d\d$/.test(s.timeRange)?s.timeRange:''
  return {id,visitId:r.id+'-'+(i+1),location:s.location,options,stay,window}
 })
}))
const safe={version:source.version,routes}
writeFileSync(new URL('../src/guide/routes.json',import.meta.url),JSON.stringify(safe,null,2)+'\n')
console.log(routes.map(r=>[r.name,r.visits.length,r.visits.filter(v=>!v.id).map(v=>v.location)]))
