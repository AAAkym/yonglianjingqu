import {courtyard} from './guide/courtyard.js'
import {craftBoards} from './guide/craft.js'
import {attachPlaques,fitGallery} from './guide/workshops.js'
import { visitors, gardenLights, steam, goldenFingerFountain } from './life.js'
import { batchStatic, combineLeaves, distanceDetail, batchCabins } from './batch.js'
import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { makeWater, wetMirror, patch, atmosphere, uniform } from './shaders.js'
import { preview } from './preview.js'
import { Ground } from './physics.js'
import { installParkTextures, smallBitmap } from './park-textures.js'

const V = T.Vector3,
  C = T.Color
export const presets = {
  day: ['江南晴昼', [-0.59, 0.74, 0.39], 0xffefdb, 0xaabed3, 3.42, 1, 0.0, 0.065, 0.25, 1.0],
  sunset: [
    '落日熔金',
    [-0.57, Math.sin((14 * Math.PI) / 180), -0.786],
    0xffaa56,
    0xf1ad84,
    3.8,
    0.59,
    0.12,
    0.25,
    1.56,
    1.12,
  ],
  rain: ['烟雨蓝调', [0.35, 0.48, -0.77], 0xb6cfff, 0x90acc5, 1.05, 0.58, 0.88, 0.49, 0.05, 1.18],
  night: ['非遗夜游', [0.44, 0.62, -0.66], 0x99bcff, 0x172748, 0.31, 0.09, 0.1, 0.29, 0.1, 1.25],
}
const files = [
  'terrain_water_bridges',
  'workshops_indoors',
  'landmarks_rides',
  'zones_foliage_skyline',
  'yonglian_town',
].map((k) => 'park_' + k + '.glb')

// These are the panorama camera positions in the same survey coordinates as the POIs.
const outdoorProbes = {
  probe_outdoor_canal: [852.5, 930, 4.8],
  probe_cow_bridge: [675, 635, 5.2],
  probe_ferris_plaza: [532, 510, 5.2],
}

// glTF places node extras on a parent Group when one mesh has several primitives.
export function bakedMaps(o, m, catalog, texture) {
  if (!o.geometry.attributes.uv1) return []
  return ['lightMap', 'aoMap'].map((property, i) => {
    const ref = o.userData[property] ?? o.parent?.userData[property] ?? m.userData[property]
    const names = [o.name, o.parent?.name, m.name].filter(Boolean)
    const files =
      typeof ref === 'string'
        ? [ref.split(/[/\\]/).at(-1)]
        : names.flatMap((n) => [
            (i ? 'ao_' : 'lm_') + n + '.webp',
            n + (i ? '_ao' : '_lightmap') + '.webp',
          ])
    for (const file of files)
      for (const folder of ['lightmaps', 'textures'])
        if (catalog[folder]?.includes(file)) return texture(file.replace(/\.webp$/i, ''), !i, 1, folder)
    return null
  })
}

// Keep UV scale/rotation and sampler state on each texture. Three keys its
// internal GL cache by Source plus sampler state, so the upload can be shared.
export function shareImageSources(root) {
  const seen = new Set(), sources = new Map(), duplicates = new Set()
  root.traverse((obj) => {
    if (!obj.isMesh) return
    for (const mat of [].concat(obj.material)) {
      for (const map of Object.values(mat)) {
        if (!map?.isTexture || seen.has(map)) continue
        seen.add(map)
        const digest = map.userData.imageDigest
        if (!digest) continue
        if (!sources.has(digest)) sources.set(digest, map.source)
        const shared = sources.get(digest)
        if (shared === map.source) continue
        if (map.source.data !== shared.data) duplicates.add(map.source.data)
        map.source = shared
      }
    }
  })
  for (const image of duplicates) image.close?.()
  return { sources: sources.size, sharedImages: duplicates.size }
}

// AO is scalar. Decode only a narrow strip of RGBA at a time and upload R8.
function loadOcclusion(url, pending) {
  const map = new T.DataTexture(new Uint8Array([255]), 1, 1, T.RedFormat)
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.generateMipmaps = true
  pending.push((async () => {
    const response = await fetch(url)
    if (!response.ok) throw Error('AO texture ' + url + ' ' + response.status)
    const image = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none' })
    const { width, height } = image
    const buf = new Uint8Array(width * height)
    const strip = new OffscreenCanvas(width, 96)
    const context = strip.getContext('2d', { willReadFrequently: true })
    for (let y = 0; y < height; y += strip.height) {
      const rows = Math.min(height - y, strip.height)
      context.drawImage(image, 0, y, width, rows, 0, 0, width, rows)
      const rgba = context.getImageData(0, 0, width, rows).data
      for (let i = 0; i < rows * width; i++) buf[y * width + i] = rgba[4 * i]
    }
    image.close()
    map.image = { data: buf, width, height }
    map.needsUpdate = true
  })())
  return map
}

// RGB9_E5 keeps the full 4K linear sky, including highlights above 1.0, in
// four bytes per direction. The smaller filtered panorama is only used for IBL.
export function packSkyRadiance(half) {
  const packed = new Uint32Array(half.length / 4)
  const channel = (h, exp) =>
    ((h & 1023) | (h >= 1024 ? 1024 : 0)) >>> (exp - Math.max(1, h >>> 10) + 1)
  for (let i = 0; i < packed.length; i++) {
    const r = half[4 * i], g = half[4 * i + 1], b = half[4 * i + 2]
    const exp = Math.min(31, (Math.max(r, g, b) >>> 10) + 1)
    packed[i] = (exp << 27) | (channel(b, exp) << 18) | (channel(g, exp) << 9) | channel(r, exp)
  }
  return packed
}

async function loadSkyDome(name) {
  const source = await new HDRLoader().loadAsync('./assets/probes/' + name + '.hdr')
  const { width, height, data } = source.image
  const map = new T.DataTexture(packSkyRadiance(data), width, height, T.RGBFormat, T.UnsignedInt5999Type)
  map.name = name
  map.flipY = true
  map.colorSpace = T.LinearSRGBColorSpace
  map.minFilter = map.magFilter = T.LinearFilter
  map.wrapS = T.RepeatWrapping
  map.needsUpdate = true
  source.dispose()
  return map
}

