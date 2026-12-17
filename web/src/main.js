import { App } from './app.js'
import { Park } from './spatial.mjs'
import { Engine } from './engine.js'
const errors = []
addEventListener('error', (e) => errors.push(e.message))
addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)))
async function start() {
  const park = new Park(await (await fetch('./data/park_spatial_contract.json')).json())
  const engine = new Engine(park, document.querySelector('#park'), errors)
  await engine.load((msg) => (document.querySelector('#progress').textContent = msg))
  const app = new App(engine)
  let last = performance.now()
  function tick(now) {
    const dt = Math.max(0, (now - last) / 1000)
    last = now
    app.tick(dt)
    engine.render(dt)
    requestAnimationFrame(tick)
  }
  tick(last)
  document.getElementById('loading').hidden = true
  document.getElementById('ui').hidden = false
  window.__YONGLIAN_APP__ = app.api()
}
start().catch((e) => {
  console.error(e)
  document.querySelector('#progress').textContent = e.message
})
