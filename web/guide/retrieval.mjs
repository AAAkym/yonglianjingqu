import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import {placeBook,Paths} from '../src/guide/core.mjs'
import {shots,keywords,synonyms} from '../src/guide/places.mjs'

export const data=JSON.parse(readFileSync(new URL('../public/data/park_spatial_contract.json',import.meta.url),'utf8').replace(/^\uFEFF/,''))
export const book=placeBook(data)
export const paths=new Paths(data,book)
export const catalog=Object.fromEntries([...book].map(([id,o])=>[id,{name:o.name,region:o.group,story:o.story}]))
const docs=[...book.values()].map(o=>({
  id:o.id,title:o.name,text:[keywords(o),o.story,shots[o.id]?.tip].filter(Boolean).join('。'),
  source:o.kind==='卫生间'||o.service&&!o.audio?'农耕园导览图':o.audio?'点位讲解':'园区路网'
}))
for(const [id,title,text] of [
 ['ROUTING','推车与树荫','推婴儿车或带长者可以选推车少坡路线，避开已标注台阶和不适合推车的路段。树荫路线依据路网遮阴估计。最后一段和临时封路请看现场。'],
 ['CHECKIN','扫码定位','扫码或输入现场短码，核对门牌后点击我在这里。三维预览不会修改位置，未确认时显示参考起点。'],
 ['SHARING','同行路线','在行程里分享路线，朋友扫码预览后导入。只分享停靠顺序和步行偏好，默认不分享位置与聊天记录。'],
 ['STATUS','开放与场次','没有实时营业、票价、余票、客流或演出时刻数据。请向游客中心或现场工作人员确认。'],
 ['WORKSHOPS','作坊街','想了解手艺，可以依次参观豆腐坊、酒坊和永联戏楼。豆腐坊和酒坊支持三维进屋预览。']
])docs.push({id,title,text,source:'游园说明'})
// Short names and full narration complement each other for terse spoken requests.
const texts=[...docs.map(o=>o.text),...docs.map(o=>{
 const p=book.get(o.id)
 return p?[p.name,p.hint,synonyms[p.id],p.kind==='卫生间'?'洗手间 厕所 如厕':''].filter(Boolean).join(' '):o.title
})]
const version=createHash('sha256').update('bge-small-zh-v1.5:q8:cls:2').update(JSON.stringify(texts)).digest('hex')
const entry=fileURLToPath(new URL('encode.py',import.meta.url))

export class VectorIndex{
  constructor(){this.seq=0;this.jobs=new Map()}
  close(){
    clearTimeout(this.idle)
    const child=this.child;this.child=null;this.ready=null
    if(child?.pid)child.kill()
    for(const task of this.jobs.values()){clearTimeout(task.timer);task.reject(Error('vector_unavailable'))}
    this.jobs.clear()
  }
  async start(build=false){
    if(this.ready)return this.ready
    // Child does not inherit any credentials, proxy settings or application secrets.
    const keys=['PATH','SystemRoot','TEMP','TMP','USERPROFILE','LOCALAPPDATA','APPDATA','HOME']
    const env=Object.fromEntries(keys.filter(k=>process.env[k]).map(k=>[k,process.env[k]]))
    // A single sub-millisecond matrix product does not need a BLAS thread pool.
    Object.assign(env,{OPENBLAS_NUM_THREADS:'1',OMP_NUM_THREADS:'1',MKL_NUM_THREADS:'1',NUMEXPR_NUM_THREADS:'1'})
    const child=this.child=spawn(process.env.YONGLIAN_PYTHON||(process.platform==='win32'?'python':'python3'),
      ['-X','utf8','-u',entry,...(build?['--build']:[])],{windowsHide:true,env,stdio:['pipe','pipe',build?'inherit':'ignore']})
    const stop=()=>{if(child===this.child)this.close()}
    child.once('error',stop);child.once('exit',stop);child.stdin.on('error',stop)
    createInterface({input:child.stdout}).on('line',line=>{
      if(this.child!==child)return
      let r
      try{r=JSON.parse(line)}catch{return stop()}
      const task=this.jobs.get(r.id)
      if(!task)return
      clearTimeout(task.timer);this.jobs.delete(r.id)
      if(r.error)task.reject(Error('vector_encoding'))
      else task.resolve(r)
      if(!this.jobs.size){clearTimeout(this.idle);this.idle=setTimeout(stop,30000);this.idle.unref()}
    })
    this.ready=this.request({docs:texts,version},build?120000:14000)
    return this.ready
  }
  request(payload,wait=5000){
    clearTimeout(this.idle)
    return new Promise((resolve,reject)=>{
      if(!this.child||this.jobs.size>12)return reject(Error('vector_busy'))
      const id=++this.seq,timer=setTimeout(()=>this.close(),wait)
      this.jobs.set(id,{resolve,reject,timer})
      this.child.stdin.write(JSON.stringify({id,...payload})+'\n')
    })
  }
  async find(query){
    await this.start()
    const {scores}=await this.request({query})
    if(!Array.isArray(scores)||scores.length!==texts.length||!scores.every(Number.isFinite))throw Error('vector_invalid')
    return scores
  }
}
export const index=new VectorIndex()
const terms=s=>new Set(Array.from(s.slice(1),(_,i)=>s.slice(i,i+2)))
export async function retrieve(q,{focus,limit=6,engine=index}={}){
 const scores=await engine.find(q).catch(()=>null)
 const norm=q.toUpperCase().replace(/\s/g,''),pairs=terms(norm)
 const hits=docs.map((d,i)=>{
  const exact=norm.includes(d.title)||new RegExp('(?:^|[^A-Z0-9])'+d.id+'(?:$|[^A-Z0-9])').test(norm)
  const alias=synonyms[d.id]?.split(' ').some(x=>norm.includes(x))||false
  let match=0
  for(const t of pairs)if(d.text.includes(t))match++
  const lexical=match/Math.max(pairs.size,1)
  const dense=scores?Math.max(scores[i],scores[i+docs.length])*.75+(scores[i]+scores[i+docs.length])*.125:0
  const score=dense+lexical*.35+(exact?.64:alias?.38:0)+(focus===d.id?.18:0)
  return {...d,score,dense,lexical,exact,alias}
 }).sort((a,b)=>b.score-a.score).slice(0,limit)
 return {method:scores?'BGE-zh + 关键词':'关键词',hits}
}
if(process.argv.includes('--build-index')){
 try{console.log(await index.start(true))}finally{index.close()}
}
