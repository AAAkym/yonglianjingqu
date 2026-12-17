import {publicStop,legalStops,entrances,options} from '../tour.mjs'
export const itineraries=[
 {title:'从风车到白拱桥',blurb:'认一认岛上的风车，再沿着湖岸找倒影。',cover:'island',ids:['A04','F03','P08'],kind:'亲子看水岸'},
 {title:'石磨、酒香与戏台',blurb:'从一粒黄豆的去处，看到水乡的老手艺。',cover:'canal',ids:['S09','S01','S02','S03'],kind:'作坊里听故事'},
 {title:'沿着树影去看马',blurb:'湖边停一停，顺路到萌宠区和马场。',cover:'lake',ids:['P08','P05','P16','P29'],kind:'自然观察'},
]
export const photos={F03:'island',A04:'wheel',S01:'canal',P08:'lake',P29:'ranch',G10:'net',F06:'gate',WEST_PIER_HUB:'quay'}
export function validateTrip(park,input){
 if(!Array.isArray(input?.stops))return null
 const stops=legalStops(park,input.stops)
 const {gate='GATE_NORTH',mode='balanced',voice=true}=input
 if(!stops.length||stops.length!==input.stops.length||!entrances.includes(gate)||!Object.hasOwn(options,mode))return null
 if(stops.some(id=>!publicStop(park,id)||park.unavailable?.has(id)))return null
 const rows=stops.map((id,i)=>{
   const r=input.rows?.[i],time=/^(?:[01]\d|2[0-3]):[0-5]\d$/
   return r?.id===id&&time.test(r.arrive)&&time.test(r.until)?{id,arrive:r.arrive,until:r.until}:null
 })
 return {stops,gate,mode,voice:voice!==false,rows}
}
