import { Box3, InstancedMesh, Mesh, Matrix4, BufferAttribute, BufferGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js'

// The exported canopy prototypes split identical PBR leaves by tint. Bake the
// tints once per prototype, then instance the combined geometry across a tile.
export function combineLeaves(root) {
  const cache = new Map(),
    identity = new Matrix4(),
    groups = []
  let saved = 0
  root.traverseVisible((o) => {
    if (
      /Camphor_Tree|Dawn_Redwood|Weeping_Willow|Osmanthus_Shrub|Plum_Blossom|Flower_Planter|Wildflower|Clover/i.test(
        o.name,
      ) &&
      o.children.length
    )
      groups.push(o)
  })
  for (const parent of groups) {
    const leaves = parent.children.filter(
      (o) =>
        o.isMesh &&
        !o.children.length &&
        o.matrix.equals(identity) &&
        !o.geometry.attributes.color &&
        !o.material.map &&
        !o.material.transparent &&
        /^YL4_(emerald|moss|fern|olive|bronze|rust|amber|sprout|rose|lilac|coral|white|petal|blossom)$/.test(
          o.material.name,
        ),
    )
    if (leaves.length < 2) continue
    const first = leaves[0].material
    if (
      !leaves.every(
        (o) =>
          o.material.normalMap === first.normalMap &&
          o.material.roughness === first.roughness &&
          o.material.metalness === first.metalness &&
          o.material.side === first.side,
      )
    )
      continue
    const key = leaves.map((o) => o.geometry.uuid + o.material.uuid).join('/')
    if (!cache.has(key)) {
      const geometry = mergeGeometries(
        leaves.map((o) => {
          const g = o.geometry.clone(),
            count = g.attributes.position.count,
            rgb = new Float32Array(count * 3)
          for (let i = 0; i < count; i++) o.material.color.toArray(rgb, 3 * i)
          return g.setAttribute('color', new BufferAttribute(rgb, 3))
        }),
      )
      if (!geometry) continue
      const material = first.clone()
      material.color.set(0xffffff)
      material.vertexColors = true
      cache.set(key, { geometry, material })
    }
    Object.assign(leaves[0], cache.get(key))
    parent.remove(...leaves.slice(1))
    saved += leaves.length - 1
  }
  return saved
}

// Keep the rotor hierarchy and each cabin's counter-rotation. Only repeated
// opaque primitives are instanced, in the local coordinate system of the wheel.
export function batchCabins(motion) {
  const groups = new Map(),
    batches = [],
    cabins = new Set()
  for (const { o, name } of motion) {
    if (!/FerrisWheel_Gondola_/i.test(name) || !o.parent) continue
    for (const part of o.children) {
      if (
        !part.isMesh ||
        part.children.length ||
        part.isInstancedMesh ||
        part.isSkinnedMesh ||
        part.morphTargetInfluences ||
        Array.isArray(part.material) ||
        part.material.transparent ||
        !part.visible ||
        !o.visible ||
        part.matrixWorld.determinant() <= 0
      )
        continue
      const key = [
        o.parent.uuid,
        part.geometry.uuid,
        part.material.uuid,
        part.layers.mask,
        part.castShadow,
      ].join('/')
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(part)
    }
  }
  for (const parts of groups.values()) {
    if (parts.length < 2) continue
    const source = parts[0]
    const batch = new InstancedMesh(source.geometry, source.material, parts.length)
    batch.name = 'Cabins_' + source.name
    batch.layers.mask = source.layers.mask
    batch.castShadow = source.castShadow
    batch.receiveShadow = source.receiveShadow
    source.parent.parent.add(batch)
    for (const part of parts) {
      cabins.add(part.parent)
      part.visible = false
    }
    batches.push({ batch, parts })
  }
  const transform = new Matrix4()
  return () => {
    for (const cabin of cabins) cabin.updateMatrix()
    for (const { batch, parts } of batches) {
      parts.forEach((part, i) =>
        batch.setMatrixAt(i, transform.multiplyMatrices(part.parent.matrix, part.matrix)),
      )
      batch.instanceMatrix.needsUpdate = true
      batch.computeBoundingSphere()
    }
  }
}

// Keep original nodes through collision extraction. Batching is render-only.
// Reserve moving assemblies, transparent sorting, mirrored winding and morphs.
export function batchStatic(root, motion, compact = false) {
  root.updateMatrixWorld(true)
  const inverse = root.matrixWorld.clone().invert()
  const local = (o) => new Matrix4().multiplyMatrices(inverse, o.matrixWorld)
  const animated = new Set(motion.map((m) => m.o))
  const tiles = new Map(),
    bounds = new Box3()
  root.traverseVisible((mesh) => {
    if (
      !mesh.isMesh ||
      mesh.isInstancedMesh ||
      mesh.isSkinnedMesh ||
      mesh.children.length ||
      Array.isArray(mesh.material) ||
      mesh.material.transparent ||
      mesh.morphTargetInfluences ||
      mesh.matrixWorld.determinant() <= 0
    )
      return
    for (let p = mesh; p; p = p.parent) if (animated.has(p)) return
    const g = mesh.geometry
    if (!g.boundingBox) g.computeBoundingBox()
    bounds.copy(g.boundingBox).applyMatrix4(mesh.matrixWorld)
    if (bounds.max.x - bounds.min.x > 160 || bounds.max.z - bounds.min.z > 160) return
    const attributes = Object.entries(g.attributes)
      .map(([name, a]) => [name, a.itemSize, a.array.constructor.name, a.normalized].join(':'))
      .sort()
    const isFoliage =
      /Crown_Foliage|Camphor_Tree|Dawn_Redwood|Weeping_Willow|Plum_Blossom|Osmanthus_Shrub|Wildflower|Clover/i.test(
        mesh.name,
      )
    const sector = isFoliage ? 160 : 320
    const key = [
      Math.floor(bounds.min.x / sector),
      Math.floor(bounds.min.z / sector),
      mesh.material.uuid,
      mesh.layers.mask,
      mesh.userData.pickId,
      mesh.userData.roomId,
      mesh.userData.detailRange,
      mesh.castShadow,
      !!g.index,
      ...attributes,
    ].join('/')
    if (!tiles.has(key)) tiles.set(key, [])
    tiles.get(key).push(mesh)
  })
  let saved = 0
  function replace(group, batch) {
    batch.name = 'Static_' + group[0].name
    batch.layers.mask = group[0].layers.mask
    batch.userData.roomId = group[0].userData.roomId
    batch.userData.pickId = group[0].userData.pickId
    batch.userData.detailRange = group[0].userData.detailRange
    batch.receiveShadow = true
    batch.castShadow = group[0].castShadow
    for (const o of group) o.removeFromParent()
    root.add(batch)
    saved += group.length - 1
  }
  for (const tile of tiles.values()) {
    if (tile.length < 2) continue
    const groups = new Map(),
      loose = []
    for (const mesh of tile) {
      if (!groups.has(mesh.geometry)) groups.set(mesh.geometry, [])
      groups.get(mesh.geometry).push(mesh)
    }
    for (const [geometry, group] of groups) {
      if (group.length < 2) {
        loose.push(...group)
        continue
      }
      const instances = new InstancedMesh(geometry, group[0].material, group.length)
      group.forEach((o, i) => instances.setMatrixAt(i, local(o)))
      replace(group, instances)
    }
    if (loose.length < 2) continue
    let group = [],
      count = 0
    function flush() {
      if (group.length >= 2) {
        const merged = mergeGeometries(group.map((o) => o.geometry.clone().applyMatrix4(local(o))))
        if (merged) replace(group, new Mesh(merged, group[0].material))
      }
      group = []
      count = 0
    }
    for (const mesh of loose) {
      const vertices = mesh.geometry.attributes.position.count
      if (vertices > (compact ? 18000 : 180000)) continue
      if (count + vertices > (compact ? 62500 : 220000)) flush()
      group.push(mesh)
      count += vertices
    }
    flush()
  }
  root.updateMatrixWorld(true)
  return saved
}

// Keep the original vertex streams (including both UV sets) and collision BVH.
// Distant vegetation and decorative joinery need only a second index buffer.
export async function distanceDetail(root) {
  const cache = new Map(),
    levels = []
  if (!MeshoptSimplifier.supported) return () => {}
  await MeshoptSimplifier.ready
  root.traverseVisible((o) => {
    if (!o.isMesh || o.userData.roomId || o.isSkinnedMesh || o.morphTargetInfluences) return
    const foliage =
      /Crown_Foliage|Camphor_Tree|Redwood|Weeping_Willow|Plum_Blossom|Osmanthus_Shrub|Wildflower|Clover|Rice_Patch/i.test(
        o.name,
      )
    if (
      !foliage &&
      !/Granite_sills|joinery|rafters|drip_tiles|Pan_and_roll|Carved_bays|balustrade|Red_Lantern|Chi_Spout/i.test(
        o.name,
      )
    )
      return
    const full = o.geometry,
      pos = full.attributes.position
    if (
      !full.index ||
      full.index.count < 600 ||
      pos.isInterleavedBufferAttribute ||
      !(pos.array instanceof Float32Array)
    )
      return
    if (!cache.has(full)) {
      const [indices] = MeshoptSimplifier.simplify(
        full.index.array,
        pos.array,
        3,
        Math.floor((full.index.count * (foliage ? 0.26 : 0.28)) / 3) * 3,
        foliage ? 0.45 : 0.22,
        ['ErrorAbsolute', 'Permissive', 'Prune'],
      )
      if (indices.length < 3 || indices.length >= full.index.count * 0.88) {
        cache.set(full, null)
      } else {
        const light = new BufferGeometry()
        light.attributes = { ...full.attributes }
        light.setIndex(new BufferAttribute(indices, 1))
        light.boundingBox = full.boundingBox
        if (!full.boundingSphere) full.computeBoundingSphere()
        light.boundingSphere = full.boundingSphere
        cache.set(full, light)
      }
    }
    const low = cache.get(full)
    if (low) levels.push({ o, full, low, box: new Box3().setFromObject(o), range: foliage ? 95 : 105 })
  })
  return (position) => {
    for (const { o, full, low, box, range } of levels) {
      const threshold = range + (o.geometry === full ? 6 : -6)
      o.geometry = box.distanceToPoint(position) > threshold ? low : full
    }
  }
}
