import {entrances,nodeOf,options,publicStop} from '../tour.mjs'
import {merchants} from '../merchants.mjs'
import {esc,group,pair,fine,chip,action,meters,htmlButton as button,vistas} from './content.js'
import {photos} from './trails.mjs'
import {categories,merchantIds,services,photoGuide,serviceNotes,walkingChoices,validOrigin} from './explore-data.mjs'

const photoKey='yonglian-photo-favourites-v1'
const photoIds=Object.keys(photoGuide)
const labels={GATE_NORTH:'北门游客中心广场',GATE_WEST:'西门检票广场',W01:'水乐园售票处',W14:'水乐园总台'}
const walking=row=>row.meters>0?meters(row.meters)+' · 约 '+row.minutes+' 分钟':'与起点共用路口'
const routeNote=row=>row.blockedReturn?'无法接回下一站':row.extra==null?'':row.extraMinutes?'绕行约 '+row.extraMinutes+' 分钟':'沿途可达'

export class Explore {
  constructor(visitor){
    this.v=visitor
    this.p=visitor.p
    this.g=visitor.g
    this.favourites=new Set()
    try{
      const ids=JSON.parse(localStorage.getItem(photoKey)||'[]')
      for(const id of ids)if(photoIds.includes(id))this.favourites.add(id)
    }catch{}
  }
  label(id){return labels[id]||this.p.name(id)}
  origin(id){
    return [id,this.v.journey?.origin?.(),this.g.start,'GATE_NORTH'].find(key=>validOrigin(this.p,key))
  }
  choices(ids,from=this.from,mode=this.mode,includeHere=false){
    return walkingChoices(this.p,{ids,from,mode,includeHere,next:this.v.journey?.target?.()})
  }
  nearby(id){
    const list=this.choices(merchantIds,id,this.g.style||'balanced').slice(0,2)
    const shortcuts=group([chip('nearby','附近服务',id),chip('photoSpots','拍照机位',id)])
    return '<section class="explore-links">'+(list.length?'<h3>顺路看看</h3>':'')+
      list.map(r=>button('spot','<span class="type-seal">'+esc(merchants[r.id].kind)+'</span><span><strong>'+
        esc(this.label(r.id))+'</strong><small>'+walking(r)+'</small></span><small>'+esc(routeNote(r)||'查看')+'</small>',
        r.id,'shop-row')).join('')+shortcuts+'</section>'
  }
  open(page,id){
    this.from=this.origin(id)
    this.mode=this.v.journey?.state?.()?.trip?.mode||this.g.style||'balanced'
    this.category='全部'
    this.subject='推荐'
    if(page==='nearby')this.services()
    else this.photos(photoIds.includes(this.from)?this.from:null)
  }
  location(){
    const stops=this.p.data.pois.filter(p=>publicStop(this.p,p.id)&&!this.p.unavailable.has(p.id)).map(p=>p.id)
    const ids=[...new Set([this.from,this.origin(),...entrances,'WEST_PIER_HUB',...stops])]
    const places=ids.filter(id=>validOrigin(this.p,id)).map(id=>{
      const p=this.p.pois[id]
      return '<option value="'+esc(id)+'"'+(this.from===id?' selected':'')+'>'+esc(this.label(id)+(p?' · '+id:''))+'</option>'
    }).join('')
    const modes=Object.entries(options).map(([key,value])=>'<option value="'+key+'"'+(key===this.mode?' selected':'')+'>'+esc(value)+'</option>').join('')
    return '<div class="explore-location"><label>参考起点<select id="explore-from">'+places+
      '</select></label><label>步行偏好<select id="explore-mode">'+modes+'</select></label></div>'
  }
  bind(page){
    const from=document.getElementById('explore-from'),mode=document.getElementById('explore-mode')
    if(!from||!mode)return
    from.onchange=mode.onchange=()=>{
      this.from=this.origin(from.value)
      this.mode=Object.hasOwn(options,mode.value)?mode.value:'balanced'
      if(page==='nearby')this.services()
      else this.photos(this.selected)
    }
  }
  detour(row){
    const next=this.v.journey?.target?.(),{id}=row
    if(!next||next===id||id===this.from||row.blockedReturn||!publicStop(this.p,id))return ''
    const attrs='data-from="'+esc(this.from)+'" data-mode="'+esc(this.mode)+'"'
    return button('detour','顺路去',id,'chip',attrs)
  }
  actions(row){
    const nav=row.meters>0?button('exploreRoute','带我去',row.id,'explore-go'):''
    return '<div class="explore-tools">'+this.detour(row)+nav+'</div>'
  }
  line(row){
    const {id}=row
    const bridge=row.bridges.length?' · 过 '+row.bridges.length+' 座桥':''
    const caption=routeNote(row)||(row.meters===0?this.p.name(row.nearNode):serviceNotes[id]||merchants[id]?.hint)
    const name=publicStop(this.p,id)?button('spot',esc(this.label(id)),id,'explore-title'):'<b>'+esc(this.label(id))+'</b>'
    return '<article class="explore-line"><div>'+name+'<small>'+walking(row)+bridge+'</small>'+
      (caption?'<small class="explore-note">'+esc(caption)+'</small>':'')+'</div>'+this.actions(row)+'</article>'
  }
  services(){
    const rows=this.choices(this.category==='全部'?services:categories[this.category],this.from,this.mode,this.category!=='全部')
    const tabs=group(['全部',...Object.keys(categories)].map(k=>chip('serviceKind',k,k,k===this.category)))
    const target=this.v.journey?.target?.()
    const note='步行距离估算至相邻路口。'+(target&&rows.some(r=>r.extra!==null)?'绕行按接回「'+esc(this.label(target))+'」估算，不含停留。':'')
    const panel=this.location()+tabs+fine(note)+
      (rows.map(row=>this.line(row)).join('')||'<p>此条件下没有可达的设施，可换个起点或步行偏好。</p>')
    this.g.panel('nearby','附近服务','步行参考 · '+rows.length+' 处',panel,
      '<div class="explore-contact">'+fine('卫生间、母婴室、医务点及停车场未标注，请按现场指示或向工作人员确认。')+
      group([chip('serviceKind','找咨询点','咨询票务'),chip('photoSpots','拍照机位',this.from)])+'</div>')
    this.bind('nearby')
  }
  photos(requested){
    const rows=this.choices(photoIds,this.from,this.mode,true)
      .filter(r=>this.subject==='推荐'||(this.subject==='收藏'?this.favourites.has(r.id):photoGuide[r.id].subject===this.subject))
    const row=rows.find(r=>r.id===requested)||rows[0]
    this.selected=row?.id
    const tabs=group(['推荐','水岸','街巷','乐园','收藏'].map(k=>chip('photoKind',k,k,k===this.subject)))
    const list=rows.map(({id,minutes,meters:m})=>
      button('photoSelect','<img alt="" loading="lazy" src="./field/source/'+photos[id]+'.jpg"><span>'+esc(photoGuide[id].title)+
      '</span><small>'+esc(this.label(id))+(m?' · '+minutes+' 分钟':' · 同路口')+'</small>',id,'explore-thumb','aria-pressed="'+(id===this.selected)+'"')).join('')
    const panel=this.location()+tabs+(row?
      this.feature(row)+'<div class="explore-grid">'+list+'</div>':
      '<p>'+(this.subject==='收藏'?'这里展示已收藏且可达的机位。点「推荐」选择喜欢的画面，再点「收藏」。':'没有可达的机位，可换个起点或步行偏好。')+'</p>')
    this.g.panel('photoSpots','拍照机位','构图建议 · '+rows.length+' 处',panel,
      row?pair(action('spot','查看景点',row.id,true),row.meters?action('exploreRoute','导航到附近',row.id):action('nearby','找附近服务',row.id)):
       action('photoKind','查看推荐','推荐'))
    this.bind('photoSpots')
  }
  feature(row){
    const {id}=row,q=photoGuide[id],saved=this.favourites.has(id)
    const ref='./field/source/'+photos[id]+'.jpg',index=vistas.findIndex(([camera])=>camera===q.camera)
    const links=[chip('photoSave',saved?'已收藏':'收藏',id,saved)]
    if(!this.v.fieldMode&&index!==-1)links.push(chip('capture','看航拍机位',index))
    links.push('<a class="chip" href="'+ref+'" download="'+esc(q.title)+'.jpg">保存参考图</a>')
    links.push(this.detour(row))
    return '<article class="explore-shot"><div><img src="'+ref+'" alt="'+esc(q.title)+'航拍参考"><span>实拍参考 · 航拍视角</span></div>'+
      '<strong>'+esc(q.title)+'</strong><small>'+esc(this.label(id))+' · '+walking(row)+'</small>'+
      '<p>'+esc(q.tip)+'</p>'+fine(esc(q.light))+
      fine('地面参考点 · '+esc(this.p.name(row.nearNode))+'。请以现场可进入区域为准。')+group(links)+'</article>'
  }
  action(act,id){
    switch(act){
      case 'nearby':case 'photoSpots':this.open(act,id);break
      case 'serviceKind':
        if(id==='全部'||Object.hasOwn(categories,id)){this.category=id;this.services()}
        break
      case 'photoKind':
        if(['推荐','水岸','街巷','乐园','收藏'].includes(id)){this.subject=id;this.photos()}
        break
      case 'photoSelect':this.photos(id);break
      case 'photoSave':
        if(!photoIds.includes(id))break
        if(this.favourites.has(id))this.favourites.delete(id)
        else this.favourites.add(id)
        this.photos(id)
        try{localStorage.setItem(photoKey,JSON.stringify([...this.favourites]))}
        catch{this.g.notice('浏览器无法保存收藏，仅当前页面可见。')}
        break
      case 'exploreRoute':{
        const row=this.choices([id],this.from,this.mode,true)[0]
        if(!row){this.g.notice('这段路当前不通，请重新选择。');break}
        this.g.ref=null
        this.g.start=nodeOf(this.p,this.from)
        this.g.style=this.mode
        this.g.navigate(id)
        break
      }
      default:return false
    }
    return true
  }
}
