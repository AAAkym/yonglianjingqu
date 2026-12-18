import * as T from 'three'
import { MeshBVH } from 'three-mesh-bvh'

const V = T.Vector3,
  up = new V(0, 1, 0)
const ray = new T.Ray(new V(), new V(0, -1, 0)),
  box = new T.Box3(),
  body = new T.Line3()
const radius = 0.235,
  stepMargin = 0.29

// Keep only the pedestrian-height band, in world coordinates. A single BVH covers
// disconnected chunks, nested Blender transforms, and GPU-instanced trunks alike.
export class Ground {
  constructor(root, park) {
    this.park = park
    this.water = park.data.coordinate_system.water_level_y_m
    const sites = [
      ...Object.values(park.nodes).map((n) => n.three),
      ...park.data.pois.map((p) => p.three_pos),
    ]
    this.extent = new T.Box3().setFromPoints(sites.map((p) => new V(...p))).expandByScalar(24)
    this.bridges = park.spans
    this.poles = []
    // Count the collision faces first and reuse each indexed vertex once.
    // The filter, transforms and face order are identical to the render meshes.
    const parts = [], matrix = new T.Matrix4(), v = new V()
    let count = 0, vertices = 0, largest = 0
    root.updateMatrixWorld(true)
    root.traverseVisible((o) => {
      if (
        !o.isMesh ||
        o.userData.noCollision ||
        /leaf|leaves|crown_foliage|grassblade|tree_crown|foliage_crown|skyline|skybox|smoke|steam/i.test(
          o.name,
        )
      )
        return
      const g = o.geometry,
        pos = g.attributes.position,
        idx = g.index
      g.boundingBox ?? g.computeBoundingBox()
      for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
        if (o.isInstancedMesh) {
          o.getMatrixAt(k, matrix)
          matrix.premultiply(o.matrixWorld)
        } else matrix.copy(o.matrixWorld)
        box.copy(g.boundingBox).applyMatrix4(matrix)
        if (box.min.y > 6 || box.max.y <= this.water + 0.05) continue
        const n = idx ? idx.count : pos.count
        const lo = this.water + 0.05
        let indices = idx?.array || null, size = n
        if (box.max.y > 6 || box.min.y <= lo) {
          const y = new Float64Array(pos.count)
          for (let j = 0; j < pos.count; j++) y[j] = v.fromBufferAttribute(pos, j).applyMatrix4(matrix).y
          const kept = pos.count < 65536 ? new Uint16Array(n) : new Uint32Array(n)
          size = 0
          for (let j = 0; j < n; j += 3) {
            const a = idx ? idx.getX(j) : j
            const b = idx ? idx.getX(j+1) : j+1
            const c = idx ? idx.getX(j+2) : j+2
            if (Math.min(y[a],y[b],y[c]) > 6 || Math.max(y[a],y[b],y[c]) <= lo) continue
            kept[size++] = a; kept[size++] = b; kept[size++] = c
          }
          if (!size) continue
          if (size < n) indices = size < n/2 ? kept.slice(0,size) : kept
        }
        parts.push({pos,matrix:matrix.clone(),indices,size})
        count += size
        vertices += Math.min(pos.count,size)
        largest = Math.max(largest,pos.count)
      }
    })
    const g = new T.BufferGeometry()
    const values = new Float32Array(vertices*3), faces = new Uint32Array(count)
    const remap = new Int32Array(largest)
    let i = 0, used = 0
    for(const part of parts){
      const {pos,indices,size,matrix} = part
      remap.fill(-1,0,pos.count)
      for(let j=0;j<size;j++){
        const old=indices?indices[j]:j
        if(remap[old]===-1){
          remap[old]=used
          v.fromBufferAttribute(pos,old).applyMatrix4(matrix).toArray(values,used*3)
          used++
        }
        faces[i++]=remap[old]
      }
    }
    parts.length=0
    g.setAttribute('position',new T.BufferAttribute(values.subarray(0,used*3),3))
    g.setIndex(new T.BufferAttribute(faces,1))
    this.storage = {triangles:count/3,vertices:used,allocated:values.byteLength+faces.byteLength,
      previousVertexCopies:count*3*4*2}
    this.bvh = new MeshBVH(g, { targetLeafSize: 9, maxDepth: 56 })
  }
  height(x, z, expected, tolerance = stepMargin) {
    const y = this.surface(x, z, expected, tolerance)
    // A shoe bridges millimetre plank seams. Require support on BOTH sides
    // within 25 mm, so a genuine hole, canal edge or stair drop stays blocked.
    if (y !== null) return y
    for (const [dx, dz] of [
      [0.025, 0],
      [0, 0.025],
    ]) {
      const a = this.surface(x + dx, z + dz, expected, tolerance)
      if (a === null) continue
      const b = this.surface(x - dx, z - dz, expected, tolerance)
      if (b !== null && Math.abs(a - b) < 0.07) return 0.5 * (a + b)
    }
    return null
  }
  surface(x, z, expected, tolerance) {
    ray.origin.set(x, expected + tolerance, z)
    const far = tolerance * 2 + 0.08
    const hit = this.bvh.raycastFirst(ray, T.DoubleSide, 0, far)
    if (!hit || hit.point.y <= this.water + 0.22) return null
    if (Math.abs(hit.face.normal.y) >= 0.66) return hit.point.y
    // A chamfer can overlap the road. Never extend the original step/drop budget.
    let floor = null
    for (const h of this.bvh.raycast(
      ray,
      T.DoubleSide,
      hit.distance,
      Math.min(far, hit.distance + 0.18),
    )) {
      if (h.point.y > this.water + 0.22 && Math.abs(h.face.normal.y) >= 0.66)
        floor = Math.max(floor ?? -Infinity, h.point.y)
    }
    return floor
  }
  capsule(x, y, z) {
    for (const p of this.poles) {
      if (y < p.y + 2.05 && y + 1.82 > p.y && (x - p.x) ** 2 + (z - p.z) ** 2 < (radius + 0.16) ** 2)
        return true
    }
    body.start.set(x, y + 0.55, z)
    body.end.set(x, y + 1.59, z)
    box.min.copy(body.start).addScalar(-radius)
    box.max.copy(body.end).addScalar(radius)
    return this.bvh.shapecast({
      intersectsBounds: (b) => box.intersectsBox(b),
      intersectsTriangle: (t) => t.closestPointToSegment(body) < radius,
    })
  }
  test(x, z, base, from, mode) {
    if (x < this.extent.min.x || x > this.extent.max.x || z < this.extent.min.z || z > this.extent.max.z)
      return null
    for (const b of this.bridges) {
      const t = b.projection(x, z)
      if (!b.onDeck(t)) continue
      const side = b.lateral(x, z)
      if (side > b.width_m / 2 + 1) continue
      if (side > b.width_m / 2 - 0.4) return null
      if (this.park.restricted(b, mode)) {
        if (!from) return null
        const prev = b.projection(from.x, from.z)
        // Do not allow even a single step to cross the midpoint onto the far half.
        if (prev <= 0.5 ? t > prev : t < prev) return null
      }
    }
    const y = this.height(x, z, base)
    if (y === null || this.capsule(x, y, z)) return null
    for (const sign of [-0.22, 0.22]) {
      if (this.height(x + sign, z, y, 0.34) === null || this.height(x, z + sign, y, 0.34) === null)
        return null
    }
    return y
  }
  landing(node) {
    const [x, y, z] = node.three
    for (let r = 0; r <= 4; r += 0.35)
      for (let i = 0; i < (r ? 16 : 1); i++) {
        const xx = x + r * Math.cos((i * Math.PI) / 8),
          zz = z + r * Math.sin((i * Math.PI) / 8)
        const h = this.test(xx, zz, y)
        if (h !== null) return new V(xx, h, zz)
      }
    return null
  }
  move(p, delta, slide, mode) {
    const steps = Math.ceil(delta.length() / 0.12)
    for (let i = 0; i < steps; i++) {
      const x = p.x + delta.x / steps,
        z = p.z + delta.z / steps
      let y = this.test(x, z, p.y, p, mode)
      if (y !== null) p.set(x, y, z)
      else if (slide && (y = this.test(x, p.z, p.y, p, mode)) !== null) p.set(x, y, p.z)
      else if (slide && (y = this.test(p.x, z, p.y, p, mode)) !== null) p.set(p.x, y, z)
      else return false
    }
    return true
  }
  // Check small offsets with exactly the same swept capsule as the live walk.
  trace(a, b, stride = 0.12, mode) {
    const delta = b.clone().sub(a).setY(0),
      p = a.clone()
    // Use the same stride and final fractional step as the live walker. Equal
    // subdivisions can repeatedly skip a narrow obstruction on the very first step.
    const length = delta.length()
    if (length === 0) return p
    delta.multiplyScalar(1 / length)
    for (let d = 0; d < length; d += stride) {
      const n = Math.min(length, d + stride)
      const x = a.x + delta.x * n,
        z = a.z + delta.z * n
      const y = this.test(x, z, p.y, p, mode)
      if (y === null) return null
      p.set(x, y, z)
    }
    return p
  }
  // A bounded local search around an obstructed edge, never a teleport through it.
  bypass(a, b, step = 0.105) {
    const search = this.searchBypass(a, b, step, false)
    let result
    do result = search.next()
    while (!result.done)
    return result.value
  }
  *searchBypass(a, b, step, partial = true, mode) {
    const forward = b.clone().sub(a).setY(0).normalize(),
      side = forward.clone().cross(up)
    const span = Math.min(54, Math.hypot(b.x - a.x, b.z - a.z)),
      stride = 0.65
    const target = a.clone().addScaledVector(forward, span)
    const rejoin = partial && span > 6 && a.clone().addScaledVector(forward, 4)
    const queue = [{ p: a, i: 0, j: 0, g: 0, f: 0, via: null }],
      seen = new Set(['0/0'])
    let probes = 0
    for (let k = 0; k < 1250 && queue.length; k++) {
      queue.sort((u, v) => v.f - u.f)
      const node = queue.pop()
      // Rejoin the original segment early once clear of a local obstruction.
      const goal = rejoin && node.i <= 7 ? rejoin : target
      if ((!partial && !node.via) || Math.hypot(node.p.x - goal.x, node.p.z - goal.z) < 2) {
        if (node.via) yield
        const end = this.trace(node.p, goal, step, mode)
        if (end) {
          const path = [end]
          for (let n = node; n.via; n = n.via) path.unshift(n.p)
          return path
        }
      }
      for (const [di, dj] of [
        [1, 0],
        [1, 1],
        [1, -1],
        [0, 1],
        [0, -1],
        [-1, 0],
        [-1, -1],
        [-1, 1],
      ]) {
        const i = node.i + di,
          j = node.j + dj,
          key = i + '/' + j
        if (i < -18 || Math.abs(j) > 24 || seen.has(key)) continue
        // A deterministic work budget per physics tick, independent of render FPS.
        if (++probes % 4 === 0) yield
        const p = this.trace(
          node.p,
          a
            .clone()
            .addScaledVector(forward, i * stride)
            .addScaledVector(side, j * stride),
          step,
          mode,
        )
        if (!p) continue
        seen.add(key)
        const g = node.g + Math.hypot(di, dj) * stride
        queue.push({ p, i, j, g, f: g + p.distanceTo(target) * 1.3, via: node })
      }
    }
    return null
  }
  audit() {
    const landings = {},
      badNodes = [],
      blocked = [],
      detours = [],
      unguarded = []
    let maxStep = 0
    for (const n of Object.values(this.park.nodes)) {
      landings[n.id] = this.landing(n)
      if (!landings[n.id]) badNodes.push(n.id)
    }
    for (const { from, to } of Object.values(this.park.adj).flat()) {
      let a = landings[from]?.clone(),
        b = landings[to]
      if (!a || !b) continue
      const pair = from + ' → ' + to
      const path = [b]
      let attempts = 0
      while (path.length) {
        const target = path[0],
          delta = target.clone().sub(a).setY(0)
        if (delta.length() < 1e-5) {
          path.shift()
          continue
        }
        const last = a.y
        if (!this.move(a, delta.clampLength(0, 0.105), false)) {
          const bypass = this.bypass(a, target)
          if (!bypass?.length || ++attempts > 4) {
            blocked.push(pair)
            break
          }
          detours.push(pair)
          path.unshift(...bypass)
        }
        maxStep = Math.max(maxStep, Math.abs(last - a.y))
      }
    }
    for (const b of this.bridges) {
      for (const side of [-1, 1]) {
        const c = landings[b.id + '_CROWN']?.clone()
        if (c && this.move(c, new V(-b.dir.z, 0, b.dir.x).multiplyScalar(side * b.width_m), false))
          unguarded.push(b.id)
      }
    }
    return { badNodes, blocked, detours, unguarded, maxStep }
  }
  profile(route) {
    const samples = []
    let meters = 0
    for (const e of route.edges) {
      const points=[e.fromXYZ ?? this.park.nodes[e.from].three,...(e.via||[]),this.park.nodes[e.to].three]
      const start=meters
      for(let k=1;k<points.length;k++){
      const a = new V(...points[k-1]), b = new V(...points[k])
      const length=e.via?Math.hypot(b.x-a.x,b.z-a.z):e.length_m
      const n = Math.max(1, Math.ceil(length / (e.bridge_id ? 0.65 : 3)))
      for (let j = 0; j <= n; j++) {
        const t = j / n,
          p = a.clone().lerp(b, t)
        const bridge = this.park.bridges[e.bridge_id]
        if (bridge) {
          const next = this.height(p.x, p.z, samples.at(-1)?.p.y ?? a.y, 0.43)
          if (next !== null) p.y = next
        }
        p.y = this.height(p.x, p.z, p.y, bridge ? 0.48 : 0.3) ?? p.y
        samples.push({
          p,
          meters: meters + length * t,
          shade: this.park.shade(e),
          slope: bridge?.max_slope_deg ?? e.slope_deg,
        })
      }
      meters += length
      }
      meters=start+e.length_m
    }
    return samples
  }
}
