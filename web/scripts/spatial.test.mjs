import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Park, parseIntent } from '../src/spatial.mjs'
import { dispatch, bridgePeaks } from '../src/services.js'

const data = JSON.parse(
  readFileSync(new URL('../public/data/park_spatial_contract.json', import.meta.url)),
)
const [white, wood] = data.bridges
test('every public stop reachable from north and west, no logistics routing', () => {
  const park = new Park(data)
  for (const start of ['GATE_NORTH', 'GATE_WEST'])
    for (const p of data.pois) {
      assert.equal(!!park.route(start, [p.id]), p.is_public, start + ' ' + p.id)
      if (!p.is_public) assert.ok(park.alternative(p).is_public)
    }
})
test('bidirectional spans, peak slope and strict access filters', () => {
  const park = new Park(data)
  const direct = park.route('GATE_NORTH', ['F03'])
  assert.deepEqual(direct.bridges, [white.id])
  assert.equal(direct.maxSlope, white.max_slope_deg)
  const detour = park.route('GATE_NORTH', ['F03'], 'stroller')
  assert.ok(detour.bridges.includes(wood.id) && !detour.bridges.includes(white.id))
  assert.ok(detour.edges.every((e) => e.stroller_ok))
  assert.ok(park.route('GATE_WEST', ['F03'], 'stroller').edges.every((e) => e.stroller_ok))
  park.setClosed(white.id, true)
  assert.ok(!park.route('GATE_NORTH', ['F03']).bridges.includes(white.id))
  park.setClosed(white.id, false)
  assert.deepEqual(park.route('GATE_NORTH', ['F03']).bridges, [white.id])
})
test('all 103 public stops including the tofu workshop are stroller accessible from the west gate', () => {
  const park = new Park(data)
  const stops = data.pois.filter((p) => p.is_public)
  assert.equal(stops.length, 103)
  for (const { id } of stops) {
    const r = park.route('GATE_WEST', [id], 'stroller')
    assert.ok(
      r?.edges.every((e) => e.stroller_ok && !e.retreat && e.bridge_id !== white.id),
      id,
    )
  }
  const tofu = park.route('GATE_WEST', ['S01'], 'stroller')
  assert.equal(tofu.nodes.at(-1), 'WORKSHOP_TOFU_INDOOR')
  assert.ok(tofu.edges.slice(0, 2).every((e) => e.slope_deg <= 0.2))
})
test('spoken heights are individual measurements, including ranges at the free threshold', () => {
  const park = new Park(data)
  for (const phrase of [
    '1米1和1米5',
    '一米一和一米五',
    '1米15和1.50米',
    '一米一五、1米21',
    '1.1米、150厘米',
    '不足1.2米、1.2米以上',
    '1.2米以下、超过1.2米',
    '1米2、1米5',
  ]) {
    const p = park.plan('2大2小，孩子身高' + phrase + '，预算120元')
    assert.deepEqual(
      [p.intent.freeChildren, p.intent.paidChildren, p.intent.unknownChildren],
      [1, 1, 0],
      phrase,
    )
    assert.deepEqual([p.gateMin, p.gateMax, p.route], [150, 180, null])
    assert.ok(p.warnings.some((s) => s.includes('预算低于最低门票费用')))
  }
  const p = park.plan('两大三小，孩子身高1米1和一米五，预算150元')
  assert.deepEqual([p.gateMin, p.gateMax, p.intent.unknownChildren, p.conditional], [150, 240, 1, true])
  assert.ok(p.warnings.some((s) => s.includes('1 名儿童身高未知')))
  assert.equal(parseIntent('两大两小，身高均不超过1.2米，预算150元').budget, 150)
})
test('conditional family budget, group pricing, and no age-only free ticket', () => {
  const park = new Park(data)
  const text = '两大一小带5岁娃，预算150元以内，玩3小时，推婴儿车不想走回头路'
  const result = park.plan(text)
  assert.equal(result.intent.mode, 'stroller')
  assert.deepEqual([result.gateMin, result.gateMax, result.conditional], [120, 180, true])
  assert.ok(
    result.time <= 180 && result.costMin <= 150 && result.route.edges.every((e) => e.stroller_ok),
  )
  assert.equal(park.plan('两大一小，预算50元，不含门票，玩0分钟').route, null)
  assert.equal(park.plan('两人预算50元').route, null)
  assert.equal(parseIntent('预算一百五十元，两个小时').budget, 150)
  const family = park.plan('一大一小，儿童免票，预算100元玩3小时，去牛岛、豆腐坊')
  assert.ok(family.costMax <= 100 && family.stops.includes('S01') && family.stops.includes('F03'))
  const runs = Array.from({ length: 40 }, () => park.plan(text).solverMs).sort((a, b) => a - b)
  console.log('local solver p50/p95 ms', runs[20], runs[37])
  assert.ok(runs[37] < 15)
})
test('six 50-person cohorts clear alternative bridge before next departure', () => {
  const park = new Park(data)
  park.setClosed(white.id, true)
  const sim = dispatch(park, true)
  assert.deepEqual(
    sim.bridges.map((b) => [b.before, b.after]),
    [
      [300, 0],
      [0, 50],
      [0, 50],
      [300, 50],
    ],
  )
  assert.deepEqual(
    sim.after.map((a) => a.delay),
    [0, 5, 10, 15, 20, 25],
  )
})

