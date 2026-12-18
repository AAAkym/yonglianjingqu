import {icon} from './icons.js'
export const $=id=>document.getElementById(id)
export const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
export const btn=(act,label,c='',glyph='',attrs='')=>'<button type="button" data-go="'+esc(act)+'" class="'+c+'" '+attrs+'>'+(glyph?icon(glyph):'')+label+'</button>'
export const note=s=>'<p class="yl-note">'+s+'</p>'
export const row=s=>'<div class="yl-row">'+s+'</div>'
export const strong=(act,label,glyph='')=>btn(act,label,'solid',glyph)
export const dist=m=>m>=1000?(m/1000).toFixed(1)+' 公里':Math.round(m)+' 米'
const direct={
 S01:['tofu','豆腐坊门脸实拍'],A04:['wheel','摩天轮航拍'],P08:['lake','湖区航拍参考'],
 F03:['island','牛岛水岸航拍'],G10:['net','游乐设施实景参考'],P29:['ranch','马场实景参考'],
 WEST_PIER_HUB:['quay','西门码头区域航拍'],F06:['gate','园道实景参考'],C01:['camp','营地区实景参考']
}
const zones={
 S:['workshops','作坊街'],A:['rides','游乐区'],W:['water','水上乐园'],
 F:['fields','牛岛及周边'],P:['pet','萌宠乐园'],G:['pet','萌宠乐园'],C:['south','马场南片区']
}
export function album(o){
 const files=[]
 if(!o)return files
 const src=direct[o.id]
 if(src)files.push({src:'/field/source/'+src[0]+'.jpg',label:src[1]})
 const zone=/^[SAWFPGC]\d\d$/.test(o.id)?zones[o.id[0]]:null
 if(zone){
  const [file,name]=o.id==='P29'?zones.C:zone
  files.push({src:'/guide/field-'+file+'.webp',label:name+'航拍 · 区域参考'})
 }
 if(['S01','S02','S09'].includes(o.id)){
   files.push({src:'/guide/scene-'+o.id+'.jpg',label:o.name+'外观 · 3D 模型'})
   files.push({src:'/guide/scene-'+o.id+'-inside.jpg',label:(o.id==='S09'?'戏楼飞檐':o.name+'室内')+' · 3D 模型'})
 }
 if(o.group==='作坊区')files.push({src:'/field/source/canal.jpg',label:'作坊区水岸 · 区域参考'})
 return files
}
export function picture(o){
 const list=album(o)
 if(!list.length)return ''
 const {src,label}=list[0]
 return '<button type="button" data-go="gallery:'+o.id+'" class="yl-picture" aria-label="查看'+esc(o.name)+'参考图">'+
  '<img src="'+src+'" alt="'+esc(label)+'" loading="lazy"><span>'+esc(label)+'</span><i>'+(list.length>1?list.length+' 张　':'')+'放大</i></button>'
}
export function showGallery(g,id,index=0){
 const o=g.book.get(id),list=album(o),item=list[index]
 if(!item)return
 let dialog=$('yl-gallery')
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='yl-gallery'
  dialog.setAttribute('aria-label','实景与模型对照')
  $('journal').append(dialog)
  dialog.addEventListener('close',()=>dialog.remove())
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
  let touch
  dialog.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0].clientX:null},{passive:true})
  dialog.addEventListener('touchend',e=>{
    const dx=touch===null?0:e.changedTouches[0].clientX-touch
    if(Math.abs(dx)>70)showGallery(g,id,Math.max(0,Math.min(dialog.step-Math.sign(dx),list.length-1)))
  },{passive:true})
  dialog.addEventListener('keydown',e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();showGallery(g,id,(dialog.step+list.length+(e.key==='ArrowLeft'?-1:1))%list.length)
   }
  })
 }
 dialog.step=index
 dialog.innerHTML='<section><div class="yl-storyhead"><b>'+esc(o.name)+'　'+(index+1)+' / '+list.length+'</b>'+btn('dismissPicture','','bare','close','aria-label="关闭对照"')+'</div>'+
    '<img class="yl-wide" src="'+item.src+'" alt="'+esc(item.label)+'"><p>'+esc(item.label)+'</p>'+
    '<div class="yl-thumbs">'+list.map(({src,label},k)=>btn('frame:'+k,'<img src="'+src+'" alt="'+esc(label)+'">','','','aria-pressed="'+(index===k)+'"')).join('')+'</div>'+
    row(btn('dismissPicture','返回导览')+strong('galleryView:'+id,'进 3D 看看','cube'))+'</section>'
 dialog.dataset.point=id
 if(!dialog.open)dialog.showModal()
}
