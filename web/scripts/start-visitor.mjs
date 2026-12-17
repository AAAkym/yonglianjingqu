import {spawn} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import {createPureServer} from '../pure-server.mjs'
import {warmPark} from './preload-park.mjs'

const host='127.0.0.1',port=8772,url='http://'+host+':'+port+'/'
const server=createPureServer()
const listener=await new Promise((ok,fail)=>{
  server.once('error',e=>e.code==='EADDRINUSE'?ok(false):fail(e))
  server.listen(port,host,()=>ok(true))
})
if(!listener){
  for(const asset of ['pure.html','vr/guide.js']){
    const response=await fetch(url+asset,{signal:AbortSignal.timeout(5500)})
    const local=await readFile(new URL('../public/'+asset,import.meta.url))
    if(!response.ok||!Buffer.from(await response.arrayBuffer()).equals(local))
      throw Error('端口 8772 已有其他页面，本次没有更改任何服务。')
  }
}
console.log('永联实景导览　'+url)
console.log(listener?'关闭当前窗口可停止预览。':'正在复用已有的融合版服务。')
const stats=await warmPark()
console.log('首屏已预读 '+stats.files+' 份本机资源。')
if(!process.argv.includes('--check')){
  const cmd=process.platform==='win32'?'explorer.exe':process.platform==='darwin'?'open':'xdg-open'
  spawn(cmd,[url],{stdio:'ignore',windowsHide:true}).on('error',()=>console.log('请在浏览器打开 '+url)).unref()
}
