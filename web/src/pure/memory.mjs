import {normalizeMode} from '../spatial.mjs'

// Shared boundary for browser memory and the stateless guide service.
// Neither client nor server accepts arbitrary fields as profile instructions.
export const audiences={visitor:'朋友同行',family:'亲子家庭',elderly_leisure:'长者同行',kindergarten:'幼儿园',
  primary_low:'小学低中年级',primary_high:'小学高年级或初中',high_school:'高中或大学',
  corporate_relax:'休闲团建',corporate_team:'活力团建',corporate_party:'党建或工会'}
export const themes={farm:'农耕文化',animals:'萌宠观察',craft:'非遗手作',nature:'自然生态',photo:'拍照打卡',food:'田园美食',arts:'人文艺术',rides:'游乐体验'}
export const travelModes={balanced:'均衡游览',shade:'优先林荫',stroller:'推车少坡'}
export const key='yl-guide-memory-v1'
const favorites={farm:['C02','F07','F08','C04'],animals:['G11','P15','P09','P23'],craft:['S01','S06','S03','S02'],nature:['P08','F08','P07','G12'],photo:['F03','A04','G06','P08'],food:['F01','P05','C04'],arts:['S08','S04','S09','S06'],rides:['A04','A15','P17','A14']}
const gates=['GATE_NORTH','GATE_WEST']
const known=(obj,k)=>typeof k==='string'&&Object.hasOwn(obj,k)
const ids=(rows,check,max=8)=>Array.isArray(rows)?[...new Set(rows.filter(id=>typeof id==='string'&&check(id)))].slice(0,max):[]
export const hasCredential=text=>/(?:sk-[a-z0-9_-]{12,}|bearer\s+[a-z0-9_.-]{10,}|gh[pousr]_[a-z0-9]{20,}|github_pat_\w{20,})/i.test(text)
export function cleanText(value,limit=320){
  if(typeof value!=='string'||hasCredential(value))return ''
  return value.replace(/[\u0000-\u001f\u007f]/g,' ')
    .replace(/(?:https?:\/\/|www\.)\S+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\d\s-]{6,}\d[Xx]?)|(?:邮箱|住址|微信号?|身份证号?|电话|手机号?)\s*[：:]?\s*[^\s，。！？；,!?;]+/gi,'[已隐去]')
    .trim().slice(0,limit)
}
export function preferences(data,allowed){
  const p={}
  if(known(audiences,data?.profile))p.profile=data.profile
  if(known(travelModes,data?.mode))p.mode=data.mode
  const interests=ids(data?.interests,k=>known(themes,k))
  const omit=ids(data?.omit,allowed)
  if(interests.length)p.interests=interests
  if(omit.length)p.omit=omit
  return p
}
export function journeyData(j,allowed){
  const origin=j?.origin
  return {
    origin:typeof origin==='string'&&(gates.includes(origin)||allowed(origin))?origin:'',
    visited:ids(j?.visited,allowed,12),remaining:ids(j?.remaining,allowed),
    minutes:Number.isFinite(j?.minutes)&&j.minutes>=0?Math.min(1440,Math.floor(j.minutes)):null
  }
}
function exchanges(rows,allowed,brief=false){
  if(!Array.isArray(rows))return []
  return rows.slice(brief?-2:-4).flatMap(r=>{
    const question=cleanText(r?.question,brief?115:320)
    const reply=cleanText(r?.reply,brief?145:360)
    if(!question||!reply||typeof r.focus!=='string'||!allowed(r.focus))return []
    return [{question,reply,focus:r.focus,stops:ids(r.stops,allowed,5),
      mode:known(travelModes,r.mode)?r.mode:'balanced',offline:r.offline===true}]
  })
}
export function readMemory(value,allowed){
  return {profile:preferences(value?.profile,allowed),turns:exchanges(value?.turns,allowed,true),journey:journeyData(value?.journey,allowed)}
}
export function describe(profile,name){
  const p=profile||{}
  return [audiences[p.profile],travelModes[p.mode],p.interests?.map(k=>themes[k]).join('、'),
    p.omit?.length?'避开'+p.omit.map(name).join('、'):''].filter(Boolean).join(' · ')
}
export function originName(id,name){
  return id==='GATE_NORTH'?'北门':id==='GATE_WEST'?'西门':id?name(id):''
}

