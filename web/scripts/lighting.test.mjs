import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { Engine, bakedMaps, presets, roomFrame, shareImageSources, packSkyRadiance } from '../src/engine.js'
import { patch, uniform } from '../src/shaders.js'

test('UV1 bakes can live in either catalog, including multi-material glTF node extras', () => {
  const group = new T.Group()
  const o = new T.Mesh(new T.PlaneGeometry(), new T.MeshStandardMaterial())
  group.add(o)
  group.name = 'S01'
  group.userData.lightMap = './assets/lightmaps/lm_room.webp'
  o.userData.aoMap = 'ao_room.webp'
  const catalog = { textures: ['ao_room.webp', 'lm_room.webp'], lightmaps: ['lm_room.webp'] }
  const lookup = () => bakedMaps(o, o.material, catalog, (...args) => args)
  assert.deepEqual(lookup(), [])
  o.geometry.setAttribute('uv1', o.geometry.attributes.uv.clone())
  assert.deepEqual(lookup(), [
    ['lm_room', true, 1, 'lightmaps'],
    ['ao_room', false, 1, 'textures'],
  ])
  catalog.lightmaps = ['ao_room.webp']
  assert.deepEqual(lookup(), [
    ['lm_room', true, 1, 'textures'],
    ['ao_room', false, 1, 'lightmaps'],
  ])
  catalog.lightmaps = []
  catalog.textures = []
  assert.deepEqual(lookup(), [null, null])
  delete group.userData.lightMap
  catalog.textures = ['lm_S01.webp']
  assert.deepEqual(lookup(), [['lm_S01', true, 1, 'textures'], null])
})

test('the sky and both specular and diffuse lighting use the same continuous transition', () => {
  const engine = Object.create(Engine.prototype)
  engine.scene = new T.Scene()
  engine.skies = Object.fromEntries(
    Object.keys(presets).map((id) => [
      id,
      { env: new T.CubeTexture(), sky: new T.Texture(), fallback: Number(id === 'night') },
    ]),
  )
  engine.uniforms = Object.fromEntries(
    ['uSkyA', 'uSkyB', 'uEnvA', 'uEnvB', 'uSkyMix', 'uEnvLodB', 'uSkyFallback'].map((key) => [
      key,
      uniform(null),
    ]),
  )
  const u = engine.uniforms
  engine.weather = 'day'
  engine.updateSkies(0, true)
  for (const id of ['sunset', 'rain', 'night', 'day']) {
    const prev = engine.skies[engine.weather]
    const next = engine.skies[id]
    engine.weather = id
    engine.updateSkies(0.56)
    assert.equal(u.uSkyA.value, prev.sky)
    assert.equal(u.uSkyB.value, next.sky)
    assert.equal(u.uEnvA.value, prev.env)
    assert.equal(u.uEnvB.value, next.env)
    assert.equal(u.uSkyMix.value, 0.5)
    engine.updateSkies(0.56)
    assert.equal(engine.scene.environment, next.env)
    assert.equal(u.uSkyA.value, next.sky)
    assert.equal(u.uSkyFallback.value, next.fallback)
  }
  engine.weather = 'rain'
  engine.updateSkies(0.56)
  engine.weather = 'night'
  engine.updateSkies(0.01)
  assert.equal(u.uSkyB.value, engine.skies.rain.sky)
  assert.ok(u.uSkyMix.value > 0.5 && u.uSkyMix.value < 1)
  engine.updateSkies(0.2)
  engine.updateSkies(1.2)
  assert.equal(engine.scene.environment, engine.skies.night.env)
})

test('Three shader chunk integration retains valid directives, lightmap exclusion and foliage-only transmission', () => {
  for (const sway of [false, true]) {
    const shader = { ...T.ShaderLib.physical, uniforms: {} }
    const m = new T.MeshPhysicalMaterial()
    patch(m, true, sway, { uGI: uniform(null) }, true)
    m.onBeforeCompile(shader)
    const source = shader.fragmentShader
    assert.doesNotMatch(source, /\S[^\n#]*#(?:define|include|if|endif)/)
    assert.match(source, /#ifndef USE_LIGHTMAP[^#]+texture2D\(uGI,[^#]+#endif/)
    assert.match(source, /weatherRadiance\( envMapRotation \* worldNormal/)
    assert.match(source, /weatherRadiance\( envMapRotation \* reflectVec/)
    assert.match(source, /dFdx\(vNormal\)/)
    assert.equal(source.includes('float backlit'), sway)
  }
})

test('the overhang shelters both doorways and leaves the unroofed lane outside', () => {
  const park = {
    adj: { a: [{ to: 'B_DOOR' }] },
    pois: { S01: { nearest_nav_node: 'a' } },
    nodes: { B_DOOR: { three: [6, 0.45, 8] } },
  }
  const r = roomFrame(park, { id: 'S01', three_pos: [0, 0.45, 0], size_m: [16, 12] })
  const offset = r.roofCenter.clone().sub(r.center).dot(r.dir)
  assert.ok(offset + r.half.y >= 6 + 2.1)
  assert.ok(offset + r.half.y < 6 + 3)
  assert.ok(offset - r.half.y <= -6.8 && offset - r.half.y >= -7.1)
  assert.deepEqual(r.center.toArray(), [0, 0.45, 0])
})

test('matching image bytes share a GPU source and preserve per-mesh UV transforms', () => {
  const group = new T.Group()
  const maps = ['same', 'same', 'other'].map((imageDigest, id) => {
    const map = new T.Texture({ width: 64, height: 64 })
    map.userData.imageDigest = imageDigest
    map.repeat.set(id + 1, 1)
    group.add(new T.Mesh(new T.PlaneGeometry(), new T.MeshStandardMaterial({ map })))
    return map
  })
  assert.deepEqual(shareImageSources(group), { sources: 2, sharedImages: 1 })
  assert.equal(maps[0].source, maps[1].source)
  assert.notEqual(maps[1].source, maps[2].source)
  assert.equal(maps[1].repeat.x, 2)
  assert.equal(maps[0].repeat.x, 1)
})

test('the linear HDR dome retains dim cloud radiance and high solar intensities', () => {
  for (const rgb of [[0,0,0],[0.01,0.1,0.51],[1,0.7,0.3],[1.9,3,15.7],[2.1,26,32]]) {
    const [word] = packSkyRadiance(Uint16Array.from([...rgb,1], (v) => T.DataUtils.toHalfFloat(v)))
    const factor = 2 ** ((word >>> 27) - 24)
    rgb.forEach((v, i) => assert.ok(Math.abs(((word >>> (9 * i)) & 511) * factor - v) <= factor * 1.5))
  }
})