async function hdrEnvironment(pmrem, name) {
  let image
  try {
    image = await new HDRLoader().loadAsync('./assets/probes/' + name + '.hdr')
    // An empty render can still have a valid RGBE header and a few hot pixels.
    const { data } = image.image
    let light = 0
    for (let i = 0; i < data.length; i += 64)
      light += T.DataUtils.fromHalfFloat(Math.max(data[i], data[i + 1], data[i + 2]))
    if (!((light * 64) / data.length > 0.0001)) return null
    const env = pmrem.fromEquirectangular(image).texture
    env.name = name
    return env
  } catch (error) {
    console.warn('环境图加载失败', name, error)
    return null
  } finally {
    image?.dispose()
  }
}

export function roomFrame(park, room) {
  const center = new V(...room.three_pos)
  const edge = park.adj[park.pois[room.id].nearest_nav_node].find((e) => e.to.endsWith('_DOOR'))
  const door = new V(...park.nodes[edge.to].three)
  const dir = door.clone().sub(center).setY(0).normalize()
  const [w, d] = room.size_m
  // The covered front gallery projects 2.1 m past the facade. Leave a drip edge
  // on both sides, keeping the actual room origin for navigation, lamps and probes.
  const roofCenter = center.clone().addScaledVector(dir, 0.85)
  return { room, center, roofCenter, door, dir, half: new T.Vector2(w / 2 + 1, d / 2 + 1.85), details: [] }
}

// Exported fixtures may consist of multiple material primitives. Classify in world
// space before merging, with the enclosing architectural shell kept in reflections.
function classifyDetail(o, key, rooms) {
  const g = o.geometry
  if (!g.boundingBox) g.computeBoundingBox()
  const p = g.boundingBox.getCenter(new V()).applyMatrix4(o.matrixWorld)
  if (
    !/shell|roof|eave|rafter|tile|firewall|wall|window|open_leaf|door|post|clerestory|transom|ramp|paving|lattice|gilt_plaque/i.test(
      key,
    )
  ) {
    for (const { room, center, dir } of rooms) {
      const q = p.clone().sub(center)
      if (
        q.y < 0 ||
        q.y > 4.6 ||
        Math.abs(q.dot(dir)) > room.size_m[1] / 2 ||
        Math.abs(q.x * dir.z - q.z * dir.x) > room.size_m[0] / 2
      )
        continue
      const size = g.boundingBox.getSize(new V()).multiply(o.getWorldScale(new V()))
      if (Math.max(size.x, size.z) > 12 || size.y > 4.1) continue
      o.layers.set(1)
      o.userData.roomId = room.id
      return
    }
  }
  if (
    /Reed_Clump|Rice_Ears|flower_planter|Wildflower|Clover|Chi_Spout|Granite_sills_and_joinery|Carved_bays|relief|fretwork|inscription|eave_rafters|drip_tiles|veranda_dining|potted_bamboo|courtyard_tables/i.test(
      key,
    )
  ) {
    o.layers.set(1)
    o.userData.detailRange = /eave_rafters|drip_tiles|Granite_sills_and_joinery|Carved_bays/i.test(key)
      ? 115
      : 95
  } else if (
    /Crown_Foliage_(North_Woodland|Shelterbelt|Park|Feimili|Horse|Ranch)|Paddock|Rope_Walk|Proverb|Scarecrow|Twin_Row_Peaked|Obstacle_Rafts|Helical_Flumes|Rainbow_Mat|Tipping_Bucket|Lazy_River|Equestrian|Sightseeing|InnerCourt|EastCourt|Flagstones|Paifang|Jungle_Mouse|FlyingChairs|Bumper|Ghost|Eco_Coach|Portal_Colonnade|Zebra/i.test(
      key,
    )
  ) {
    o.layers.set(1)
  }
}
// Trim immutable vertex buffers before batching. Positions and tiled UVs
// remain floating point. Keep the original data on full-quality desktops.
function compactAttributes(root) {
  const seen = new Set()
  root.traverse((o) => {
    const g = o.geometry
    if (!o.isMesh || o.isSkinnedMesh || seen.has(g)) return
    seen.add(g)
    if (g.index?.array instanceof Uint32Array && g.attributes.position.count < 65536)
      g.setIndex(new T.BufferAttribute(new Uint16Array(g.index.array), 1))
    for (const name of ['normal', 'uv1']) {
      const a = g.attributes[name]
      if (!a || a.isInterleavedBufferAttribute || a.normalized || !(a.array instanceof Float32Array)) continue
      const signed = name === 'normal'
      if (!signed && a.array.some((x) => x < 0 || x > 1)) continue
      const packed = signed ? new Int8Array(a.array.length) : new Uint16Array(a.array.length)
      const scale = signed ? 127 : 65535
      for (let i = 0; i < packed.length; ++i)
        packed[i] = Math.round(Math.max(-1, Math.min(1, a.array[i])) * scale)
      g.setAttribute(name, new T.BufferAttribute(packed, a.itemSize, true))
    }
  })
}