test('half-hour wording and individual child eligibility', () => {
  const park = new Park(data)
  for (const time of ['半小时', '半个小时', '半个钟头']) {
    const p = park.plan('2大2小，一个身高1.1米，一个身高1.5米，玩' + time)
    assert.equal(p.intent.minutes, 30)
    assert.ok(p.time <= 30)
    assert.deepEqual([p.intent.freeChildren, p.intent.paidChildren, p.intent.unknownChildren], [1, 1, 0])
    assert.deepEqual([p.gateMin, p.gateMax], [150, 180])
  }
  const p = park.plan('两大三小，身高120厘米、145cm，预算149元')
  assert.deepEqual([p.intent.freeChildren, p.intent.paidChildren, p.intent.unknownChildren], [1, 1, 1])
  assert.deepEqual([p.gateMin, p.gateMax, p.route], [150, 240, null])
  assert.equal(park.plan('2大2小，一个身高1.1米').gateMax, 180)
  assert.equal(park.plan('2大2小，身高均1.2米').gateMax, 120)
  assert.equal(park.plan('2大2小，身高1.1米、1.5米，已入园').gateMax, 0)
  assert.equal(parseIntent('玩一个半小时').minutes, 90)
})

test('stroller may descend from a stair crown but never enter it from shore', () => {
  const p = new Park(data),
    crown = white.id + '_CROWN'
  for (const closed of [false, true]) {
    p.setClosed(white.id, closed)
    const plan = p.plan('推婴儿车带宝宝玩2小时，想去传统豆腐坊', crown)
    assert.ok(plan.stops.length > 0)
    assert.ok(plan.warnings.some((s) => s.includes('先引导安全下桥')))
    for (const route of [
      plan.route,
      p.route(crown, ['F03'], 'stroller'),
      p.route(crown, ['S01'], 'stroller'),
    ]) {
      assert.equal(route.edges[0].retreat, true)
      assert.equal(route.edges[0].bridge_id, white.id)
      assert.ok(route.edges.slice(1).every((e) => e.stroller_ok && e.bridge_id !== white.id))
      assert.ok(route.warnings.length)
    }
    assert.equal(p.route('GATE_NORTH', [crown], 'stroller'), null)
    assert.equal(p.route(white.id + '_A', [crown], 'stroller'), null)
  }
})

test('six teams, all visited bridges, closure and overload status', () => {
  const p = new Park(data)
  p.setClosed(white.id, true)
  const together = dispatch(p, false),
    split = dispatch(p, true)
  assert.equal(together.executable, false)
  assert.equal(together.status, '超载不可执行 · 请开启6班错峰分流')
  assert.deepEqual(
    together.bridges.map((b) => [b.id.slice(0, 5), b.after]),
    [
      ['BR_01', 0],
      ['BR_02', 300],
      ['BR_03', 300],
      ['BR_07', 300],
    ],
  )
  assert.equal(split.executable, true)
  assert.ok(split.bridges.every((b) => b.after <= b.capacity_warn))
  assert.equal(new Set(split.after.map((a) => a.route.nodes.join())).size, 2)
  assert.ok(split.after.every((a) => a.route.edges.every((e) => e.stroller_ok)))
  assert.equal(split.before.maxSlope, 26.3)
  assert.equal(split.bridges[1].max_slope_deg, 3.9)
})

test('return trips count only continuous visits and release the span at the exact tail exit', () => {
  const e = (seconds, id) => ({ length_m: seconds * 1.05, bridge_id: id })
  const schedule = [
    { delay: 0, route: { edges: [e(9, 'A'), e(9, 'A'), e(100), e(9, 'A')] } },
    { delay: 1, route: { edges: [e(9, 'A'), e(9, 'B')] } },
  ]
  assert.equal(bridgePeaks(schedule).get('A'), 50)
  schedule[1].delay = 0.99
  assert.equal(bridgePeaks(schedule).get('A'), 100)
  schedule[1].delay = 2
  assert.equal(bridgePeaks(schedule).get('A'), 100)
  assert.equal(bridgePeaks([{ delay: 0, route: { edges: [e(1, 'A'), e(1), e(1, 'A')] } }]).get('A'), 50)
})