// The same bounded offline path is available over the static phone preview
// even when the API is completely absent there.
const eligible=(catalog,id)=>known(catalog,id)
function namedStops(text,catalog){
  const hits=[],excluded=new Set()
  for(const [id,{name}] of Object.entries(catalog)){
    for(const key of [id,name]){
      const index=text.indexOf(key)
      if(index<0||key===name&&Object.values(catalog).some(p=>p.name===name&&p!==catalog[id]))continue
      if(/(?:不要去|不想去|不去|避开|排除|跳过|不看)$/.test(text.slice(0,index)))excluded.add(id)
      else hits.push({id,index,end:index+key.length})
    }
  }
  const distinct=hits.filter(h=>!hits.some(o=>o.id!==h.id&&o.index<=h.index&&o.end>=h.end))
  return {names:[...new Set(distinct.sort((a,b)=>a.index-b.index).map(h=>h.id))],excluded}
}

export function filterSuggestions(ids,input,catalog){
  const {profile,journey}=input.memory||{}
  const skip=new Set([...(profile?.omit||[]),...namedStops(input.text,catalog).excluded])
  if(!/重游|再去|返回|回去|重访/.test(input.text)){
    for(const id of journey?.visited||[])skip.add(id)
  }
  return ids.filter(id=>eligible(catalog,id)&&!skip.has(id)).slice(0,5)
}

export function localGuide(input,catalog,reason,park){
  const {text,focus,context=[]}=input
  const {profile,turns,journey}=input.memory??readMemory(null,id=>eligible(catalog,id))
  const query=text.normalize('NFKC').replace(/\s+/g,'')
  let mode=normalizeMode(text)
  if(mode==='balanced'&&!/均衡|普通|默认/.test(text))mode=profile.mode||mode
  const reply=(reply,ids=[])=>({offline:true,provider:'本地导览',reason,mode,reply,stops:filterSuggestions(ids,input,catalog)})
  const name=id=>catalog[id]?.name||''
  if(/管理用房|排涝站|物流出入口|S07|C06|P20/.test(query))
    return reply('这里是园务区域。可以在地图上选择对游客开放的景点。')
  if(/(?:记住|记下)(?:我|我们|这次|我的|同行)/.test(query)&&!/[？?]|什么/.test(query))
    return reply('可以把这次提到的偏好保存到本机。点下方「从这一问提取偏好」，检查后按「保存偏好」。')
  if(/我.{0,4}(?:偏好|喜欢什么|同行|兴趣|记住了什么)|记得我|记住的/.test(query)){
    const label=describe(profile,name)
    return reply(label?'你保存的偏好是「'+label+'」。可以在导游记忆里修改。':'还没有保存偏好。可以在导游记忆里指定同行人和想看的主题。')
  }
  if(/(?:刚才|刚刚|上次|上个|上一).{0,6}(?:问了|问题|问的|说了)/.test(query)){
    return reply(turns.length?'你刚才问的是「'+turns.at(-1).question+'」。':'目前没有上一轮问答。')
  }
  if(/已游|去过哪|游过哪|走了哪|逛过哪|还剩多久|还剩多少|还有多长时间/.test(query)){
    const past=journey.visited.length?'已游站点有'+journey.visited.map(name).join('、')+'。':'当前还没有已游记录。'
    const time=journey.minutes==null?'没有设置剩余时间。':'预计还剩 '+journey.minutes+' 分钟。'
    return reply(past+time+(journey.remaining.length?'接下来计划去'+name(journey.remaining[0])+'。':''),journey.remaining)
  }
  const {names,excluded}=namedStops(query,catalog)
  const previous=turns.at(-1)
  const route=/路线|线路|怎么走|游玩|安排|行程|推荐|带孩子|小时|半天|导航|附近|下一站|去哪|换一|别的|其他选择/.test(query)
  const needsOther=/换一|别的|其他选择/.test(query)
  const follow=/刚才|刚刚|上一个|上次|上面|那儿|那里|它|再讲|再说|继续讲|第[一二三四五1-5]个/.test(query)
  let ids=names
  if(!ids.length&&follow&&previous&&!needsOther){
    const n=query.match(/第([一二三四五1-5])个/)?.[1]
    const index=n?Math.max(Number(n)||0,'一二三四五'.indexOf(n)+1)-1:0
    const target=previous.stops[index]||(!n&&previous.focus)
    if(!target)return reply('上一轮没有对应的景点，请选择想了解的站点。')
    ids=[target]
  }
  if(!ids.length&&route&&park){
    const origin=/西门/.test(query)?'GATE_WEST':/北门/.test(query)?'GATE_NORTH':journey.origin
    const start=park.pois[origin]?.nearest_nav_node||origin||'GATE_NORTH'
    const from=park.nodes[start]?start:'GATE_NORTH'
    const chosenTopics=Object.keys(themes).filter(id=>query.includes(themes[id].slice(0,2)))
    const interests=chosenTopics.length?chosenTopics:profile.interests||[]
    const shortlist=interests.flatMap(id=>favorites[id])
    const person=profile.profile==='family'?['P08','A04','G11']:profile.profile==='elderly_leisure'?['G06','P08','F06']:[]
    const seeds=[...new Set([...journey.remaining,...shortlist,...person,...context])]
    const fallback=park.plan(text,from,seeds.filter(id=>park.pois[id])).stops
    const candidates=filterSuggestions([...new Set([...seeds,...fallback])].filter(id=>id!==origin&&
      !(needsOther&&previous?.stops.includes(id))&&!park.unavailable?.has(id)),input,catalog)
    let minutes=journey.minutes??Infinity
    for(const id of candidates){
      const path=park.route(from,[...ids,id],mode)
      if(!path)continue
      const total=path.walkMin+[...ids,id].reduce((n,k)=>n+(park.pois[k]?.stay_min||0),0)
      if(total<=minutes)ids.push(id)
      if(ids.length>=3)break
    }
    if(!ids.length)return reply('在目前的时间和偏好下没有找到合适的下一站。可以调整行程或先休息。')
  }else if(!ids.length&&!excluded.size)ids=focus?[focus]:context
  const stops=filterSuggestions(ids,input,catalog)
  const selected=catalog[ids[0]]
  let message='可以点选一处景点听讲解，或告诉我想看的地方。'
  if(selected){
    if(route||ids.length>1){
      const prefix=journey.minutes==null?'':'按剩余约 '+journey.minutes+' 分钟估算，'
      message=stops.length?prefix+'可选景点有'+stops.map(name).join('、')+'。请在实景中确认路线和通行情况。':'这些地点已游览或已设为避开。'
    }else message=selected.name+'。'+selected.story
  }
  if(/营业|开放|价格|门票|票价|几点|排队|客流|天气|收费|多少钱|演出/.test(query))
    message='本地资料没有实时营业、票务或客流信息，请以现场公示为准。'+message
  return reply(message,stops)
}

