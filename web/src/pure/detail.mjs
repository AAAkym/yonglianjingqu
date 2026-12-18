import {boxDistance,inView} from './sort.mjs'

// A complete low-resolution layer is always addressable. Fixed-size pages
// after that layer hold original high-resolution chunks for the current lens.
export function detailBudget(mode,width,gpu){
  if(mode==='overview')return 0
  if(/SwiftShader|llvmpipe/i.test(gpu))return 24
  return width<700?40:56
}
export function detailAtlas(spec,pages){
  const stride=Math.ceil(Math.max(...spec.tiles.map(t=>t.count[2]))/512)*512
  if(!stride||!pages)return {...spec,overviewOnly:true,total:spec.count[0],gaussians:spec.count[0]}
  const total=spec.count[0]+stride*pages
  return {...spec,total,gaussians:Math.min(total,spec.gaussians),pages,stride}
}

export function displayRatio(w,h,dpr,mode){
  if(mode==='overview')return 1
  const maxPixels=mode==='full'?8294400:mode==='lite'?2700000:4200000
  return Math.max(1,Math.min(dpr||1,2,Math.sqrt(maxPixels/(w*h))))
}

function cost(box,camera){
  const dx=(box[0]+box[3])*.5-camera.pos[0],dy=(box[1]+box[4])*.5-camera.pos[1],dz=(box[2]+box[5])*.5-camera.pos[2]
  const dot=a=>a[0]*dx+a[1]*dy+a[2]*dz
  const z=Math.max(2,dot(camera.forward))
  const x=dot(camera.right)/(z*camera.tx),y=dot(camera.up)/(z*camera.ty)
  const distance=boxDistance(box,camera)
  const radius=Math.min(10,x*x+y*y)
  return (24+distance)*(1+.40*radius)*(inView(box,camera,1.03)?1:3)
}

export class DetailWindow{
  constructor(spec){
    this.spec=spec
    this.slots=Array(spec.pages).fill(null)
  }
  select(camera){
    const visible=[]
    for(const tile of this.spec.tiles){
      tile.demand=inView(tile.padded,camera,1.16)?0:-1
      if(tile.demand===0&&tile.count[2]>tile.count[0]){
        tile.priority=cost(tile.box,camera)*(tile.cache[2] ? .92 : 1)
        visible.push(tile)
      }
    }
    visible.sort((a,b)=>a.priority-b.priority||a.id-b.id)
    for(const t of visible.slice(0,this.slots.length))t.demand=2
  }
  // Do not reserve space until decompression finishes. An old request can
  // finish after the camera has turned away. Never evict a visible priority tile.
  take(tile){
    if(tile.demand!==2)return null
    let i=this.slots.indexOf(null)
    if(i<0)i=this.slots.findIndex(other=>other.demand!==2)
    if(i<0)throw Error('实景分块缓存已满')
    const old=this.slots[i]
    if(old)old.cache[2]=undefined
    this.slots[i]=tile
    return this.spec.count[0]+this.spec.stride*i
  }
}

// The GPU must see a new sort and any reused slots together. Multiple worker
// sorts may arrive between animation frames. Preserve all intervening uploads.
export class PageUploads{
  staged=new Map()
  ready=new Map()
  stage(offset,data){this.staged.set(offset,data)}
  commit(){
    for(const [k,v] of this.staged)this.ready.set(k,v)
    this.staged.clear()
  }
  flush(write){
    for(const [k,v] of this.ready)write(v,k)
    this.ready.clear()
  }
  clear(){this.staged.clear();this.ready.clear()}
}
