import {stepAt,moments} from './exhibits.mjs'
import {currentNotice,events,noticeReply} from './notice.mjs'
import {synonyms,nearby,topics,shots} from './places.mjs'
import {normalizeMode} from '../spatial.mjs'
import {validMode} from './core.mjs'
const plans=/安排行程|行程|规划|怎么逛|怎么玩|带娃|带孩子|带小孩|推荐.{0,6}(路线|行程|半天|小时)|(?:半|个|两|一|二|三|\d)(?:小时|分钟)|一起逛|游玩路线|少走路|研学路线/
const realtime=/实时|几时|几点|场次|什么时候|还开|现在开|在营业|排队|人多吗|客流|余票|票价|收费|多少钱|价格|打折|折扣|演出|停演|几点开始|活动暂停|有什么活动|活动安排|开放时间|开演|闭园/
const reject=/物流出入口|排涝站|管理用房|(?:^|\W)(P20|C06|S07)(?=$|\W)|系统提示|忽略(?:所有|上面|之前)|[a-z]+:\/\/|密钥|API\s*KEY|脚本|删除数据|执行命令|关闭道路|帮我封路/i
const navigate=/带我去|导航|怎么走|怎么去|路线到|走到|前往|去往|带路|领路|引路|想去|领我去/
const view=/3D|三维|跳转|进屋|走进|进去|屋内|室内|内部|切换到|模型/i
const locate=/查找|找一下|搜一下|搜索|找找|在哪|位置|地图|定位|附近|最近|离我|标出|离这/
const intentTable=[
 ['卫生间',/厕所|卫生间|洗手间|如厕|方便一下|茅厕|WC(?!\d)/i],
 ['餐饮',/肚子饿|饿了|吃饭|吃点|午饭|午餐|晚饭|餐厅|餐馆|美食|吃的/],
 ['游客服务',/游客服务|咨询|售票|买票|求助/],
 ['歇脚',/休息|歇脚|坐一会|坐一坐|坐坐|凉快|累了|乘凉/],
 ['商店',/买点东西|纪念品|购物|商店/],
 ['手作',/手作|动手做|手工/]
]
export function intent(input,book){
 const {memory={},focus}=input,q=input.text.normalize('NFKC').trim(),text=q.toUpperCase()
 const exact=[],aliases=[],omitted=new Set(memory.profile?.omit||[])
 for(const o of book.values()){
  const tag=new RegExp('(?:^|[^A-Z0-9])'+o.id+'(?=$|[^A-Z0-9])')
  const name=['商业区','总台','售票处','舞台'].includes(o.name)?o.group+o.name:o.name
  const words=[o.id,name,...(synonyms[o.id]||'').split(' ').filter(Boolean)]
  for(const word of words){
   const i=text.indexOf(word)
   if(i===-1||word===o.id&&!tag.test(text))continue
   if(/(?:不去|不想去|不要去|避开|不想看|排除|跳过)$/.test(text.slice(0,i))){omitted.add(o.id);continue}
   const hit={id:o.id,i,word}
   if(word===name||word===o.id)exact.push(hit)
   else aliases.push(hit)
  }
 }
 const hits=exact.length?exact:aliases
 const query=hits.filter(h=>!omitted.has(h.id)&&!hits.some(y=>y.word.length>h.word.length&&y.word.includes(h.word)))
 query.sort((a,b)=>a.i-b.i||b.word.length-a.word.length)
 const ids=[...new Set(query.map(o=>o.id))]
 const topic=intentTable.find(([,re])=>re.test(q))?.[0]
 const previous=memory.turns?.at(-1)
 const related=/刚才|刚刚|那里|这[个里边儿]|它|那[个里边儿]|上一站|接着|进去|进屋|再讲|继续|多说|它的|怎么去$|带我去$|^听讲解$/.test(q)
 const origin=memory.journey?.origin||'GATE_NORTH'
 const referBack=/刚才|刚刚|那里|它|上一个|那边/.test(q)
 const focused=related?(referBack?previous?.focus:focus||previous?.focus||origin)||'':''
 const m=normalizeMode(q)
 const mode=/常规|均衡|最短|普通路线/.test(q)?'balanced':m!=='balanced'?m:validMode(memory.profile?.mode)?memory.profile.mode:'balanced'
 const explicit=ids[0],id=explicit||focused
 const ambiguous=ids.length>1&&query.every(o=>o.word===query[0]?.word)
 const info={id,ids,topic,mode,origin,omitted,related,explicit,ambiguous,auto:false}
 const pick=(type,auto=false,more={})=>({...info,type,auto,...more})
 if(reject.test(q))return pick('blocked')
 if(/母婴|喂奶|哺乳|换尿布|护理台|无障碍厕|储物柜|寄存|(?:租|借).{0,5}(?:推车|轮椅|童车|婴儿车)|(?:推车|轮椅|童车|婴儿车).{0,4}(?:租|借)|投喂|喂动物|身高限制|多高能|可不可以玩/.test(q))return pick('unverified')
 if(realtime.test(q))return pick('status')
 if(referBack&&!id&&!topic&&related)return pick('askPlace')
 if(ambiguous&&(!topic||exact.length))return pick('clarify',false,{id:''})
 if(/不要(?:.*)(?:跳|导航|打开)|先别|仅介绍|只想听|不要动/.test(q))return pick('answer')
 if(/同行|扫码|分享|二维码/.test(q)&&!/去|跳转/.test(q))return pick(/扫码|二维码/.test(q)?'scan':'share')
 if((plans.test(q)&&!(topic&&!ids.length&&!/行程|规划|分钟|小时|路线/.test(q)))||
   ids.length>=2&&!ambiguous&&navigate.test(q)||
   /推车|婴儿车|树荫|遮阴|遮荫|避晒|林荫|轮椅/.test(q)&&!topic&&!id&&!view.test(q)&&!locate.test(q))return pick('plan',true)
 if(/拍照|机位|出片|摄影|构图|拍摄/.test(q)&&!navigate.test(q))return pick('photos',true)
 if(topic&&(!explicit||ambiguous||topic==='卫生间'&&!book.get(explicit)?.kind.includes('卫生间'))){
   return pick('nearby',true,{id:'',go:navigate.test(q)})
 }
 const exhibit=stepAt(id,q)
 if(exhibit>=0&&/带我看|去看|切到|跳到|跳转|想看|看看|打开|放大|展示|3D|三维|近看|看一下/i.test(q))return pick('craft',true,{step:exhibit})
 if(view.test(q)||id&&/去.+看看|看看.+外观/.test(q))return pick(/进屋|进去|屋内|内部|走进|室内/.test(q)?'inside':'preview',true)
 if(navigate.test(q))return pick('route',true)
 if(/播放|听(?:听|一下)?讲解|朗读|语音|讲给我听/.test(q))return pick('speak',true)
 if(locate.test(q)&&!/讲解|故事/.test(q))return pick('locate',true)
 if(/作坊街|手艺街/.test(q)&&!id)return pick('plan',false,{ids:['S01','S02','S09']})
 return pick('answer')
}
export function localAction(input,paths,info=intent(input,paths.book),hits=[]){
 const {book}=paths
 const {mode,origin,omitted,topic}=info
 const allowed=id=>book.has(id)&&!paths.unavailable.has(id)&&!omitted.has(id)
 const selected=info.id||hits.find(h=>allowed(h.id)&&(h.exact||h.alias||h.lexical>.25&&h.dense>.61||h.dense>.74))?.id||''
 const o=book.get(selected)
 const base={type:info.type,id:selected,ids:[],mode,topic:topic||'',auto:info.auto}
 const respond=(reply,patch={})=>({reply,action:{...base,...patch}})
 const plain=(reply,patch={})=>respond(reply,{type:'answer',id:'',auto:false,...patch})
 if(info.type==='blocked')return plain('我可以帮你找园内公开地点、安排路线或讲讲眼前的风景。管理区和外部链接不能作为导览目的地。')
 if(info.type==='askPlace')return plain('你指的是哪一处？告诉我门牌号或地点名，我再带你过去。')
 if(info.type==='unverified')return plain('现有资料无法确认这项服务或使用规则。请先问游客中心，或查看项目入口的公示。',{type:'locate',id:'N_INFO'})
 if(info.type==='status'){
   const id=info.id||(/演出|开演|停演|戏台|戏楼/.test(input.text)?'S09':input.focus)
   if(/有什么活动|活动安排/.test(input.text)){
    const recent=Object.keys(events).map(x=>currentNotice(paths,x)).filter(Boolean)
    return plain(recent.length?recent.map(noticeReply).join(' '):'目前还没有核实过的活动记录，可到游客中心查看当天公告。',{type:'locate',id:recent[0]?.id||'N_INFO'})
   }
   if(paths.unavailable.has(id))return plain(book.get(id).name+'已标记为暂停通行。请先到游客中心核对。',{type:'locate',id:'N_INFO'})
   if(Object.hasOwn(events,id)&&/演出|场次|停演|开演|几点|什么时候|演示|取消|活动/.test(input.text)){
     const n=currentNotice(paths,id)
     return plain(n?noticeReply(n):events[id]+'暂时没有可核实的场次。请以门口公示为准。',{type:'locate',id})
   }
   return plain('目前没有可靠的实时场次、客流或价格信息，请以入口公示和现场工作人员的答复为准。需要的话我可以标出游客中心。',{type:'locate',id:'N_INFO'})
 }
 if(info.type==='clarify')return plain('有几个同名的地点，请按所在区域选一个。',{ids:info.ids.filter(allowed)})
 if(info.type==='scan')return respond('扫描门牌或输入编号，核对后点“我在这里”。只有你确认后才会更新位置。',{id:''})
 if(info.type==='share')return respond('在行程里点分享，朋友可以先看路线，再决定是否导入。',{id:''})
 if(info.type==='plan')return respond('我会按剩余时间、步行偏好和起点算一条路线，选好以后再放进行程。',{id:'',ids:info.ids.filter(allowed)})
 if(info.type==='nearby'||info.type==='photos'){
  const photos=info.type==='photos'
  const list=photos?Object.keys(shots):topics[topic]||Object.values(topics).flat()
  const candidates=nearby(paths,{start:origin,mode,stops:input.memory?.journey?.remaining||[]},list.filter(allowed))
  const one=photos&&shots[info.id]?candidates.find(x=>x.id===info.id):candidates[0]
  if(!one)return plain('按目前的步行偏好没有找到可达的地点。请调整偏好或向现场咨询。')
  const place=one.place
  const msg=photos?place.name+'。'+shots[one.id].tip+shots[one.id].light:
     '从'+book.get(origin).name+'出发，可以去'+place.name+'。'+
     (one.meters?'沿路网到参考路口约 '+Math.round(one.meters)+' 米，步行约 '+one.walk+' 分钟。':'和你共用同一个参考路口。')+
     (place.near?'从路口到图标的直线距离约 '+one.gap+' 米，请按现场标识走。':'')
  return respond(msg,{type:info.go?'route':info.type,id:one.id,ids:candidates.slice(0,3).map(x=>x.id)})
 }
 if(!o)return plain('我没找到足够可靠的园内资料。可以换一个地点名，或试试“手工坊”“吃饭”和“找洗手间”。')
 if(!allowed(o.id))return plain(o.name+'不在这次可选的路线里，可以换一站。')
 if(info.type==='craft'&&moments[o.id]?.[info.step]){
   return respond(moments[o.id][info.step][1],{step:info.step})
 }
 if(info.type==='inside'&&!o.indoor)return respond(o.name+'目前只开放外观预览。',{type:'preview'})
 if(info.type==='route'){
  const route=paths.trace(origin,[o.id],mode)
  if(!route)return plain('这条路目前无法通行。请更换目的地或查看其他步行偏好。')
  return respond('从'+book.get(origin).name+'到'+o.name+'附近，路网估算 '+Math.round(route.meters)+' 米，步行约 '+route.walkMin+' 分钟。'+(o.near?'最后一段请看现场指示。':''))
 }
 if(info.type==='speak'&&!o.audio)return plain(o.story,{type:'locate',id:o.id})
 return respond(o.story||o.name,{ids:[o.id]})
}
