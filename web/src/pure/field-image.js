let decoder
function loadDecoder(){
  if(!decoder)decoder=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='/vr/jsQR.js'
    script.async=true
    script.onload=()=>typeof window.jsQR==='function'?resolve(window.jsQR):script.onerror()
    script.onerror=()=>{
      decoder=null
      script.remove()
      reject(Error('识别组件尚未加载，请稍后重试或输入短码。'))
    }
    document.head.append(script)
  })
  return decoder
}

export async function readImage(file){
  if(file.size>22*1024*1024||!file.type.startsWith('image/'))throw Error('请拍下点位码或选择较小的二维码图片。')
  const decode=await loadDecoder()
  const url=URL.createObjectURL(file)
  const image=new Image(),canvas=document.createElement('canvas')
  try{
    image.src=url
    await image.decode()
    const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight))
    canvas.width=Math.round(image.naturalWidth*scale)
    canvas.height=Math.round(image.naturalHeight*scale)
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(image,0,0,canvas.width,canvas.height)
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height)
    const decoded=decode(pixels.data,pixels.width,pixels.height,{inversionAttempts:'attemptBoth'})
    return decoded?.data||''
  }catch{
    throw Error('无法读取这张图片，请改用清晰的二维码照片或手动输入。')
  }finally{
    URL.revokeObjectURL(url)
    canvas.width=canvas.height=0
    image.removeAttribute('src')
  }
}

function poster(card){
  const canvas=document.createElement('canvas')
  canvas.width=900
  canvas.height=1190
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,900,1190)
  ctx.textAlign='center'
  function line(text,y,size,bold=false,color='#162939'){
    ctx.font=(bold?'600 ':'')+size+'px "Microsoft YaHei",sans-serif'
    ctx.fillStyle=color
    ctx.fillText(text,450,y,838)
  }
  line('永联农耕园   /   实景导览',73,32,true,'#245c92')
  line(card.title,162,58,true)
  const unit=Math.floor(750/card.qr.size),x0=Math.floor((900-unit*card.qr.size)/2)
  const y0=Math.floor(558-unit*card.qr.size/2)
  ctx.fillStyle='#101c2c'
  for(const [x,y] of card.qr.black)ctx.fillRect(x0+x*unit,y0+y*unit,unit,unit)
  line(card.sub,974,48,true)
  line(card.limit,1048,34,false,'#155897')
  line(card.linked?'请连接同一局域网扫码，勿外传邀请':'展示样张 · 请勿作为现场扫码牌',1120,30)
  return canvas
}
export function saveSign(card){
  const canvas=poster(card)
  const a=document.createElement('a')
  a.download='永联导览-'+card.title+'.png'
  a.href=canvas.toDataURL('image/png')
  document.body.append(a)
  a.click()
  a.remove()
  canvas.width=canvas.height=0
}
export function printSign(card){
  const canvas=poster(card)
  canvas.id='fl-print'
  const clean=()=>{canvas.remove();canvas.width=canvas.height=0}
  window.addEventListener('afterprint',clean,{once:true})
  document.body.append(canvas)
  try{window.print()}catch(e){clean();throw e}
}