// A tab holds at most four turns. Saving those turns on this device is opt-in.
// Only the newest two abridged pairs are presented to the next question.
export class GuideMemory{
  constructor(allowed,storage){
    this.allowed=allowed
    this.profile={}
    this.turns=[]
    this.keep=false
    this.local=false
    this.storage=storage
    try{
      this.storage??=globalThis.localStorage
      const saved=JSON.parse(this.storage?.getItem(key)||'null')
      this.profile=preferences(saved?.profile,allowed)
      this.local=saved?.local===true
      this.keep=saved?.keep===true
      if(this.keep)this.turns=exchanges(saved.turns,allowed)
    }catch{}
  }
  persist(){
    if(!this.storage)return false
    try{
      if(!this.keep&&!this.local&&!Object.keys(this.profile).length)this.storage.removeItem(key)
      else this.storage.setItem(key,JSON.stringify({profile:this.profile,local:this.local,keep:this.keep,
        turns:this.keep?this.turns:[]}))
      return true
    }catch{return false}
  }
  update(data,{keep=false,local=false}={}){
    this.profile=preferences(data,this.allowed)
    this.keep=keep
    this.local=local
    return this.persist()
  }
  add(turn){
    this.turns=exchanges([...this.turns,turn],this.allowed)
    return !this.keep||this.persist()
  }
  forget(){
    this.profile={}
    this.keep=false
    this.turns=[]
    // Forgetting the conversation must not silently switch a local-only visitor online.
    return this.persist()
  }
  context(journey){
    return readMemory({profile:this.profile,turns:this.turns,journey},this.allowed)
  }
}
