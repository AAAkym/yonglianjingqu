import {spawn} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {server} from '../server.mjs'
import {warmMesh} from './preload-mesh.mjs'

const host='127.0.0.1',port=Number(process.env.PORT||8772)
const url='http://'+host+':'+port+'/'
const listener=await new Promise((ok,fail)=>{
  server.once('error',e=>e.code==='EADDRINUSE'?ok(false):fail(e))
  server.listen(port,host,()=>ok(true))
})
try {
  if(!listener){
    const response=await fetch(url,{signal:AbortSignal.timeout(5500)})
    const local=await readFile(new URL('../public/index.html',import.meta.url))
    if(!response.ok || response.headers.get('X-Yonglian-Scene')!=='mesh' ||
        !Buffer.from(await response.arrayBuffer()).equals(local))
      throw Error('端口 '+port+' 正在运行其他页面，请关闭原服务后重试。')
  }
  console.log('永联小镇 · 3D 游园　'+url)
  console.log(listener?'关闭窗口可停止预览。':'正在复用已有的 3D 服务。')
  const stats=await warmMesh()
  console.log('已预读 '+stats.models.length+' 组 3D 网格模型。')
  if(!process.argv.includes('--check')){
    const cmd=process.platform==='win32'?'explorer.exe':process.platform==='darwin'?'open':'xdg-open'
    spawn(cmd,[url],{stdio:'ignore',windowsHide:true}).on('error',()=>console.log('请打开 '+url)).unref()
  }
} catch(error) {
  if(listener)server.close()
  throw error
}
