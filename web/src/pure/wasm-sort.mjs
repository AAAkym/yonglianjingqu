// The WASM kernel sees exactly the same expanded tile, including its culling
// radius, as the JS path. No DOM, network, memory sharing or special headers.
export class WasmRadix {
  constructor(spec,bytes){
    const {memory,order,__heap_base}=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports
    this.kernel=order
    this.capacity=spec.gaussians
    this.total=spec.total
    let cursor=Number(__heap_base)
    const reserve=(bytes)=>{
      const base=cursor
      cursor+=Math.ceil(bytes/16)*16
      return base
    }
    this.camera=reserve(15*8)
    this.records=reserve(spec.tiles.length*8)
    this.atlas=reserve(spec.total*16)
    this.keys=reserve(spec.gaussians*2)
    this.values=reserve(spec.gaussians*4)
    this.sorted=reserve(spec.gaussians*4)
    const pages=Math.ceil((cursor-memory.buffer.byteLength)/65536)
    if(pages>0)memory.grow(pages)
    this.lens=new Float64Array(memory.buffer,this.camera,15)
    this.tiles=new Uint32Array(memory.buffer,this.records,spec.tiles.length*2)
    this.centres=new Float32Array(memory.buffer,this.atlas,4*spec.total)
    this.output=new Uint32Array(memory.buffer,this.sorted,spec.gaussians)
  }
  upload({points,offset}){
    if(points.length%4 || offset<0 || offset+points.length/4>this.total)throw Error('bad Gaussian range')
    this.centres.set(points,offset*4)
    return {offset,count:points.length/4}
  }
  uploadRaw(data,offset,fill){
    const count=data.length/12
    if(!Number.isInteger(count) || offset<0 || offset+count>this.total)throw Error('bad Gaussian range')
    fill(data,this.centres,offset*4)
    return {offset,count}
  }
  sort(chunks,c){
    if(chunks.length>this.tiles.length/2)throw Error('bad tile count')
    this.lens.set([...c.pos,...c.right,...c.up,...c.forward,c.tx,c.ty,c.near||.12])
    let i=0
    for(const chunk of chunks){
      const count=chunk.count??chunk.points.length/4
      if(!Number.isInteger(count)||count<0||chunk.offset<0||chunk.offset+count>this.total)throw Error('bad tile')
      this.tiles[i++]=chunk.offset
      this.tiles[i++]=count
    }
    const n=this.kernel(this.camera,this.records,chunks.length,this.atlas,
       this.capacity,this.keys,this.values,this.sorted)
    if(n<0||n>this.capacity)throw Error('radix capacity exceeded')
    return this.output.slice(0,n)
  }
}
