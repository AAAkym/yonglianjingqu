import {roadKey} from '../spatial.mjs'
export function roadList(paths){
 const map=new Map()
 for(const e of paths.data.nav_graph.edges){
  if(e.bridge_id)continue
  const id=roadKey(e.from,e.to)
  if(!map.has(id)){
   const label=k=>paths.nodes[k].label.replace('（航拍起飞锚点）','')
   map.set(id,label(e.from)+' — '+label(e.to))
  }
 }
 return map
}
export function syncRoads(paths,snapshot){
 const roads=roadList(paths)
 paths.barriers=new Set(snapshot.roads.filter(k=>roads.has(k)))
 paths.closed=new Set(snapshot.bridges.filter(k=>Object.hasOwn(paths.bridges,k)))
 paths.unavailable=new Set(snapshot.places.filter(k=>paths.book.has(k)))
 paths.notices=new Map((snapshot.notices||[]).map(n=>[n.id,n]))
 paths.trees.clear()
}
export function closures(paths,snapshot){
 const roads=roadList(paths)
 return [...snapshot.roads.map(k=>roads.get(k)),...snapshot.bridges.map(k=>paths.bridges[k]?.name),...snapshot.places.map(k=>paths.book.get(k)?.name)].filter(Boolean)
}
