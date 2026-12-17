import {BufferGeometry, BufferAttribute} from 'three'

// Deliberately narrow reader for surface.py's one-position/one-index GLB. Reject
// substitutions with transforms or unexpected interleaving before building BVH.
export function colliderData(buffer) {
  const header=new DataView(buffer)
  if(header.getUint32(0,true)!==0x46546c67 || header.getUint32(4,true)!==2 ||
      header.getUint32(8,true)!==buffer.byteLength || header.getUint32(16,true)!==0x4e4f534a)throw Error('碰撞文件头损坏')
  const n=header.getUint32(12,true)
  const g=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)))
  const node=g.nodes[0],p=g.meshes[0].primitives[0]
  if(g.nodes.length!==1||node.mesh!==0||node.extras?.source!=='gsplat RGB+ED'||node.matrix||
     node.translation||node.rotation||node.scale||p.mode!==4||header.getUint32(24+n,true)!==0x004e4942)
    throw Error('碰撞文件来源或坐标不符')
  function extract(i,ArrayType,format,width){
    const a=g.accessors[i],v=g.bufferViews[a.bufferView]
    if(a.componentType!==format||a.count*width*4!==v.byteLength || v.byteStride || a.byteOffset)throw Error('碰撞数据不完整')
    return new ArrayType(buffer,28+n+(v.byteOffset||0),a.count*width)
  }
  return {position:extract(p.attributes.POSITION,Float32Array,5126,3),index:extract(p.indices,Uint32Array,5125,1)}
}

export function makeGeometry({position,index}){
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(position,3))
  g.setIndex(new BufferAttribute(index,1))
  return g
}

const BVH_MAGIC=0x48564259 // 'YBVH'
const BVH_HEADER=48

function hexToBytes(hex){
  if(typeof hex!=='string'||hex.length!==64)return null
  const out=new Uint8Array(32)
  for(let i=0;i<32;i++){
    const v=parseInt(hex.slice(i*2,i*2+2),16)
    if(Number.isNaN(v))return null
    out[i]=v
  }
  return out
}

export function encodeBvhSidecar(bvh,hashHex){
  const hash=hexToBytes(hashHex)
  if(!hash||!bvh?.roots?.length||!bvh.indirectBuffer)throw Error('无法编码碰撞 BVH')
  const root=new Uint8Array(bvh.roots[0])
  const ind=bvh.indirectBuffer
  const bpe=ind.BYTES_PER_ELEMENT
  if(bpe!==2&&bpe!==4)throw Error('不支持的索引宽度')
  const indBytes=new Uint8Array(ind.buffer,ind.byteOffset,ind.byteLength)
  const out=new Uint8Array(BVH_HEADER+root.byteLength+indBytes.byteLength)
  const dv=new DataView(out.buffer)
  dv.setUint32(0,BVH_MAGIC,true)
  dv.setUint16(4,1,true)
  dv.setUint16(6,bpe,true)
  out.set(hash,8)
  dv.setUint32(40,root.byteLength,true)
  dv.setUint32(44,ind.length,true)
  out.set(root,BVH_HEADER)
  out.set(indBytes,BVH_HEADER+root.byteLength)
  return out
}

export function decodeBvhSidecar(buffer,expectedHashHex,expectedTriCount){
  if(!buffer||buffer.byteLength<BVH_HEADER)return null
  const dv=new DataView(buffer)
  if(dv.getUint32(0,true)!==BVH_MAGIC||dv.getUint16(4,true)!==1)return null
  const bpe=dv.getUint16(6,true)
  if(bpe!==2&&bpe!==4)return null
  const expected=hexToBytes(expectedHashHex)
  if(!expected)return null
  const got=new Uint8Array(buffer,8,32)
  for(let i=0;i<32;i++)if(got[i]!==expected[i])return null
  const rootBytes=dv.getUint32(40,true)
  const indCount=dv.getUint32(44,true)
  if(!rootBytes||(rootBytes&3)||indCount!==expectedTriCount)return null
  if(BVH_HEADER+rootBytes+indCount*bpe!==buffer.byteLength)return null
  const root=buffer.slice(BVH_HEADER,BVH_HEADER+rootBytes)
  const indSlice=buffer.slice(BVH_HEADER+rootBytes)
  const indirectBuffer=bpe===2?new Uint16Array(indSlice):new Uint32Array(indSlice)
  return {version:1,roots:[root],index:null,indirectBuffer}
}

export class Elevations {
  constructor(spec,bytes){
    this.spec=spec
    const [h,w]=spec.shape_zx
    if(bytes.byteLength!==7*h*w)throw Error('高程层长度不符')
    this.heights=new Int16Array(bytes,0,h*w*3)
    this.views=new Uint8Array(bytes,6*h*w,h*w)
  }
  at(x,z){
    const {shape_zx:[h,w],voxel_m:v,origin_voxel_xz:[x0,z0],nodata}=this.spec
    const i=Math.floor(x/v)-x0,j=Math.floor(z/v)-z0
    if(i<0||j<0||i>=w||j>=h)return null
    const k=i+j*w, y=(l)=>this.heights[k+w*h*l]===nodata?null:this.heights[k+w*h*l]/100
    return {floor:y(0),top:y(1),crown:y(2),views:this.views[k]}
  }
  static async load(base,spec) {
    const res=await fetch(base+spec.url)
    if(!res.ok)throw Error('无法读取实景高程')
    const compressed=await res.arrayBuffer()
    const hash=await crypto.subtle.digest('SHA-256',compressed)
    if(Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!==spec.sha256)
      throw Error('高程层与路径标定记录不匹配')
    const bytes=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    return new Elevations(spec,bytes)
  }
}
