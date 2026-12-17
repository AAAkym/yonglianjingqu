import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { Park } from '../src/spatial.mjs'
import { Ground } from '../src/physics.js'
import { Walk } from '../src/walk.js'
import { gardenLights } from '../src/life.js'
import { App } from '../src/app.js'

const data = JSON.parse(
  readFileSync(new URL('../public/data/park_spatial_contract.json', import.meta.url)),
)
const white = data.bridges[0].id
const V = T.Vector3

// Keep the contract graph and real BVH/capsule sweep. A sloping test deck lets
// the test run on a clean checkout without the large optional Draco exports.
function fixture() {
  const park = new Park(data),
    root = new T.Group()
  root.add(new T.Mesh(new T.PlaneGeometry(1100, 1100).rotateX(-Math.PI / 2).translate(0, 0.5, 0)))
  for (const n of Object.values(park.nodes)) {
    if (!n.id.startsWith('WATERPARK_TERRACE')) continue
    root.add(new T.Mesh(new T.PlaneGeometry(4, 4).rotateX(-Math.PI / 2).translate(...n.three)))
  }
  for (const { dir, width_m, id } of park.spans) {
    const side = new V(-dir.z, 0, dir.x).multiplyScalar(width_m / 2)
    const deck = new T.BufferGeometry().setFromPoints(
      ['_A', '_CROWN', '_B'].flatMap((suffix) => {
        const p = new V(...park.nodes[id + suffix].three)
        return [p.clone().add(side), p.clone().sub(side)]
      }),
    )
    deck.setIndex([0, 1, 2, 1, 2, 3, 2, 3, 4, 3, 4, 5])
    root.add(new T.Mesh(deck))
  }
  const ground = new Ground(root, park)
  gardenLights({ park, ground, scene: new T.Scene(), uniforms: { uLampMap: {} } })
  const messages = []
  const walk = Object.assign(Object.create(Walk.prototype), {
    park,
    ground,
    pos: new V(),
    velocity: new V(),
    camera: new T.PerspectiveCamera(),
    mode: 'fp',
    yaw: 0,
    pitch: 0,
    eyeY: 3.5,
    dy: 0,
    fpHeight: 1.65,
    accumulator: 0,
    keys: new Set(),
    layers: { clear() {}, draw() {} },
    notify: (s) => messages.push(s),
  })
  const app = Object.assign(Object.create(App.prototype), { park, walk, close() {} })
  return { walk, ground, park, messages, app }
}

test('closure and stroller rerouting from both sides of the arch complete at 30/60 FPS', () => {
  const { walk, park, app, messages } = fixture()
  const span = park.spans[0]
  for (const fps of [30, 60]) {
    for (const [x, z, bank, poi] of [
      [-68.807, -153.178, '_B', 'F03'],
      [-73.213, -149.222, '_A', 'S01'],
    ]) {
      for (const closed of [true, false]) {
        park.setClosed(white, false)
        walk.pos.set(x, 3.5, z)
        assert.ok(app.navigate(poi, 'balanced'))
        if (closed) {
          park.setClosed(white, true)
          assert.ok(walk.reroute(), messages.join(' / '))
        } else assert.ok(app.navigate(poi, 'stroller'))
        const { edges } = walk.mission.route
        assert.equal(edges[0].retreat, true)
        assert.equal(edges[0].to, white + bank)
        assert.deepEqual(edges[0].fromXYZ, walk.pos.toArray())
        assert.ok(edges.slice(1).every((e) => e.bridge_id !== white))
        assert.ok(edges.some((e) => e.bridge_id === data.bridges[1].id))
        let onBridge = true
        for (let i = 0; walk.autowalk && i < fps * 1100; i++) {
          const prev = walk.pos.clone()
          walk.tick(1 / fps)
          assert.ok(prev.distanceTo(walk.pos) < 0.31, 'no teleporting')
          if (onBridge) {
            const before = span.projection(prev.x, prev.z)
            const after = span.projection(walk.pos.x, walk.pos.z)
            assert.ok(bank === '_A' ? after <= before : after >= before)
            onBridge = span.onDeck(after)
          }
        }
        assert.ok(!walk.mission, messages.at(-1) + ' ' + walk.start)
        assert.equal(walk.start, park.pois[poi].nearest_nav_node)
      }
    }
  }
  walk.pos.fromArray(park.nodes[white + '_CROWN'].three)
  assert.equal(walk.route(['S01'], 'stroller').edges[0].to, white + '_A')
  const blockedStep = new V(span.dir.x, 0, span.dir.z).multiplyScalar(0.02)
  assert.equal(walk.ground.move(walk.pos, blockedStep, false, 'stroller'), false)
  assert.equal(walk.ground.move(walk.pos, blockedStep.negate(), false, 'stroller'), true)
})

test('pole sites block the capsule and clear node landings and bridge axes', () => {
  const { ground, park } = fixture()
  assert.ok(ground.poles.length > 0)
  const landings = Object.values(park.nodes).map((n) => ground.landing(n))
  for (const p of ground.poles) {
    assert.ok(ground.capsule(p.x, p.y, p.z))
    assert.equal(ground.test(p.x, p.z, p.y), null)
    assert.ok(landings.every((q) => Math.hypot(q.x - p.x, q.z - p.z) >= 1.35))
    for (const span of park.spans) {
      const t = span.projection(p.x, p.z)
      if (t >= 0 && t <= 1) assert.ok(span.lateral(p.x, p.z) >= 1.35)
    }
  }
})

test('arrival uses the actual horizontal landing, including the 18 m boundary', () => {
  const { park, walk, messages } = fixture()
  for (const [id, distance] of [
    ['W07', 58.7],
    ['W07', 18],
    ['W07', 18.1],
    ['S01', 23],
  ]) {
    const p = park.pois[id]
    walk.pos.fromArray(p.three_pos).add(new V(distance, 8, 0))
    walk.mission = {
      stops: [id],
      route: { stops: [id], edges: [] },
      waypoint: new V(),
      targets: [{ id: p.nearest_nav_node, point: walk.pos.clone(), i: 0 }],
    }
    walk.guide(1 / 60)
    assert.equal(
      messages.at(-1),
      distance > 18 && id !== 'S01'
        ? `已抵达最近观赏入口（距海浪池约 ${Math.round(distance)} 米）`
        : '已到达 · ' + park.name(id),
    )
  }
})