export class Engine {
  constructor(park, canvas, errors, compact = false) {
    this.errors = errors
    this.park = park
    const renderer = (this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
    }))
    renderer.outputColorSpace = T.SRGBColorSpace
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.info.autoReset = false
    renderer.debug.onShaderError = (gl, program, vs, fs) => {
      const msg = [gl.getShaderInfoLog(vs), gl.getShaderInfoLog(fs), gl.getProgramInfoLog(program)].join(
        '\n',
      )
      errors.push(msg)
      console.error(msg)
    }
    canvas.addEventListener('webglcontextlost', () => errors.push('WebGL context lost'))
    const gl = renderer.getContext(),
      debug = gl.getExtension('WEBGL_debug_renderer_info')
    this.gpu = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
    const quality = new URLSearchParams(location.search).get('quality')
    this.visitor = quality !== 'full' && new URLSearchParams(location.search).get('studio') !== '1'
    this.compact = compact || this.visitor
    this.software = /SwiftShader|llvmpipe|software rasterizer|Microsoft Basic Render/i.test(this.gpu)
    this.lite = this.visitor || quality === 'lite' || this.software || (quality !== 'full' && (compact || (navigator.deviceMemory ?? 8) <= 4))
    renderer.shadowMap.enabled = !this.software && !(this.visitor && (navigator.deviceMemory??8)<=2)
    this.scene = new T.Scene()
    this.camera = new T.PerspectiveCamera(48, 1, 0.12, 3600)
    this.camera.layers.enable(1)
    this.scene.fog = new T.FogExp2(0xb9d5e3, 0.0017)
    this.time = 0
    this.frames = 0
    this.avg = 16.7
    this.fps = 0
    this.motion = []
    this.glows = new Map()
    this.probes = []
    this.lamps = []
    this.rideLights = []
    this.quality = 0.5
    this.rooms = park.data.walkin_interiors.map((room) => roomFrame(park, room))
    this.uniforms = {
      uRoomsCenterDir: uniform(
        this.rooms.map(({ roofCenter: p, dir }) => new T.Vector4(p.x, p.z, dir.x, dir.z)),
      ),
      uRoomsHalfSize: uniform(this.rooms.map((r) => r.half)),
      uBank: uniform(null),
      uLampMap: uniform(null),
      uLampPower: uniform(0),
      uClock: uniform(0),
      uSun: uniform(new V(...presets.day[1]).normalize()),
      uSunColor: uniform(new C()),
      uMistColor: uniform(new C()),
      uDay: uniform(1),
      uWetness: uniform(0),
      uMist: uniform(0),
      uShaft: uniform(0),
      uPower: uniform(1),
      uFilm: uniform(null),
      uFilmProjection: uniform(new T.Matrix4()),
      uMirror: uniform(0),
      uRoom: uniform(null),
      uProbeBlend: uniform(0),
      uLocalCenter: uniform(new V()),
      uLocalBlend: uniform(0),
      uLocalLod: uniform(0),
      uEnvA: uniform(null),
      uEnvB: uniform(null),
      uEnvPower: uniform(0.64),
      uEnvLodB: uniform(0),
      uSkyA: uniform(null),
      uSkyB: uniform(null),
      uSkyMix: uniform(0),
      uSkyFallback: uniform(0),
    }
    this.weather = 'day'
    this.fixturePower = 0
    this.setupPost()
  }
  setupPost() {
    const w = this.lite ? 1 : innerWidth,
      h = this.lite ? 1 : innerHeight
    const rt = new T.WebGLRenderTarget(w, h, {
      type: T.HalfFloatType,
      depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
    })
    const composer = (this.composer = new EffectComposer(this.renderer, rt))
    composer.addPass(new RenderPass(this.scene, this.camera))
    if (!this.lite) this.addEffects(composer, rt, w, h)
    composer.addPass(new OutputPass())
    this.resize()
    addEventListener('resize', () => this.resize())
  }
  addEffects(composer, rt, w, h) {
    const ao = (this.ao = new GTAOPass(
      this.scene,
      this.camera,
      w,
      h,
      { depthTexture: rt.depthTexture },
      { radius: 1.55, scale: 0.93, thickness: 0.54, distanceFallOff: 0.9, samples: 8 },
    ))
    ao.blendIntensity = 0.62
    this.bloom = new UnrealBloomPass(new T.Vector2(w, h), 0.11, 0.36, 1.65)
    composer.addPass(ao)
    composer.addPass(this.bloom)
    composer.addPass(new SMAAPass())
  }
  resize() {
    const scale = this.lite
      ? Math.min(1, Math.sqrt((this.software ? 480000 : 920000) / (innerWidth * innerHeight)))
      : 1
    const w = Math.max(1, Math.round(innerWidth * scale)),
      h = Math.max(1, Math.round(innerHeight * scale))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.composer.setSize(w, h)
    this.ao?.setSize(Math.ceil(w * this.quality), Math.ceil(h * this.quality))
    this.bloom?.setSize(Math.ceil(w * 0.65), Math.ceil(h * 0.65))
  }
  async load(progress) {
    const { scene, renderer, park, uniforms: u } = this
    const catalog = await (await fetch('./assets/catalog.json')).json()
    const lite = this.lite
    const draco = new DRACOLoader().setDecoderPath('./draco/').setWorkerLimit(lite ? 1 : 2)
    const loader = new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder)
    const small = lite && (this.compact || navigator.deviceMemory <= 2 || (this.software && innerWidth < 720))
    const budget = installParkTextures(loader, lite, this.errors, small ? 256 : 512)
    this.textureStats = budget.stats
    const textureStats = this.textureStats
    const textures = new Map(),
      pending = [],
      tl = new T.TextureLoader()
    function texture(name, srgb = false, channel = 0, folder = 'textures') {
      const key = [folder, name, srgb, channel].join(':')
      if (!textures.has(key)) {
        const url = './assets/' + folder + '/' + name + '.webp'
        let map
        if (lite && typeof createImageBitmap === 'function') {
          map = new T.Texture()
          pending.push(budget.enqueue(async () => {
            const sky = name.startsWith('jiangnan_sky')
            try {
              map.image = await smallBitmap(url, sky ? 1024 : small ? 256 : 512, !channel)
              map.needsUpdate = true
            } catch (error) {
              // Baked light and AO are optional. Missing maps are detached below.
              if (channel !== 1) throw error
              textureStats.missingBakes = (textureStats.missingBakes || 0) + 1
              console.warn('烘焙贴图暂不可用', url, error)
            }
          }))
        } else if (channel === 1 && name.startsWith('ao_') && typeof OffscreenCanvas !== 'undefined') {
          map = loadOcclusion(url, pending)
        } else {
          let resolve
          pending.push(new Promise((r) => (resolve = r)))
          map = tl.load(url, resolve, undefined, resolve)
        }
        map.name = folder + '/' + name
        if (srgb) map.colorSpace = T.SRGBColorSpace
        if (!channel) map.wrapS = map.wrapT = T.RepeatWrapping
        if (name.startsWith('jiangnan_sky')) map.wrapT = T.ClampToEdgeWrapping
        map.anisotropy = lite ? 1 : 4
        map.channel = channel
        if (channel === 1) map.flipY = false
        textures.set(key, map)
      }
      return textures.get(key)
    }
    const ripple = texture('water_ripple_normal')
    const fallbackSky = texture('jiangnan_sky_4k', true)
    if (lite) {
      // Decode the shared lightmaps before Draco reaches its peak memory usage.
      // The same texture keys are reused by bakedMaps during material setup.
      for (const file of catalog.lightmaps || []) {
        if (/^(ao|lm)_.+\.webp$/.test(file))
          texture(file.slice(0, -5), file.startsWith('lm_'), 1, 'lightmaps')
      }
      await Promise.all(pending)
    }
    this.skies = {}
    for (const id of Object.keys(presets)) {
      const key = 'jiangnan_sky_' + id
      const hdr = !lite && catalog.probes?.includes(key + '_2k.hdr') ? key + '_2k' : null
      const dome = !lite && catalog.probes?.includes(key + '_4k.hdr') ? key + '_4k' : null
      const sky = !lite && !dome && catalog.textures.includes(key + '_4k.webp')
        ? texture(key + '_4k', true) : fallbackSky
      this.skies[id] = { sky, hdr, dome }
    }
    if (!lite && catalog.lightmaps?.includes('gi_manifest.json')) {
      const manifest = await (await fetch('./assets/lightmaps/gi_manifest.json')).json()
      const zones = Object.values(manifest.zones).filter(
        (z) => !z.file.includes('yonglian_town') && catalog.lightmaps.includes(z.file),
      )
      if (zones.length) {
        const atlas = document.createElement('canvas')
        atlas.width = atlas.height = 4096
        const ctx = atlas.getContext('2d')
        for (const [i, z] of zones.slice(0, 4).entries()) {
          const image = await createImageBitmap(
            await (await fetch('./assets/lightmaps/' + z.file)).blob(),
          )
          ctx.drawImage(image, (i % 2) * 2048, Math.floor(i / 2) * 2048, 2048, 2048)
          image.close()
        }
        const map = new T.CanvasTexture(atlas)
        map.flipY = false
        map.colorSpace = T.SRGBColorSpace
        u.uGI = uniform(map)
        u.uZones = uniform(
          Array.from({ length: 4 }, (_, i) =>
            zones[i] ? new V(...zones[i].three_center_xz, zones[i].ortho_span_m) : new V(0, 0, -1),
          ),
        )
      }
      const tz = manifest.zones?.ColabGI_yonglian_town
      if (tz && catalog.lightmaps.includes(tz.file)) {
        const tMap = texture(tz.file.replace(/\.webp$/i, ''), true, 1, 'lightmaps')
        tMap.flipY = false
        u.uTownGI = uniform(tMap)
        u.uTownZone = uniform(new V(...tz.three_center_xz, tz.ortho_span_m))
      }
    }
    const root = (this.root = new T.Group())
    this.models = []
    this.fallback = []
    const missing = []
    const labels = ['河岸与桥梁', '作坊与戏台', '乐园设施', '水上乐园与林木', '永联小镇']
    try {
      // Let each GLB parser and its compressed buffers retire before reading
      // the next one. Only the scene nodes and shared image Sources survive.
      for (const [i, file] of files.entries()) {
        progress('载入' + labels[i] + '　' + (i + 1) + ' / ' + files.length)
        if (catalog.models.includes(file)) {
          try {
            const { scene: part } = await loader.loadAsync((this.visitor ? './guide/models/' : './assets/models/') + file)
            if (lite) compactAttributes(part)
            root.add(part)
            this.models.push(file)
            missing.push(false)
            continue
          } catch (e) {
            this.errors.push(file + ' ' + e.message)
          }
        }
        this.fallback.push(file)
        missing.push(true)
      }
    } finally {
      budget.clear()
      draco.dispose()
    }
    if (missing.slice(0, 4).some(Boolean)) root.add(preview(park, missing, texture))
    if (lite) {
      // Let the decoder worker finish terminating before building collision and render buffers.
      await new Promise(resolve => setTimeout(resolve, 80))
    }
    if(this.visitor)this.galleryAdjusted=fitGallery(root)
    scene.add(root)
    root.updateMatrixWorld(true)
    if(this.visitor)craftBoards(this,root)
    this.imageReuse = shareImageSources(root)
    const leaves = combineLeaves(root)
    const patched = new Map(),
      classify = (o, m) => o.name + ' ' + (o.parent?.name || '') + ' ' + m.name
    root.traverse((o) => {
      const name = o.name
      if (/^(Carousel_Pavilion_(Main|Royal)|FerrisWheel_Static_Support)$/.test(name)) {
        const lamp = new T.PointLight(0xffb563, 0, 16, 1.85)
        o.getWorldPosition(lamp.position)
        if (name.startsWith('Ferris')) lamp.position.lerp(new V(...park.nodes.FERRIS_PLAZA.three), 0.68)
        lamp.position.y += name.endsWith('Main') ? 4.7 : 3.25
        this.rideLights.push(lamp)
        scene.add(lamp)
      }
      if (
        /FerrisWheel_Wheel_Rotor|FerrisWheel_Gondola_|CowIsland_Windmill_Blades|Carousel_Rotor|Waterwheel_Rotor|Boat_Hull|CanalBoat|Pedal_Boat|Sightseeing_?Train|FlyingChairs_Rotor|PirateShip_Hull_Rotor/i.test(
          name,
        )
      ) {
        const parent = this.motion.find((m) => m.o === o.parent)
        if (!parent || (/Gondola/.test(name) && /Wheel_Rotor/.test(parent.name))) {
          this.motion.push({ o, origin: o.position.clone(), q: o.quaternion.clone(), name })
        }
      }
      if (o.isLight) o.visible = false
      if (!o.isMesh) return
      const mats = [].concat(o.material)
      const label = classify(o, mats[0])
      classifyDetail(o, label, this.rooms)
      if (lite && /Crown_Foliage|Pan_and_roll_tiles|roof_|tile_rim|eave_rafters|lantern|Skyline_|Tree_Crown|Flying_corners_and_drip_tiles/i.test(label))
        o.userData.noCollision = true
      for (const r of this.rooms) {
        if (r.source || !label.includes(r.room.id)) continue
        if (/Cauldron_and_bamboo_steamers|Steamer_copper_condenser/i.test(label))
          r.source = (r.room.id === 'S01' ? new V(-0.721, 1.1, 0) : new V(0, 3.02, 0)).applyMatrix4(
            o.matrixWorld,
          )
      }
      if (
        mats.every((m) =>
          /Water_?Surface|River_Surface|Lake_Surface|水面|Water_Plane|WaterShader/i.test(classify(o, m)),
        )
      ) {
        o.visible = false
        return
      }
      o.castShadow =
        !/lawn|grass_floor|ground|terrain|skyline|town_villa|town_commercial|granite_curb|reed_clump|rice_ears|revetment|drainage|paths_piazzas|Wildflower|Clover/i.test(
          label,
        )
      // Keep outer Yonglian Town / horizon world off the interior park water Reflector pass (layer 0 -> 1)
      if (/^Town_|Miaofeng_Road|Yonggang_Avenue/i.test(label)) {
        o.layers.set(1)
      }
      o.receiveShadow = true
      const update = (m) => {
        if (!m.isMeshStandardMaterial) return m
        const key = classify(o, m),
          wet =
            /paving|stone|roof|tile|slate|street|road|paths_|celadon|pearl|plaza|bluestone|brick|granite|aged_timber|jiangnan_aged|walnut|\bwood\b|_wood\b|timber_deck|瓦|石板/i.test(
              key,
            )
        const grass = /lawn|grass/i.test(key)
        const sway =
          !/bark|trunk|timber/i.test(m.name) &&
          /Camphor_Tree|Willow|Redwood|Shrub|Flower_Planter|11_Foliage|BotanicalTree|Leaf_Camphor|Leaf_Willow|Leaf_Redwood|leav|canopy|crown|reed|paddy|rice|树冠|芦苇/i.test(
            key,
          )
        // Only the luminous primitive emits. Its iron casing, masonry and tassels
        // often have exactly the same GLTF parent name.
        const glow =
          (/FerrisWheel_Static_Support/i.test(key) && /Honey/i.test(m.name)) ||
          /lantern|gondola|window.*light|neon|warmglow|灯笼|灯带/i.test(m.name) ||
          (/Gondola/i.test(key) && /Sky|Coral|Mint|Lemon|Rose|Enamel/i.test(m.name)) ||
          m.emissive.getHex() > 0
        const [lightMap, aoMap] = bakedMaps(o, m, catalog, texture)
        const hash = [m.uuid, wet, sway, glow, grass, lightMap?.uuid, aoMap?.uuid].join('/')
        if (patched.has(hash)) return patched.get(hash)
        const mat = this.visitor ? new T.MeshLambertMaterial({
          color:m.color, map:m.map, vertexColors:m.vertexColors, name:m.name, side:m.side,
          transparent:m.transparent, alphaTest:m.alphaTest, opacity:m.opacity, depthWrite:m.depthWrite,
          emissive:m.emissive, emissiveMap:m.emissiveMap, emissiveIntensity:m.emissiveIntensity
        }) : m.clone()
        if (lightMap) {
          mat.lightMap = lightMap
          mat.lightMapIntensity = /indoor/.test(lightMap.name) ? 1.82 : 0.84
        }
        if (aoMap) {
          mat.aoMap = aoMap
          mat.aoMapIntensity = /indoor/.test(aoMap.name) ? 0.86 : 0.61
        }
        if (glow) {
          if (!mat.emissive.getHex())
            mat.emissive.copy(/gondola/i.test(key) ? mat.color : new C(0xff792c))
          this.glows.set(mat, Math.max(0.75, mat.emissiveIntensity))
        }
        if (/^JN_(cedar|oak|lacquer|clayTile|screen|floor|plaque|silk|scarlet|tileRim)/.test(mat.name)) {
          mat.clearcoatRoughness = Math.max(0.41, mat.clearcoatRoughness || 0)
          mat.clearcoat = Math.min(0.13, mat.clearcoat || 0)
        }
        if (mat.map) mat.map.anisotropy = lite ? 1 : 4
        if(!this.visitor)patch(mat, wet, sway, u, grass)
        patched.set(hash, mat)
        return mat
      }
      o.material = Array.isArray(o.material) ? mats.map(update) : update(mats[0])
    })
    progress('校准桥面与步入路径')
    attachPlaques(this, root)
    this.ground = new Ground(root, park)
    if(this.visitor)courtyard(this)
    this.batched = this.models.length ? leaves + batchStatic(root, this.motion, this.visitor) : 0
    this.updateCabins = batchCabins(this.motion)
    this.updateCabins()
    this.updateDetail = lite ? null : await distanceDetail(root)
    this.details = []
    root.traverseVisible((o) => {
      if (!o.isMesh) return
      if (o.userData.roomId) this.rooms.find((r) => r.room.id === o.userData.roomId).details.push(o)
      if (o.userData.detailRange) this.details.push({ o, box: new T.Box3().setFromObject(o) })
    })
    await Promise.all(pending)
    this.bakes = { lightMap: 0, aoMap: 0 }
    for (const mat of patched.values()) {
      for (const property of ['lightMap', 'aoMap']) {
        const map = mat[property]
        if (map?.channel !== 1) continue
        if (!map.image) mat[property] = null
        else this.bakes[property]++
      }
    }
    progress('预计算四时天光与工坊反射')
    const pmrem = new T.PMREMGenerator(renderer)
    let fallbackEnv
    for (const entry of Object.values(this.skies)) {
      if (entry.dome) entry.sky = await loadSkyDome(entry.dome)
      entry.env = entry.hdr && (await hdrEnvironment(pmrem, entry.hdr))
      if (!entry.env) {
        if (!fallbackEnv) {
          const reduced = document.createElement('canvas')
          reduced.width = lite ? 256 : 1024
          reduced.height = reduced.width / 2
          reduced.getContext('2d').drawImage(fallbackSky.image, 0, 0, reduced.width, reduced.height)
          const source = new T.CanvasTexture(reduced)
          source.colorSpace = T.SRGBColorSpace
          fallbackEnv = pmrem.fromEquirectangular(source).texture
          fallbackEnv.name = 'jiangnan_sky_4k.webp'
          source.dispose()
        }
        entry.env = fallbackEnv
        entry.sky = fallbackSky
      }
      if (!entry.sky.image) entry.sky = fallbackSky
      entry.fallback = Number(entry.sky === fallbackSky)
    }
    this.updateSkies(0, true)
    scene.environmentIntensity = 0.64
    u.uRoom.value = scene.environment
    this.hemi = new T.HemisphereLight(0xfff8ef, 0x82725b, 0.62)
    scene.add(this.hemi)
    for (const frame of this.rooms) {
      const { room, center, door } = frame
      const lamp = new T.PointLight(0xffddb6, 55, 14, 1.85)
      lamp.layers.set(1)
      lamp.position.copy(center)
      lamp.position.y += 3.48
      scene.add(lamp)
      this.lamps.push(lamp)
      const fill = new T.PointLight(0xffbb7b, 21, 8, 1.85)
      fill.layers.set(1)
      fill.position.copy(door).lerp(center, 0.25)
      fill.position.y += 2.2
      scene.add(fill)
      this.lamps.push(fill)
      this.probes.push({ ...frame, id: room.probe_id })
    }
    const {
      origin_pdf_uv: [ox, oz],
      scale_m_per_pdf_unit: scale,
      base_ground_y_m: base,
    } = park.data.coordinate_system
    for (const [id, [x, z, height]] of Object.entries(outdoorProbes)) {
      if (lite || !catalog.probes?.includes(id + '.hdr') || this.probes.length >= 5) continue
      this.probes.push({ id, center: new V((x - ox) * scale, base + height, (z - oz) * scale) })
    }
    for (const p of this.probes) {
      if (lite) {
        p.texture = fallbackEnv
        continue
      }
      if (catalog.probes?.includes(p.id + '.hdr')) p.texture = await hdrEnvironment(pmrem, p.id)
      if (!p.texture) {
        const background = scene.background
        scene.background = scene.environment
        const position = p.center.clone()
        if (p.room) position.y += 1.64
        p.texture = pmrem.fromScene(scene, 0.03, 0.09, p.room ? 22 : 110, {
          size: 256,
          position,
        }).texture
        scene.background = background
        p.texture.name = p.id
        p.captured = true
      }
    }
    pmrem.dispose()
    if (lite) {
      // A single animated normal-mapped surface avoids re-rendering the
      // full town for the reflected camera and the shore depth map.
      ripple.repeat.set(200, 200)
      this.water = new T.Mesh(
        new T.PlaneGeometry(2500, 2500),
        new T.MeshStandardMaterial({
          color: 0x477b75, roughness: 0.28, metalness: 0.16,
          normalMap: ripple, normalScale: new T.Vector2(0.22, 0.22),
        }),
      )
      this.water.rotation.x = -Math.PI / 2
      this.water.position.y = park.data.coordinate_system.water_level_y_m
      scene.add(this.water)
    } else {
      this.water = makeWater(
        renderer,
        scene,
        this.camera,
        park.data.coordinate_system.water_level_y_m,
        ripple,
        u,
      )
      this.mirror = wetMirror(
        scene,
        renderer,
        this.camera,
        park.data.coordinate_system.base_ground_y_m + 0.05,
        u,
      )
    }
    this.rain = atmosphere(scene, park, u)
    this.suns = [43, 362].map((span, i) => {
      const light = new T.DirectionalLight(0xffffff, 1)
      light.castShadow = !this.software && (!lite || i === 1)
      light.shadow.autoUpdate = false
      light.shadow.needsUpdate = true
      light.shadow.mapSize.setScalar(this.visitor ? (innerWidth<700?1024:1536) : lite ? 1024 : i ? 3072 : 2048)
      Object.assign(light.shadow.camera, {
        left: -span,
        right: span,
        top: span,
        bottom: -span,
        near: 0.2,
        far: 1500,
      })
      light.shadow.normalBias = i ? 0.105 : 0.023
      light.shadow.bias = i ? -0.00014 : -0.000028
      light.shadow.radius = i ? 1.05 : 1.35
      scene.add(light, light.target)
      return light
    })
    this.garden = gardenLights(this)
    this.visitors = visitors(this)
    this.fountain = goldenFingerFountain(this)
    // Nighttime architectural golden hero uplights for Golden Finger & Roundabout Flame
    for (const [x, y, z, dist] of [
      [-551.5, 6.5, -501.0, 48],
      [-558.0, 10.5, -495.5, 42],
      [-385.0, 8.5, -98.0, 42],
    ]) {
      const lamp = new T.PointLight(0xffcf6a, 0, dist, 1.45)
      lamp.position.set(x, y, z)
      this.rideLights.push(lamp)
      scene.add(lamp)
    }
    for (const frame of this.rooms) steam(this, frame)
    this.update(0, true)
    progress('点亮江南水乡')
  }
  setWeather(id) {
    id =
      {
        clear: 'day',
        sunny: 'day',
        afternoon: 'day',
        golden: 'sunset',
        blue: 'rain',
        bluehour: 'rain',
        rainy: 'rain',
        wet: 'rain',
        heritage: 'night',
      }[id] || id
    const key = Object.keys(presets).find((k) => k === id || presets[k][0] === id)
    if (!key) return false
    this.weather = key
    this.park.setSun(presets[key][1])
    return true
  }
  updateSkies(dt, first = false) {
    const u = this.uniforms
    if (first) {
      this.skyA = this.skyB = this.weather
      this.skyProgress = 0
    }
    if (this.skyA === this.skyB) this.skyB = this.weather
    // If a third preset is requested, finish the current blend quickly. Never
    // replace a visible texture halfway through a transition.
    if (this.skyA !== this.skyB) {
      const reverse = this.weather === this.skyA
      const speed = reverse ? -1 : this.weather === this.skyB ? 1 : 4
      this.skyProgress += (dt * speed) / 1.12
      if (this.skyProgress >= 1 || this.skyProgress <= 0) {
        if (this.skyProgress >= 1) this.skyA = this.skyB
        this.skyB = this.weather
        this.skyProgress = 0
      }
    }
    const a = this.skies[this.skyA],
      b = this.skies[this.skyB]
    this.scene.environment = u.uEnvA.value = a.env
    u.uEnvB.value = b.env
    u.uEnvLodB.value = b.env.mipmaps.length - 1
    u.uSkyA.value = a.sky
    u.uSkyB.value = b.sky
    u.uSkyMix.value = T.MathUtils.smoothstep(this.skyProgress, 0, 1)
    u.uSkyFallback.value = T.MathUtils.lerp(a.fallback, b.fallback, u.uSkyMix.value)
  }
  update(dt, first = false) {
    this.time += dt
    const { uniforms: u, scene, camera, renderer } = this,
      t = this.time
    const [, sun, color, fog, power, day, wet, mist, shaft, exposure] = presets[this.weather]
    const k = first ? 1 : 1 - Math.exp(-dt * 2.5)
    this.updateSkies(dt, first)
    u.uClock.value = t
    u.uSun.value.lerp(new V(...sun), k).normalize()
    u.uSunColor.value.lerp(new C(color), k)
    u.uMistColor.value.lerp(new C(fog), k)
    for (const [field, value] of [
      [u.uDay, day],
      [u.uWetness, wet],
      [u.uMist, mist],
      [u.uShaft, shaft],
      [u.uPower, power],
    ])
      field.value += (value - field.value) * k
    const daylight = u.uDay.value,
      night = 1 - daylight
    this.visitors(t, dt)
    this.updateDetail?.(camera.position)
    const fixtureTarget = { day: 0, sunset: 0.48, rain: 0.22, night: 1 }[this.weather]
    this.fixturePower += (fixtureTarget - this.fixturePower) * k
    const lanterns = this.fixturePower
    this.garden(lanterns)
    for (const lamp of this.rideLights) {
      lamp.intensity = lanterns * 62
      lamp.visible = lamp.intensity > 0.05
    }
    for (const { o, box } of this.details)
      o.visible = box.distanceToPoint(camera.position) <= o.userData.detailRange
    scene.fog.color.copy(u.uMistColor.value)
    scene.fog.density =
      (0.00047 + 0.00132 * u.uMist.value) * Math.min(1, 148 / Math.max(camera.position.y, 1))
    this.hemi.color.set(0xfff8ef).lerp(new C(0xb4ceff), night)
    this.hemi.groundColor.set(0x82725b).lerp(new C(0x646f90), night)
    this.hemi.intensity = (this.visitor ? .79 : .51) + night * 0.04 + 0.41 * u.uWetness.value
    let indoor = 0,
      active = null,
      outdoor = null,
      proximity = 0
    for (const p of this.probes) {
      if (!p.room) {
        const strength = 1 - T.MathUtils.smoothstep(camera.position.distanceTo(p.center), 9, 54)
        if (strength > proximity) {
          outdoor = p
          proximity = strength
        }
        continue
      }
      const q = camera.position.clone().sub(p.center),
        [w, d] = p.room.size_m
      const near = q.lengthSq() <= 48 * 48
      if (near !== p.near) {
        p.near = near
        for (const mesh of p.details) mesh.visible = near
      }
      const margin = Math.min(
        d / 2 - Math.abs(q.dot(p.dir)),
        w / 2 - Math.abs(q.x * p.dir.z - q.z * p.dir.x),
        4.3 - q.y,
      )
      if (margin > -1.45) {
        active = p
        indoor = T.MathUtils.smoothstep(margin, -1.45, 1.6)
      }
    }
    this.indoor = indoor > 0.45 ? active.room.id : null
    u.uProbeBlend.value += (indoor - u.uProbeBlend.value) * k
    const blend = u.uProbeBlend.value
    const local = active ?? outdoor
    if (local && (local.texture === u.uRoom.value || u.uLocalBlend.value < 0.002)) {
      u.uRoom.value = local.texture
      u.uLocalCenter.value.copy(local.center)
      u.uLocalLod.value = local.texture.mipmaps.length - 1
    }
    const weight = local?.texture === u.uRoom.value ? (active ? indoor : proximity * 0.42) : 0
    u.uLocalBlend.value = T.MathUtils.damp(u.uLocalBlend.value, weight, weight ? 5 : 15, dt)
    renderer.toneMappingExposure += (exposure + blend * 0.22 - renderer.toneMappingExposure) * k
    scene.environmentIntensity = u.uEnvPower.value = (0.065 + daylight * 0.42 + u.uWetness.value * 0.21) * (1 - blend * 0.35)
    this.rain.visible = u.uWetness.value > 0.27
    for (const [m, v] of this.glows)
      m.emissiveIntensity = Math.min(1.45, Math.min(v, 2) * (0.1 + lanterns * 1.1))
    this.lamps.forEach((l, i) => {
      // Diffuse interior fill remains on during the day. The exposed lanterns
      // follow the same dimmer as the garden fixtures and wet-ground light pools.
      l.intensity = i % 2 ? 11 * lanterns : (28 + 10 * lanterns) * (1 + lanterns * 0.018 * Math.sin(t * 6.5))
      l.visible = camera.position.distanceToSquared(l.position) <= 62 * 62
    })
    if (this.bloom) this.bloom.strength = 0.11 + night * 0.13
    if (this.lite) this.water.material.normalMap.offset.set(t * 0.013, -t * 0.018)
    for (const [i, l] of this.suns.entries()) {
      const inTown = camera.position.x < -315
      const p = i
        ? inTown
          ? new V(
              Math.round(T.MathUtils.clamp(camera.position.x, -580, -320) / 64) * 64,
              0,
              Math.round(T.MathUtils.clamp(camera.position.z, -520, 0) / 64) * 64,
            )
          : new V()
        : new V(Math.round(camera.position.x / 4) * 4, 0, Math.round(camera.position.z / 4) * 4)
      if(this.visitor&&i){
        // Keep a single shadow atlas close to the visitor, then widen it in overview.
        const range=camera.position.y<18?64:camera.position.y<55?155:400
        if(range<400){
          p.x=Math.round(camera.position.x/18)*18
          p.z=Math.round(camera.position.z/18)*18
        }
        if(l.shadow.camera.right!==range){
          Object.assign(l.shadow.camera,{left:-range,right:range,top:range,bottom:-range})
          l.shadow.camera.updateProjectionMatrix()
          l.shadow.needsUpdate=true
        }
      }
      const dir = u.uSun.value
      const moved = l.target.position.distanceToSquared(p) > 1
      const changed = l.position.clone().sub(p).normalize().distanceToSquared(dir) > 0.000004
      l.color.copy(u.uSunColor.value)
      const farWeight = 0.69 + 0.31 * T.MathUtils.smoothstep(camera.position.y, 6, 42)
      l.intensity = u.uPower.value * (i ? farWeight : 1 - farWeight)
      if (first || moved || changed || this.frames % (i ? 180 : 24) === 0) {
        l.position.copy(p).addScaledVector(dir, 690)
        l.target.position.copy(p)
        l.shadow.needsUpdate = true
      }
    }
    for (const { name, o, origin, q } of this.motion) {
      if (/boat|train/i.test(name)) {
        const train = /train/i.test(name)
        o.position
          .copy(origin)
          .addScaledVector(
            new V(1, 0, 0).applyQuaternion(q),
            Math.sin(t * (train ? 0.16 : 0.11)) * (train ? 19 : 7),
          )
        if (!train) o.position.y += 0.049 * Math.sin(t * 1.7)
        continue
      }
      const axis = String(o.userData.axis || (/carousel|FlyingChairs/i.test(name) ? 'y' : 'z'))
      const speed = /gondola/i.test(name)
        ? -0.075
        : /Ferris/i.test(name)
          ? 0.075
          : /windmill/i.test(name)
            ? 0.63
            : 0.29
      const angle = /PirateShip/i.test(name) ? Math.sin(t * 0.94) * 0.85 : t * speed
      o.quaternion
        .copy(q)
        .multiply(
          new T.Quaternion().setFromAxisAngle(
            new V().setComponent('xyz'.indexOf(axis.toLowerCase()), 1),
            angle,
          ),
        )
    }
    this.updateCabins()
  }
  render(dt) {
    const { renderer, composer, ao } = this
    this.update(dt)
    renderer.info.reset()
    this.mirror?.()
    // The ping-pong read buffer changes every frame. Reuse opaque scene depth
    // for GTAO normals instead of drawing every asset again with an override.
    if (ao) {
      const depth = composer.readBuffer.depthTexture
      ao.gtaoMaterial.uniforms.tDepth.value = depth
      ao.pdMaterial.uniforms.tDepth.value = depth
    }
    composer.render(dt)
    this.frames++
    this.avg += (dt * 1000 - this.avg) * 0.085
    if (ao && this.frames % 60 === 0) {
      const q = this.avg > 24 ? 0.38 : this.avg < 18 ? 0.5 : this.quality
      if (this.quality !== q) {
        this.quality = q
        ao.setSize(Math.ceil(innerWidth * q), Math.ceil(innerHeight * q))
      }
    }
    const now = performance.now()
    if (!this.measure) this.measure = { start: now, n: this.frames }
    if (now - this.measure.start >= 1000) {
      this.fps = Math.round((10000 * (this.frames - this.measure.n)) / (now - this.measure.start)) / 10
      this.measure = null
    }
  }
  metrics() {
    const { render, memory } = this.renderer.info
    return {
      fps: this.fps,
      frameMs: +this.avg.toFixed(1),
      frame: this.frames,
      drawCalls: render.calls,
      triangles: render.triangles,
      textures: memory.textures,
      imageReuse: this.imageReuse,
      geometries: memory.geometries,
      errors: [...this.errors],
      gpu: this.gpu,
      width: this.renderer.domElement.width,
      height: this.renderer.domElement.height,
      webgl2: this.renderer.getContext() instanceof WebGL2RenderingContext,
      hdr: this.composer.readBuffer.texture.type === T.HalfFloatType,
      lite: this.lite,
      textureStats: this.textureStats,
      passes: this.lite ? ['RenderPass', 'OutputPass'] : ['RenderPass', 'GTAOPass', 'UnrealBloomPass', 'SMAAPass', 'OutputPass'],
      aoScale: this.lite ? 0 : this.quality,
      models: this.models,
      fallback: this.fallback,
      batched: this.batched,
      giZones: this.uniforms.uZones?.value.filter((z) => z.z > 0).length ?? 0,
      probes: this.probes.map((p) => p.texture.name),
      capturedProbes: this.probes.filter((p) => p.captured).map((p) => p.id),
      environments: Object.values(this.skies).map((p) => p.env.name),
      skyDomes: Object.values(this.skies).map((p) => p.sky.name),
      fixturePower: +this.fixturePower.toFixed(3),
      environment: this.scene.environment.name,
      skyMix: this.uniforms.uSkyMix.value,
      localProbe: this.uniforms.uLocalBlend.value > 0.001 ? this.uniforms.uRoom.value.name : null,
      rainVisible: this.rain.visible,
      bakes: this.bakes,
      rideLights: this.rideLights.length,
    }
  }
}
