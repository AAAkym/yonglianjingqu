// The Blender courtyard allows a shortcut through the tofu workshop. These
// bends keep public routes on the street. Preserve edge IDs for closures,
// retain the original indoor links for people who choose to go inside.
const courtyard={
 WORKSHOP_WINE_DOOR:[[116,-33],[120,-37],[126,-36],[141,-27]],
 WORKSHOP_NOODLE:[[109,-20.5]]
}
export function publicStreets(data){
 const graph=data.nav_graph
 const edges=graph.edges.map(e=>{
   const start='WORKSHOP_TOFU_DOOR'
   const reverse=e.to===start
   const turns=reverse?courtyard[e.from]:e.from===start?courtyard[e.to]:null
   if(!turns)return e
   const via=turns.map(([x,z])=>[x,.53,z])
   if(reverse)via.reverse()
   const pts=[graph.nodes[e.from].three,...via,graph.nodes[e.to].three]
   let length=0
   for(let i=1;i<pts.length;i++)length+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2])
   return {...e,via,length_m:Math.round(100*length)/100}
 })
 return {...data,nav_graph:{...graph,edges}}
}
export function edgeUV(data,e){
 const {nodes}=data.nav_graph
 const [u,v]=data.coordinate_system.origin_pdf_uv,scale=data.coordinate_system.scale_m_per_pdf_unit
 const uv=id=>[nodes[id].u,nodes[id].v]
 return [uv(e.from),...(e.via||[]).map(([x,,z])=>[u+x/scale,v+z/scale]),uv(e.to)]
}
