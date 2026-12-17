// A camera stores world-space right/up/forward (positive in front) and the
// horizontal/vertical half-FOV tangents. Culling includes the entire footprint.
export function boxDistance(b, c) {
  const [x,y,z]=c.pos
  return Math.hypot(Math.max(b[0]-x,x-b[3],0),Math.max(b[1]-y,y-b[4],0),Math.max(b[2]-z,z-b[5],0))
}

// A workshop transition can briefly retain the outgoing scene's GPU allocation.
// Keep every medium tile available and reserve the highest level near the exit.
// The original manifest and the per-tile data streams remain immutable.
export function exitAtlas(spec,pos,limit=5800000){
  const tiles=spec.tiles.map(t=>({...t,offset:t.offset.slice(),maxLod:1}))
  const eye={pos}
  let total=spec.count[0]+spec.count[1]
  for(const t of [...tiles].sort((a,b)=>boxDistance(a.box,eye)-boxDistance(b.box,eye))){
    if(total+t.count[2]>limit)continue
    t.maxLod=2
    t.offset[2]=total
    total+=t.count[2]
  }
  const gaussians=tiles.reduce((n,t)=>n+Math.max(...t.count.slice(0,t.maxLod+1)),0)
  return {...spec,total,gaussians,tiles}
}

export function corridorDistance(b, corridor) {
  if(!corridor?.length)return Infinity
  let best=Infinity
  for(let i=0;i<corridor.length;i+=2){
    const x=corridor[i], z=corridor[i+1]
    const dx=Math.max(b[0]-x,x-b[3],0), dz=Math.max(b[2]-z,z-b[5],0)
    const d=Math.hypot(dx,dz)
    if(d<best){best=d;if(best<=0)return 0}
  }
  return best
}

export function inView(b, c, margin=1.06) {
  const x=(b[0]+b[3])*.5-c.pos[0], y=(b[1]+b[4])*.5-c.pos[1], z=(b[2]+b[5])*.5-c.pos[2]
  const a=(b[3]-b[0])*.5, h=(b[4]-b[1])*.5, w=(b[5]-b[2])*.5
  const test=(i,j,k)=>i*x+j*y+k*z+Math.abs(i)*a+Math.abs(j)*h+Math.abs(k)*w>=0
  const [i,j,k]=c.forward
  if(!test(i,j,k)) return false
  for(const s of [-1,1]){
    const r=s*c.tx*margin, u=s*c.ty*margin
    if(!test(s*(i*r+c.right[0]),s*(j*r+c.right[1]),s*(k*r+c.right[2])) ||
       !test(s*(i*u+c.up[0]),s*(j*u+c.up[1]),s*(k*u+c.up[2])))return false
  }
  return true
}

export function ticket(tile,c){
  if(!inView(tile.padded,c,1.16))return -1
  if(c.quality==='full')return 2
  const range = boxDistance(tile.box,c)
  // Merged cells have predictable screen size. A solid-angle guard keeps the
  // detailed layer near the observer when zooming on a narrower lens.
  const density = c.focal/Math.max(1,range)
  if (c.quality==='overview') return 0
  if (c.corridor?.length && range < 220) {
    const cd = corridorDistance(tile.box, c.corridor)
    if (cd <= 24 && range < 120) return 2
    if (cd <= 28 && range < 220) return Math.max(1, density>5.6 || range<53 ? 2 : 1)
  }
  return density>5.6 || range<53 ? 2 : density>2.35 || range<170 ? 1 : 0
}

const half=new Float32Array(65536)
for(let i=0;i<65536;i++){
  const exponent=(i>>10)&31
  half[i]=(i&32768?-1:1)*(exponent ? 2**(exponent-15)*(1+(i&1023)/1024) : (i&1023)*2**-24)
}

export function centresInto(data, result, dstOffset = 0) {
  const f=new Float32Array(data.buffer,data.byteOffset,data.length)
  const h=new Uint16Array(data.buffer,data.byteOffset,data.length*2)
  for(let i=0,j=dstOffset;i<data.length;i+=12,j+=4){
    result[j]=f[i];result[j+1]=f[i+1];result[j+2]=f[i+2]
    const a=i*2+6
    result[j+3]=4.9*Math.max(half[h[a]],half[h[a+1]],half[h[a+2]])
  }
  return result
}

export function centres(data) {
  return centresInto(data, new Float32Array(data.length/3), 0)
}

export class Radix {
  constructor(n){
    this.capacity=n
    this.keys=new Uint16Array(n)
    this.values=new Uint32Array(n)
    this.hist=new Uint32Array(65536)
  }
  sort(chunks,c){
    const {keys,values,hist}=this
    hist.fill(0)
    const [ox,oy,oz]=c.pos, [u,v,w]=c.right, [a,b,d]=c.up, [i,j,k]=c.forward
    const tx=c.tx*1.075, ty=c.ty*1.075, near=c.near || .12
    let n=0
    for(const {points,offset} of chunks){
      for(let r=0;r<points.length;r+=4){
        const x=points[r]-ox,y=points[r+1]-oy,z=points[r+2]-oz
        const depth=i*x+j*y+k*z
        if(depth<=near || depth>2400)continue
        const pad=points[r+3]
        if(Math.abs(u*x+v*y+w*z)>tx*depth+pad || Math.abs(a*x+b*y+d*z)>ty*depth+pad)continue
        // One stable 16-bit digit. The entire histogram fits in 256 KiB.
        const key=(65535*80/(depth+80))|0
        hist[key]++
        keys[n]=key
        values[n++]=offset+(r>>>2)
      }
    }
    if(n>this.capacity)throw Error('radix capacity exceeded')
    let sum=0
    for(let i=0;i<hist.length;i++){
      const v=hist[i]
      hist[i]=sum
      sum+=v
    }
    const output=new Uint32Array(n)
    for(let i=0;i<n;i++)output[hist[keys[i]]++]=values[i]
    return output
  }
}
