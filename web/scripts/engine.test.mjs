import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Ground } from '../src/physics.js'
import { Walk } from '../src/walk.js'
import { batchCabins, batchStatic } from '../src/batch.js'

const V = T.Vector3

test('fixed substeps reproduce keyboard and guided trajectories across frame rates', () => {
  function run(fps, auto) {
    const w = Object.assign(Object.create(Walk.prototype), {
      accumulator: 0,
      mode: 'fp',
      autowalk: auto,
      keys: new Set(['KeyW']),
      pos: new V(),
      velocity: new V(),
      camera: new T.PerspectiveCamera(),
      yaw: 0,
      pitch: 0,
      eyeY: 0,
      dy: 0,
      fpHeight: 1.65,
      ground: {
        move(p, delta) {
          p.add(delta)
          p.y = 0.05 * Math.sin(p.z)
          return true
        },
      },
      park: { bridges: {} },
      mission: auto
        ? { route: { mode: 'balanced', edges: [] }, targets: [{ point: new V(2, 0, -80), i: 1 }] }
        : null,
    })
    for (let n = 0; n < fps * 4; n++) w.tick(1 / fps)
    return [w.pos.toArray(), w.camera.position.toArray(), w.yaw, w.pitch]
  }
  for (const auto of [false, true]) {
    const reference = run(60, auto)
    assert.ok(reference[0][2] < -4)
    for (const fps of [17, 20, 30, 90, 144]) assert.deepEqual(run(fps, auto), reference)
  }
})

test('bevel fallback requires a nearby walkable surface above water and within tolerance', () => {
  const g = Object.create(Ground.prototype)
  const hit = (y, ny) => ({ point: { y }, face: { normal: { y: ny } }, distance: 1.29 - y })
  const top = hit(1.16, 0.31)
  let lower = []
  g.water = 0
  g.bvh = {
    raycastFirst: () => top,
    raycast: (_, side, near, far) => lower.filter((h) => h.distance >= near && h.distance <= far),
  }
  const probe = () => g.surface(0, 0, 1, 0.29)
  assert.equal(probe(), null)
  lower = [hit(0.97, 1), hit(1.11, 0.54)]
  assert.equal(probe(), null)
  lower.push(hit(1, -1), hit(1.03, 0.85))
  assert.equal(probe(), 1.03)
  g.water = 0.83
  assert.equal(probe(), null)
})

test('bypass includes destination on direct and intermediate success and respects live stride', () => {
  const g = Object.create(Ground.prototype),
    a = new V(),
    b = new V(1.5, 0, 0)
  g.test = () => 0
  assert.deepEqual(g.bypass(a, b), [b])
  g.test = (x, z) => (x > 0.012 && x < 0.03 && Math.abs(z) < 0.012 ? null : 0)
  assert.equal(g.trace(a, b, 1.04 / 60), null)
  const path = g.bypass(a, b, 1.04 / 60)
  assert.ok(path.length >= 2)
  assert.ok(path.at(-1).distanceTo(b) < 1e-6)
  let p = a
  for (const next of path) {
    p = g.trace(p, next, 1.04 / 60)
    assert.ok(p)
  }
})

test('batch boundaries retain room and layer isolation, transforms and UV sets', () => {
  const root = new T.Group(),
    m = new T.MeshStandardMaterial(),
    geometry = new T.BoxGeometry()
  root.position.set(10, 0, 0)
  geometry.setAttribute('uv1', geometry.attributes.uv.clone())
  geometry.setAttribute(
    'color',
    new T.BufferAttribute(new Float32Array(geometry.attributes.position.count * 3), 3),
  )
  for (const [i, room] of ['S01', 'S01', 'S02', 'S02', null, null].entries()) {
    const mesh = new T.Mesh(room ? geometry.clone() : geometry, m)
    mesh.position.set(1 + i * 25, 0, 5)
    if (room) {
      mesh.layers.set(1)
      mesh.userData.roomId = room
    }
    root.add(mesh)
  }
  assert.equal(batchStatic(root, []), 3)
  assert.equal(root.children.length, 3)
  const outside = root.children.find((o) => o.layers.mask === 1)
  assert.equal(outside.count, 2)
  assert.equal(new T.Box3().setFromObject(outside).min.x, 110.5)
  for (const id of ['S01', 'S02']) {
    const o = root.children.find((o) => o.userData.roomId === id)
    assert.equal(o.layers.mask, 2)
    for (const attr of ['position', 'normal', 'uv', 'uv1', 'color'])
      assert.equal(o.geometry.attributes[attr].count, 48)
  }
})

test('large loose meshes split at the 220k vertex batch budget', () => {
  const root = new T.Group(),
    mat = new T.MeshStandardMaterial()
  for (const vertices of [150000, 60000, 135000, 70002, 180003]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(vertices * 3), 3))
    root.add(new T.Mesh(g, mat))
  }
  assert.equal(batchStatic(root, []), 2)
  assert.deepEqual(
    root.children.map((m) => m.geometry.attributes.position.count).sort(),
    [180003, 205002, 210000],
  )
})

test('instanced gondolas preserve local counter-rotation without batching transparent glass', () => {
  const rotor = new T.Group(),
    shape = new T.BoxGeometry(),
    paint = new T.MeshStandardMaterial(),
    glass = new T.MeshStandardMaterial({ transparent: true })
  const motion = [0, 1].map((i) => {
    const o = new T.Group()
    o.position.set(0, i ? 10 : -10, 0)
    o.add(new T.Mesh(shape, paint), new T.Mesh(shape, glass))
    o.children[0].position.set(1, 0, 0)
    rotor.add(o)
    return { o, name: 'FerrisWheel_Gondola_' + i }
  })
  rotor.updateMatrixWorld(true)
  const update = batchCabins(motion)
  rotor.rotation.z = 0.47
  for (const { o } of motion) o.rotation.z = -0.47
  update()
  rotor.updateMatrixWorld(true)
  const batch = rotor.children.find((o) => o.isInstancedMesh)
  assert.equal(batch.count, 2)
  for (const [i, { o }] of motion.entries()) {
    const matrix = new T.Matrix4()
    batch.getMatrixAt(i, matrix)
    matrix.premultiply(batch.matrixWorld)
    matrix.elements.forEach((n, j) =>
      assert.ok(Math.abs(n - o.children[0].matrixWorld.elements[j]) < 1e-5),
    )
    assert.equal(o.children[0].visible, false)
    assert.equal(o.children[1].visible, true)
  }
})
