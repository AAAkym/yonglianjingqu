import { execFileSync } from 'node:child_process'
import { strict as assert } from 'node:assert'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { server } from '../server.mjs'
const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE ??
    '/home/wang/.npm/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs'
)
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
await mkdir('.qa', { recursive: true })
const data = JSON.parse(await readFile('public/data/park_spatial_contract.json', 'utf8'))
function gpuMemory() {
  try {
    return Number(
      execFileSync(
        'nvidia-smi',
        ['--query-gpu=memory.used', '--format=csv,noheader,nounits', '--id=0'],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
      ).trim(),
    )
  } catch {
    return null
  }
}
const beforeMiB = gpuMemory()
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/opt/google/chrome/google-chrome',
  args: ['--use-gl=angle', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'],
})
const result = { errors: [], externalRequests: [], cameras: [], perf: [], weather: {} }
try {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  page.on('console', (m) => {
    if (m.type() === 'error') result.errors.push(m.text())
  })
  page.on('pageerror', (e) => result.errors.push(e.message))
  await page.route('**/*', (route) => {
    const target = route.request().url()
    if (target.startsWith(url) || /^(blob:|data:)/.test(target)) return route.continue()
    result.externalRequests.push(target)
    return route.abort()
  })
  const call = (method, ...args) =>
    page.evaluate(([m, ...a]) => window.__YONGLIAN_APP__[m](...a), [method, ...args])
  const state = () => call('getState'),
    perf = () => call('getPerfMetrics')
  const pause = (ms) => page.waitForTimeout(ms)
  const snap = async (name) => {
    await page.screenshot({ path: '.qa/' + name + '.jpg', quality: 92 })
  }
  const landed = () => page.waitForFunction(() => !window.__YONGLIAN_APP__.getState().transitioning)
  await page.goto(url)
  await page.waitForFunction(() => window.__YONGLIAN_APP__?.getState().ready, null, { timeout: 120000 })
  await pause(2300)
  const initial = await perf()
  result.gpuTotalUsedMiB = { beforeBrowser: beforeMiB, afterLoading: gpuMemory() }
  console.log(initial)
  assert.ok(initial.webgl2 && initial.hdr)
  result.perf.push(initial)
  await snap('overview')
  await page.context().setOffline(true)
  await page.click('[data-action="search"]')
  await page.fill('#term', '豆腐坊')
  assert.equal(await page.locator('#matches button').count(), 1)
  await page.click('#matches button')
  assert.ok(await page.locator('#profile').isVisible())
  for (const id of ['S07', 'P20', 'C06']) assert.equal(await call('teleportToPOI', id), false)
  const plan = await call('planWithAI', '两大一小带5岁娃，预算150元以内，玩3小时，推婴儿车不想走回头路')
  result.solverMs = plan.solverMs
  assert.ok(plan.conditional && plan.route && !plan.route.bridges.includes(data.bridges[0].id))
  await landed()
  await snap('planner')
  await call('setCleanUI', true)
  for (const c of data.benchmark_cameras) {
    await call('setCameraPose', c.three_eye, c.three_look, c.fov_deg)
    await pause(420)
    assert.deepEqual((await state()).camera.eye, c.three_eye)
    await snap(c.id)
    result.cameras.push(c.id)
  }
  assert.ok(await call('teleportToNode', 'BR_01_WHITE_ARCH_CROWN'))
  const orig = await state()
  assert.ok(Math.abs(orig.position[1] - data.bridges[0].crown_y_m) < 0.25)
  await call('setViewMode', 'god')
  await landed()
  await call('setViewMode', 'fp')
  await landed()
  const restored = await state()
  assert.deepEqual(orig.position, restored.position)
  assert.equal(orig.yaw, restored.yaw)
  await call('teleportToNode', 'GATE_NORTH')
  const r = await call('navigateToPOI', 'F03', 'balanced')
  assert.ok(r.bridges.includes(data.bridges[0].id))
  await pause(2000)
  result.perf.push(await perf())
  assert.ok((await state()).remainingMeters < r.meters)
  await page.keyboard.down('w')
  await pause(150)
  await page.keyboard.up('w')
  assert.ok(!(await state()).autoWalking)
  await call('setBridgeClosed', data.bridges[0].id, true)
  assert.ok(!(await state()).route.bridges.includes(data.bridges[0].id))
  await call('setBridgeClosed', data.bridges[0].id, false)
  for (const [node, id] of [
    ['WORKSHOP_TOFU_DOOR', 'S01'],
    ['WORKSHOP_WINE_DOOR', 'S02'],
  ]) {
    assert.ok(await call('teleportToNode', node))
    assert.ok(await call('navigateToPOI', id, 'balanced'))
    await page.waitForFunction(() => !window.__YONGLIAN_APP__.getState().autoWalking, null, {
      timeout: 15000,
    })
    const end = await state()
    assert.equal(end.indoor, id)
    assert.equal(end.route, null)
    result.perf.push(await perf())
  }
  await call('teleportToPOI', 'F03')
  for (const preset of ['sunset', 'rain', 'night', 'day']) {
    await call('setWeather', preset)
    await pause(1850)
    const s = await state()
    result.weather[preset] = s.wetness
    assert.equal(s.weather, preset)
    if (preset === 'rain') assert.ok(Math.abs(s.wetness - 0.88) < 0.03)
    await snap(preset)
  }
  await call('setCleanUI', false)
  await page.click('[data-action="audio"]')
  await pause(300)
  await page.click('[data-action="audio"]')
  await call('setRole', 'B')
  await call('triggerDemo', 3)
  await landed()
  await snap('dispatch')
  assert.equal((await state()).operations[1].after, 50)
  await call('setBridgeClosed', data.bridges[0].id, false)
  for (const n of [1, 2, 3]) {
    await call('triggerDemo', n)
    await pause(150)
    await page.keyboard.press('a')
    const s = await state()
    assert.ok(!s.autoWalking && !s.transitioning && !s.demo)
  }
  await call('setRole', 'C')
  result.audit = await call('auditNavigation')
  console.log(result.audit)
  const end = await perf()
  assert.deepEqual(end.errors, [])
  assert.deepEqual(result.errors, [])
  assert.deepEqual(result.externalRequests, [])
  assert.deepEqual(result.audit.badNodes, [])
  assert.deepEqual(result.audit.blocked, [])
  assert.deepEqual(result.audit.unguarded, [])
  assert.ok(result.perf.every((m) => m.fps >= 30))
  console.log(
    'PASS',
    result.perf.map((m) => m.fps),
    result.solverMs,
    'ms',
  )
} finally {
  await writeFile('.qa/report.json', JSON.stringify(result, null, 2))
  await browser.close()
  server.closeAllConnections()
  server.close()
}
