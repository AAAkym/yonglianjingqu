import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { server } from '../server.mjs'
import { warmMesh } from './preload-mesh.mjs'

test('3D home, on-site guide and model warmup are independent of the archived renderer', async t => {
  await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok))
  t.after(() => { server.closeAllConnections();server.close() })
  const base = 'http://127.0.0.1:' + server.address().port
  const home = await fetch(base + '/')
  assert.equal(home.headers.get('X-Yonglian-Scene'), 'mesh')
  const html = await home.text()
  assert.match(html, /src="\.\/app\.js"/)
  assert.doesNotMatch(html, /vr\/guide|pure\.html|\.gsz|\.splat/)
  for(const dest of ['/?onsite=1','/?checkin=S01','/p/S01','/view/S09','/map']){
    assert.match(await (await fetch(base+dest)).text(), /id="journal"/)
  }
  assert.match(await (await fetch(base+'/?onsite=1&classic=1')).text(), /\/vr\/onsite\.js/)
  const graph = await (await fetch(base + '/data/park_spatial_contract.json')).json()
  assert.equal(graph.pois.find(p=>p.id==='S09').nearest_nav_node,'WORKSHOP_OPERA')
  assert.equal(graph.pois.find(p=>p.id==='W07').name,'海浪池')
  const {models, files} = await warmMesh()
  assert.equal(models.length, 5)
  assert.ok(files.every(f=>!f.includes('vr/') && !f.includes('splat')))
  for(const f of [...files, 'vr/site.json', 'vr/onsite.js', 'field/stories.json']) {
    assert.equal((await fetch(base+'/'+f,{method:'HEAD'})).status,200,f)
  }
  for(const f of ['pure.html','vr/guide.js','vr/tiles/overview.gsz','assets/splats/park.splat','server.mjs']){
    assert.equal((await fetch(base+'/'+f,{method:'HEAD'})).status,404,f)
  }
  const bundle = await readFile(new URL('../public/app.js',import.meta.url),'utf8')
  assert.doesNotMatch(bundle,/\/vr\/tiles|\.gsz\b|\.splat\b|park_gs_collider|\/vr\/guide\.js/)
})
