import {edgeUV} from './streets.mjs'
import L from 'leaflet'
import {matches,category} from './places.mjs'
import {load,store} from './core.mjs'
import {icon} from './icons.js'
export {category,filters} from './places.mjs'
// Screen units are PDF coordinates, not metres. In CRS.Simple north points up.
export const latlng=([x,y])=>[1780-y,x]
const paper=[[0,150],[1780,1450]]
const limits=[[-610,-480],[2430,2060]]
export {icon} from './icons.js'
const zones=[
 ['游乐区',463,330,310],['农家乐园',669,551,334],['水上乐园',1107,521,436],
 ['作坊街',1033,899,343],['萌宠乐园',614,1096,558],['小森林营地',634,1496,368]
]
export class Atlas{
  constructor(el,paths,onPlace){
    this.el=el;this.paths=paths;this.onPlace=onPlace
    this.map=L.map(el,{crs:L.CRS.Simple,minZoom:-2.75,maxZoom:2.6,zoomSnap:.125,zoomDelta:.625,
      zoomControl:false,attributionControl:false,maxBounds:limits,maxBoundsViscosity:.94})
    this.setLayer(load('yl.layer')==='printed'?'printed':'walking')
    this.scale=document.createElement('div')
    this.scale.className='yl-scale'
    el.append(this.scale)
    this.pins=L.layerGroup().addTo(this.map)
    this.line=L.layerGroup().addTo(this.map)
    this.map.on('zoomend moveend',()=>this.markers())
    this.map.on('click',e=>{
      const pt=e.containerPoint
      let pick=null,distance=23
      for(const o of paths.book.values()){
        if(!matches(o,this.filter))continue
        const d=this.map.latLngToContainerPoint(latlng(o.uv)).distanceTo(pt)
        if(d<distance){distance=d;pick=o.id}
      }
      if(pick&&this.map.getZoom()>-.45)this.onPlace(pick)
    })
    this.showAll()
  }
  setLayer(name){
    this.base?.remove()
    const printed=name==='printed'
    this.layer=name;this.el.dataset.layer=name
    this.base=L.layerGroup().addTo(this.map)
    const files=printed?['overview','park']:['walking-small','walking']
    for(const file of files){
      const layer=L.imageOverlay('/guide/'+file+'.webp',paper,{alt:printed?'农耕园原图':'按园区底图及模型路网绘制的步行示意图'}).addTo(this.base)
      layer.on('error',()=>{if(!printed&&this.layer===name)this.setLayer('printed')})
    }
    this.markers()
  }
  toggle(){
    this.setLayer(this.layer==='printed'?'walking':'printed')
    store('yl.layer',this.layer)
  }
  showAll(){
    const phone=innerWidth<760
    delete this.el.dataset.street
    this.map.invalidateSize().fitBounds([[110,273],[1648,1394]],{animate:false,
      paddingTopLeft:[phone?4:30,phone?125:146],paddingBottomRight:[phone?8:30,phone?105:102]})
  }
  fit(bounds){
    const phone=innerWidth<760,panel=document.querySelector('#yl-sheet:not([hidden])')
    const rect=panel?.getBoundingClientRect()
    const left=phone?52:rect?rect.right+72:106
    const top=phone?rect?101:159:rect?110:177
    const bottom=phone?rect?innerHeight-rect.top+22:184:162
    this.map.fitBounds(bounds,{maxZoom:1.72,animate:false,
      paddingTopLeft:[Math.min(innerWidth-165,left),Math.min(top,innerHeight*.32)],
      paddingBottomRight:[phone?rect?51:82:108,Math.min(bottom,innerHeight-Math.min(top,innerHeight*.32)-67)]})
  }
  draw({state,route,focus,filter,closed,fit}){
    this.state=state;this.focus=focus;this.filter=filter;this.closed=closed
    // An open sheet may reserve most of the screen. Leaflet's full-window
    // bounds constraint otherwise recentres a tall itinerary underneath it.
    const covered=!!document.querySelector('#yl-sheet:not([hidden])')
    if(this.covered!==covered){this.map.setMaxBounds(covered?null:limits);this.covered=covered}
    this.map.invalidateSize({animate:false});this.line.clearLayers()
    const point=id=>{const p=this.paths.nodes[id];return latlng([p.u,p.v])}
    const pts=route?[point(route.start),...route.edges.flatMap(e=>edgeUV(this.paths.data,e).slice(1).map(latlng))]:[]
    if(pts.length>1){
      L.polyline(pts,{weight:9,color:'#fffdf5',opacity:.95,interactive:false}).addTo(this.line)
      L.polyline(pts,{weight:5,color:'#126453',lineCap:'round',interactive:false}).addTo(this.line)
      L.polyline(pts,{weight:2,color:'#f8da92',dashArray:'2 10',interactive:false}).addTo(this.line)
    }
    const bounds=[...pts]
    const visits=[state.start,...(route?.places||[])]
    if(route?.places?.length){
      for(const id of new Set(visits)){
        const o=this.paths.book.get(id),p=point(o.node)
        bounds.push(latlng(o.uv))
        L.circleMarker(p,{radius:5,weight:2,color:'#fffdfa',fillColor:'#184d3e',fillOpacity:1,interactive:false}).addTo(this.line)
        if(o.near){
          L.polyline([p,latlng(o.uv)],{color:'#713e28',dashArray:'3 7',weight:2,interactive:false}).addTo(this.line)
        }
      }
    }
    for(const e of this.paths.data.nav_graph.edges){
      if(!(e.bridge_id&&this.paths.closed.has(e.bridge_id))&&!this.paths.barriers.has([e.from,e.to].sort().join('~')))continue
      L.polyline(edgeUV(this.paths.data,e).map(latlng),{color:'#a43827',weight:6,dashArray:'5 6',interactive:false}).bindTooltip('临时不通').addTo(this.line)
    }
    this.lastLine=pts
    if(fit==='route'&&pts.length)this.fit(bounds)
    else if(fit==='place'&&focus)this.fit([latlng(this.paths.book.get(focus).uv)])
    else if(fit==='all')this.showAll()
    this.markers()
  }
  markers(){
    if(!this.state)return
    const {map,paths,pins,state,focus}=this
    pins.clearLayers()
    const z=map.getZoom()
    const px=2**z/this.paths.data.coordinate_system.scale_m_per_pdf_unit
    const metres=[5,10,20,25,50,100,200,500].filter(m=>m*px<86).at(-1)||5
    this.scale.innerHTML='<span class="yl-north">北</span>'+(this.layer==='printed'?'园区原图':'步行示意')+'　约 '+metres+' 米<i style="width:'+Math.round(px*metres)+'px"></i>'
    const quiet=this.layer==='walking'&&z<-.55&&this.filter==='all'&&!focus&&!state.stops.length&&!state.exit
    this.el.classList.toggle('full-park',quiet)
    if(quiet){
      for(const [name,x,y,span] of zones){
        const point=latlng([x,y])
        const mark=L.marker(point,{title:name,keyboard:true,icon:L.divIcon({className:'yl-marker',iconSize:[1,1],iconAnchor:[0,0],
          html:'<span class="mk-zone" data-zone="'+name+'">'+name+'</span>'})}).addTo(pins)
        mark.getElement()?.setAttribute('aria-label','放大'+name)
        mark.on('click',()=>{
          if(name==='作坊街')this.el.dataset.street='1'
          else delete this.el.dataset.street
          this.fit([latlng([x-span*.42,y-span/2]),latlng([x+span*.42,y+span/2])])
        })
      }
    }
    const score=id=>id===focus?0:id===state.start?1:state.stops.includes(id)||state.exit===id?2:paths.book.get(id).shop?3:4
    const ordered=[...paths.book.keys()].sort((a,b)=>score(a)-score(b))
    const layout=[]
    for(const id of ordered){
      const o=paths.book.get(id),type=category(o)
      const visit=id===state.exit&&!state.stops.includes(id)?state.stops.length:state.stops.indexOf(id),start=id===state.start,selected=id===focus
      const important=selected||visit>=0||start
      if(!important&&(quiet||!matches(o,this.filter)))continue
      if(!important&&this.filter==='all'&&z<-.3&&!o.shop&&!o.featured&&o.kind!=='出入口')continue
      const xy=latlng(o.uv),pos=map.latLngToContainerPoint(xy)
      if(!map.getBounds().contains(xy)||pos.x<0||pos.y<27||pos.y>innerHeight+14)continue
      const routeMode=!!state.stops.length||!!state.exit
      if(!important&&routeMode&&this.filter==='all'&&z<1.85)continue
      if(!important&&pos.y<(innerWidth<760?145:165))continue
      let label=selected||start||state.exit===id||z>.7||visit>=0&&z>-.25||o.shop&&z>-.65||this.filter!=='all'&&z>-.68
      if(!important&&layout.some(([x,y,w])=>Math.abs(pos.x-x)<(120+w)/2&&Math.abs(pos.y-y)<37))label=false
      const width=label?Math.min(176,o.name.length*13+(start?132:45)):33
      if(!important&&layout.some(([x,y,w])=>Math.abs(pos.x-x)<(width+w)/2+5&&Math.abs(pos.y-y)<40))continue
      if(important&&!selected&&!start&&layout.some(([x,y,w])=>Math.abs(pos.x-x)<(width+w)/2&&Math.abs(pos.y-y)<34))label=false
      layout.push([pos.x,pos.y,width])
      const isClosed=paths.unavailable.has(id)
      const edge=pos.x<width*.5+5?' edge-left':pos.x>innerWidth-width*.5-5?' edge-right':''
      const text=(start?(state.confirmed?'所在 · ':'起点 · '):state.exit===id?'返程 · ':'')+o.name
      const marker=L.marker(xy,{title:text,bubblingMouseEvents:false,keyboard:true,zIndexOffset:important?3000-score(id)*500:0,icon:L.divIcon({
        className:'yl-marker',iconSize:[1,1],iconAnchor:[0,0],html:'<span data-pin="'+id+'" class="mk '+type+edge+(selected?' selected':'')+(start?' origin':'')+(isClosed?' closed':'')+'">'+
        (visit>=0?'<b>'+(visit+1)+'</b>':icon(this.filter==='shot'?'shot':type))+(label?'<small>'+text+(isClosed?' · 暂停':'')+'</small>':'')+'</span>'})}).addTo(pins)
      marker.getElement()?.setAttribute('aria-label',text)
      marker.on('click',()=>this.onPlace(id))
    }
  }
}
