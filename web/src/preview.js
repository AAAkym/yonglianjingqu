// Contract-derived stand-ins are scoped per missing chunk and never exported back into the park.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { distance } from './spatial.mjs'
const V = (...a) => new T.Vector3(...a),
  pi = Math.PI
export function preview(park, missing, texture) {
  const root = new T.Group(),
    { nodes, paths, rooms, data } = park
  const ground = data.coordinate_system.base_ground_y_m
  let seed = 379
  const rand = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
  const mats = new Map()
  function mat(id) {
    if (!mats.has(id)) {
      const options =
        typeof id === 'number'
          ? { color: id }
          : id === 'lantern'
            ? { color: 0xff9b47, emissive: 0xff4711, emissiveIntensity: 2 }
            : {
                map: texture(id + '_albedo', true),
                normalMap: texture(id + '_normal'),
                roughnessMap: texture(id + '_orm'),
                normalScale: new T.Vector2(0.53, 0.53),
              }
      mats.set(id, new T.MeshStandardMaterial({ ...options, name: String(id), side: T.DoubleSide }))
    }
    return mats.get(id)
  }
  const batches = new Map()
  function add(g, m, x, y, z, ry = 0, rz = 0, rx = 0, target) {
    const o = new T.Mesh(g, mat(m))
    o.rotation.set(rx, ry, rz, 'YXZ')
    o.position.set(x, y, z)
    o.updateMatrix()
    if (target) {
      target.add(o)
      return o
    }
    if (!batches.has(m)) batches.set(m, [])
    batches.get(m).push(g.applyMatrix4(o.matrix))
  }
  function box(m, x, y, z, w, h, d, ry = 0, rz = 0, target) {
    const g = new T.BoxGeometry(w, h, d),
      uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, (uv.getX(i) * (i < 8 ? d : w)) / 3, (uv.getY(i) * (i >= 8 && i < 16 ? d : h)) / 3)
    return add(g, m, x, y, z, ry, rz, 0, target)
  }
  function rod(m, a, b, r) {
    const dir = b.clone().sub(a),
      mid = a.clone().lerp(b, 0.5)
    const g = new T.CylinderGeometry(r, r, dir.length(), 8)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize()))
    add(g, m, ...mid.toArray())
  }
  function group(name, x, y, z, owner = root) {
    const o = new T.Group()
    o.name = name
    o.position.set(x, y, z)
    owner.add(o)
    return o
  }
  const point = (id) => V(...nodes[id].three)
  const wood = 'aged_timber',
    tile = 'xiaogingwa_tiles',
    stone = 'bluestone_paving',
    white = 'white_plaster'
  const can = document.createElement('canvas')
  can.width = can.height = 1024
  const c = can.getContext('2d', { willReadFrequently: true })
  c.translate(512, 512)
  c.lineCap = 'round'
  for (const e of paths)
    if (!e.bridge_id) {
      const a = point(e.from),
        b = point(e.to)
      c.beginPath()
      c.moveTo(a.x, a.z)
      c.lineTo(b.x, b.z)
      c.lineWidth = 20 + rand() * 26
      c.stroke()
      if (missing[0] && e.length_m > 1) {
        const h = e.from.includes('INDOOR') || e.to.includes('INDOOR') ? ground + 0.03 : ground + 0.041
        box(
          stone,
          (a.x + b.x) / 2,
          h - 0.06,
          (a.z + b.z) / 2,
          a.distanceTo(b) + 0.4,
          0.12,
          4.8 + rand() * 0.8,
          Math.atan2(a.z - b.z, b.x - a.x),
        )
      }
    }
  for (const p of [...data.pois, ...Object.values(nodes)]) {
    if (p.id.includes('CROWN')) continue
    const [x, , z] = p.three_pos || p.three
    c.beginPath()
    c.arc(x, z, p.id.startsWith('BR_') ? 5 : 17 + rand() * 17, 0, 2 * pi)
    c.fill()
  }
  for (const bridge of data.bridges) {
    const a = V(...bridge.p1_three),
      b = V(...bridge.p2_three),
      dir = b.clone().sub(a).normalize(),
      width = bridge.width_m
    c.globalCompositeOperation = 'destination-out'
    c.beginPath()
    c.moveTo(a.x + dir.x * 5, a.z + dir.z * 5)
    c.lineTo(b.x - dir.x * 5, b.z - dir.z * 5)
    c.lineWidth = 6
    c.stroke()
    if (!missing[0]) continue
    const count = Math.ceil(a.distanceTo(b) / 0.83),
      ang = Math.atan2(-dir.z, dir.x),
      arch = bridge.has_steps
    const deck = (t) =>
      a
        .clone()
        .lerp(b, t)
        .setY(ground + 0.05 + 4 * t * (1 - t) * (bridge.rise_m - 0.05))
    for (let j = 0; j < count; j++) {
      const p = deck(j / count),
        q = deck((j + 1) / count),
        v = q.clone().sub(p),
        mid = p.clone().lerp(q, 0.5)
      box(
        arch ? 'plaza_granite' : wood,
        mid.x,
        mid.y - 0.19,
        mid.z,
        v.length() + 0.034,
        0.38,
        width,
        ang,
        Math.atan2(v.y, Math.hypot(v.x, v.z)),
      )
      for (const side of [-1, 1]) {
        if (bridge.id === 'BR_07_WORKSHOP_INNER' && j >= count - 6) continue
        const off = V(-dir.z, 0, dir.x).multiplyScalar((width / 2 - 0.13) * side)
        const rail = arch ? white : wood
        if (j % 2 === 0) box(rail, p.x + off.x, p.y + 0.52, p.z + off.z, 0.19, 1.22, 0.19, ang)
        for (const h of [0.38, 1])
          rod(
            rail,
            p
              .clone()
              .add(off)
              .add(V(0, h, 0)),
            q
              .clone()
              .add(off)
              .add(V(0, h, 0)),
            0.072,
          )
        if (!arch && j % 8 === 0) box('cyan_brick', p.x + off.x, -0.55, p.z + off.z, 0.52, 3, 0.55)
        if (bridge.lifebuoys && j % 15 === 6)
          add(
            new T.TorusGeometry(0.34, 0.083, 8, 20),
            0xe5571e,
            p.x + off.x,
            p.y + 0.7,
            p.z + off.z,
            ang,
          )
      }
    }
  }
  const pixels = c.getImageData(0, 0, 1024, 1024).data
  function land(x, z) {
    return pixels[4 * ((Math.round(z) + 512) * 1024 + Math.round(x) + 512) + 3] > 128
  }
  if (missing[0]) {
    const g = new T.PlaneGeometry(850, 850, 425, 425).rotateX(-pi / 2)
    const a = g.attributes.position,
      uv = g.attributes.uv
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i),
        z = a.getZ(i)
      a.setY(i, land(x, z) ? ground : -2.2)
      uv.setXY(i, x / 8, z / 8)
    }
    g.computeVertexNormals()
    add(g, 'jiangnan_lawn', 0, 0, 0)
    box('riparian_stone', 0, -3, 0, 1500, 1, 1500)
  }
  if (missing[1])
    for (const r of Object.values(rooms)) {
      const id = r.id === 'S01' ? 'TOFU' : 'WINE',
        door = point('WORKSHOP_' + id + '_DOOR')
      const [x, h, z] = r.three_pos,
        [w, d] = r.size_m,
        yaw = Math.atan2(door.x - x, door.z - z)
      const hall = group(r.id, x, h, z)
      hall.rotation.y = yaw
      const block = (m, x, y, z, w, h, d, rx = 0) => {
        const o = box(m, x, y, z, w, h, d, 0, 0, hall)
        o.rotation.x = rx
        return o
      }
      block('indoor_kiln_brick', 0, -0.08, 0, w, 0.16, d)
      block(white, 0, 2, -d / 2, w, 4, 0.25)
      block(wood, 0, 4, 0, w, 0.25, d)
      block(wood, 0, 3.5, d / 2, w, 1, 0.35)
      for (const s of [-1, 1]) {
        block(white, (s * w) / 2, 2, 0, 0.32, 4, d)
        block(white, (s * (w + r.door_width_m)) / 4, 1.5, d / 2, (w - r.door_width_m) / 2, 3, 0.32)
        block(tile, 0, 5.21, (s * d) / 4, w + 1.8, 0.32, d * 0.73, s * 0.4)
        for (let j = -3; j < 4; j++)
          if (j || s < 0) block(wood, j * 2, 2.2, s * (d / 2 + 0.25), 0.22, 4.65, 0.24)
        for (let j = -2; j <= 2; j++) block(wood, s * (w / 2 - 0.3), 2, j * 2, 0.32, 4, 0.32)
        for (let j = 0; j < 4; j++) {
          const X = s * (2.3 + j * 1.32)
          block('wood_lattice', X, 1.8, d / 2 + 0.21, 1.22, 1.55, 0.12)
          add(
            new T.SphereGeometry(0.36, 14, 10),
            'lantern',
            X,
            3.08,
            d / 2 + 0.87,
            0,
            0,
            0,
            hall,
          ).scale.y = 1.38
          add(new T.SphereGeometry(0.28, 14, 10), 'lantern', X, 3.24, -1, 0, 0, 0, hall)
        }
        block(wood, s * 3, 0.86, -1, 2.4, 0.16, 3.3)
        for (const j of [-1, 1]) block(wood, s * 3, 0.4, -1 + j * 1.3, 1.96, 0.83, 0.22)
        for (let j = 0; j < 6; j++) {
          const jar = add(
            new T.SphereGeometry(0.55, 18, 14),
            id === 'TOFU' ? 0xe2ddbb : 0x6d3420,
            s * (2 + j * 0.88),
            0.74,
            -4.25,
            0,
            0,
            0,
            hall,
          )
          jar.scale.set(0.8, 1.3, 0.8)
          block(0xa72a17, s * (2 + j * 0.88), 1.38, -4.25, 0.52, 0.09, 0.52)
          add(
            new T.CylinderGeometry(0.21, 0.095, 0.12, 18),
            0xecebd8,
            s * (2.3 + (j % 3) * 0.69),
            1,
            -0.5 - Math.floor(j / 3) * 1.05,
            0,
            0,
            0,
            hall,
          )
        }
      }
      for (let j = -3; j <= 3; j++) block(wood, j * 2, 3.83, 0, 0.22, 0.27, d + 1.52)
      block(wood, 0, 3.58, d / 2 + 0.34, 4, 0.87, 0.14)
      const sign = document.createElement('canvas')
      sign.width = 1024
      sign.height = 192
      const ctx = sign.getContext('2d')
      ctx.font = 'bold 136px serif'
      ctx.fillStyle = '#ffe29c'
      ctx.textAlign = 'center'
      ctx.fillText(r.name, 512, 144)
      const plaque = new T.Mesh(
        new T.PlaneGeometry(3.9, 0.8),
        new T.MeshBasicMaterial({ map: new T.CanvasTexture(sign), transparent: true }),
      )
      plaque.position.set(0, 3.57, d / 2 + 0.42)
      hall.add(plaque)
      if (id === 'TOFU')
        for (let i = 0; i < 3; i++)
          add(
            new T.CylinderGeometry(0.75, 0.77, 0.28, 32),
            'plaza_granite',
            -1.9,
            0.17 + i * 0.3,
            1.65,
            0,
            0,
            0,
            hall,
          )
    }
  if (missing[2]) {
    const [x, , z] = park.pois.A04.three_pos,
      R = 25,
      H = 30
    const wheel = group('FerrisWheel_Wheel_Rotor', x, H, z)
    wheel.userData.axis = 'z'
    for (const side of [-1, 1]) {
      for (const sign of [-1, 1])
        rod(0xebebdc, V(x + 10 * sign, 0.5, z + 6 * side), V(x, H, z + side * 2), 0.68)
      for (const r of [R, R - 1.8, 5])
        add(new T.TorusGeometry(r, 0.18, 6, 96), 0xd6e8ec, 0, 0, side, 0, 0, 0, wheel)
    }
    for (let i = 0; i < 28; i++) {
      const a = (2 * pi * i) / 28,
        cx = R * Math.cos(a),
        cy = R * Math.sin(a)
      box(0xeae5d2, cx / 2, cy / 2, 0, R, 0.105, 0.18, 0, a, wheel)
      const cab = group('FerrisWheel_Gondola_' + i, cx, cy, 0, wheel)
      box([0x61b4b8, 0xff8b66, 0xeabe69, 0xe0aab7][i % 4], 0, -1, 0, 2.55, 1.84, 2.9, 0, 0, cab)
      box(0x324749, 0, -0.64, 0, 2.59, 0.83, 2.93, 0, 0, cab)
      box('lantern', 0, -0.04, 0, 2.8, 0.14, 3, 0, 0, cab)
    }
    const [a, , b] = park.pois.F03.three_pos
    add(new T.CylinderGeometry(2.2, 4.2, 13, 16), white, a - 6, 6.9, b + 5)
    add(new T.ConeGeometry(3.25, 4, 16), tile, a - 6, 15, b + 5)
    const blades = group('CowIsland_Windmill_Blades', a - 6, 10, b + 8.6)
    blades.userData.axis = 'z'
    for (let j = 0; j < 8; j++)
      box(
        [0xdc5641, 0xe69331, 0xffce37, 0x73a93e, 0x45a58d, 0x3b87b1, 0x8f63b8, 0xb42167][j],
        4 * Math.cos((j * pi) / 4),
        4 * Math.sin((j * pi) / 4),
        0,
        7,
        1.05,
        0.21,
        0,
        (j * pi) / 4,
        blades,
      )
    for (const p of data.pois.filter(
      (p) =>
        (p.id[0] === 'A' && p.id !== 'A04') || ['W04', 'W08', 'S05', 'S08', 'S09', 'F01'].includes(p.id),
    )) {
      const [x, , z] = p.three_pos
      if (park.nearest(p.three_pos) && distance(park.nearest(p.three_pos).three, p.three_pos) < 8)
        continue
      add(new T.CylinderGeometry(5, 5, 5, 10), p.id[0] === 'A' ? 0xe4b97e : white, x, 3, z)
      add(new T.ConeGeometry(6.49, 4, 10), p.id[0] === 'A' ? 0xb55338 : tile, x, 7.4, z)
    }
  }
  if (missing[3]) {
    const trees = []
    for (let j = 0; j < 7000; j++) {
      const x = rand() * 590 - 285,
        z = rand() * 745 - 380
      if (
        !land(x, z) ||
        !land(x + 1, z + 1) ||
        Object.values(rooms).some((r) => distance(r.three_pos, [x, 0, z]) < 12)
      )
        continue
      if (
        paths.some((e) => {
          const a = point(e.from),
            b = point(e.to),
            ab = b.clone().sub(a),
            p = V(x, 0.5, z)
          return (
            p.distanceTo(
              a.addScaledVector(
                ab,
                T.MathUtils.clamp(p.clone().sub(a).dot(ab) / (ab.lengthSq() || 1), 0, 1),
              ),
            ) < 4.8
          )
        })
      )
        continue
      trees.push([x, rand() * 4 + 3, z])
    }
    const trunk = new T.InstancedMesh(
      new T.CylinderGeometry(0.12, 0.25, 1, 6),
      mat(0x594231),
      trees.length,
    )
    const crown = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), mat(0xffffff), trees.length * 4)
    crown.name = '11_Foliage_Crown'
    trunk.name = 'Tree_Trunk'
    trees.forEach(([x, h, z], i) => {
      trunk.setMatrixAt(i, new T.Matrix4().makeScale(1, h, 1).setPosition(x, h * 0.5, z))
      for (let j = 0; j < 4; j++) {
        crown.setMatrixAt(
          i * 4 + j,
          new T.Matrix4()
            .makeScale(h * 0.34, h * 0.48, h * 0.34)
            .setPosition(x + rand() * 3 - 1.5, h + rand() * 3 - 1.5, z + rand() * 3 - 1.5),
        )
        crown.setColorAt(
          i * 4 + j,
          new T.Color().setHSL(0.2 + rand() * 0.093, 0.3 + rand() * 0.3, 0.21 + rand() * 0.18),
        )
      }
    })
    root.add(trunk, crown)
  }
  for (const [m, parts] of batches) {
    const mesh = new T.Mesh(mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g))), mat(m))
    mesh.name = 'Preview_' + m
    root.add(mesh)
  }
  return root
}
