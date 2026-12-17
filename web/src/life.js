import * as T from 'three'

const V = T.Vector3
function instances(scene, geometry, material, count) {
  const mesh = new T.InstancedMesh(geometry, material, count)
  mesh.layers.set(1)
  scene.add(mesh)
  return mesh
}

// A capsule-shaped circuit has a continuous tangent even at either turnaround.
function lane(p, distance) {
  const radius = 0.32,
    arc = Math.PI * radius,
    half = p.length + arc
  const phase = distance % (2 * half)
  const reverse = phase >= half
  const s = phase % half,
    a = Math.max(0, s - p.length) / radius
  const along = Math.min(s, p.length) + radius * Math.sin(a)
  return {
    along: reverse ? p.length - along : along,
    across: (reverse ? 1 : -1) * radius * Math.cos(a),
    yaw: Math.atan2(p.forward.x, p.forward.z) - a + (reverse ? Math.PI : 0),
  }
}

// Ground contact and yielding both use the pedestrian collision surface.
export function visitors(engine) {
  const pairs = [
    ['N_PLAZA_S', 'N_MAGNOLIA'],
    ['COW_CENTER', 'COW_EAST_HEAD'],
    ['FERRIS_PLAZA', 'AMUSE_SOUTH_HUB'],
    ['WORKSHOP_OPERA', 'WORKSHOP_ART'],
    ['PET_NORTH_DECK', 'PET_PLAZA_CENTER'],
    ['FARM_SOUTH_SHADE', 'SUNSHINE_LAWN_N'],
  ]
  const people = []
  for (const [index, [start, end]] of pairs.entries()) {
    const a = new V(...engine.park.nodes[start].three)
    const d = new V(...engine.park.nodes[end].three).sub(a).setY(0)
    const length = Math.min(20, d.length() * 0.64),
      forward = d.normalize()
    const lateral = new V(-forward.z, 0, forward.x)
    for (const side of [-1, 1]) {
      const origin = a
        .clone()
        .addScaledVector(forward, 4)
        .addScaledVector(lateral, side * 1.15)
      const height = engine.ground.test(origin.x, origin.z, origin.y)
      if (height === null) continue
      origin.y = height
      if (
        ![-0.32, 0, 0.32].every((offset) => {
          const edge = origin.clone().addScaledVector(lateral, offset)
          return engine.ground.trace(edge, edge.clone().addScaledVector(forward, length))
        })
      )
        continue
      people.push({
        origin,
        length,
        forward,
        lateral,
        travel: index * 2.32 + side * 4.26 + 12,
        offset: 0,
      })
    }
  }
  if (!people.length) return () => {}
  const n = people.length
  const models = instances(
    engine.scene,
    new T.SphereGeometry(1, 12, 9),
    new T.MeshStandardMaterial({ roughness: 0.82 }),
    15 * n,
  )
  models.castShadow = models.receiveShadow = true
  const shadows = instances(
    engine.scene,
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 st; void main(){st=uv;
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st; void main(){gl_FragColor=vec4(.025,.018,.012,.43*(1.-smoothstep(.04,.5,length(st-.5))));}`,
    }),
    n,
  )
  const umbrellas = instances(
    engine.scene,
    new T.LatheGeometry(
      [[0, 0.32], [0.19, 0.31], [0.39, 0.264], [0.56, 0.17], [0.69, 0.04], [0.71, 0]]
        .map(([radius, y]) => new T.Vector2(radius, y)),
      20,
    ),
    new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.84, flatShading: true }),
    n,
  )
  const handles = instances(
    engine.scene,
    new T.CylinderGeometry(0.012, 0.016, 1.34, 8),
    new T.MeshStandardMaterial({ color: 0xb5814e, roughness: 0.4 }),
    n,
  )
  const pieces = [models, shadows, umbrellas, handles]
  for (const mesh of pieces) mesh.frustumCulled = false
  const local = new T.Object3D(),
    world = new T.Object3D(),
    mat = new T.Matrix4(),
    tint = new T.Color()
  const skin = 0xe4ae85,
    hair = 0x37261f
  const palette = [0x9b5144, 0xc79f52, 0x719c94, 0xe6d9c1, 0x43667a, 0xb67665]
  const point = new V(),
    toEye = new V()
  let initialized = false
  return (_, dt) => {
    const wet = engine.uniforms.uWetness.value > 0.45
    umbrellas.visible = handles.visible = wet
    let k = 0
    function piece(x, y, z, w, h, d, color, angle = 0) {
      local.position.set(x, y, z)
      local.scale.set(w, h, d)
      local.rotation.x = angle
      local.updateMatrix()
      models.setMatrixAt(k, mat.multiplyMatrices(world.matrix, local.matrix))
      if (!initialized) models.setColorAt(k, tint.set(color))
      k++
    }
    for (const [i, p] of people.entries()) {
      const { along, across, yaw } = lane(p, p.travel)
      point.copy(p.origin).addScaledVector(p.forward, along).addScaledVector(p.lateral, across)
      toEye.copy(engine.camera.position).sub(point)
      const distance = Math.hypot(toEye.x, toEye.z)
      const proximity =
        engine.firstPerson && Math.abs(toEye.y) < 3 ? 1 - T.MathUtils.smoothstep(distance, 0.75, 2.4) : 0
      const away = toEye.dot(p.lateral) > 0 ? -1 : 1
      const offset = T.MathUtils.damp(p.offset, away * 0.74 * proximity, 4, dt)
      world.position.copy(point).addScaledVector(p.lateral, offset)
      if (
        Math.abs(offset) > 0.01 &&
        engine.ground.test(world.position.x, world.position.z, point.y) === null
      ) {
        world.position.copy(point)
        p.offset = 0
      } else p.offset = offset
      p.travel += dt * 1.1 * (1 - 0.8 * proximity)
      world.position.y = engine.ground.height(world.position.x, world.position.z, point.y) ?? point.y
      world.rotation.y = yaw
      world.scale.setScalar(0.94 + (i % 4) * 0.028)
      world.updateMatrix()
      const gait = p.travel * 4.85 + i,
        hip = 0.854 + 0.018 * Math.cos(2 * gait)
      const cloth = palette[i % palette.length],
        pants = [0x384e59, 0x62544a, 0x555f56][i % 3]
      piece(0, hip + 0.326, 0, 0.201, 0.388, 0.134, cloth)
      piece(0, hip + 0.651, 0, 0.064, 0.097, 0.061, skin)
      piece(0, hip + 0.771, 0.01, 0.111, 0.143, 0.119, skin)
      piece(0, hip + 0.829, -0.02, 0.116, 0.106, 0.122, hair)
      if (i % 2) piece(0, hip + 0.85, -0.128, 0.077, 0.076, 0.071, hair)
      else piece(0, hip + 0.91, 0, 0.236, 0.043, 0.24, 0xd1ac69)
      for (const side of [-1, 1]) {
        const a = 0.41 * side * Math.sin(gait),
          b = a + 0.47 * Math.max(0, side * Math.cos(gait))
        const knee = hip - 0.412 * Math.cos(a),
          z = -0.412 * Math.sin(a)
        piece(side * 0.09, hip - 0.206 * Math.cos(a), z / 2, 0.083, 0.249, 0.091, pants, a)
        piece(
          side * 0.09,
          knee - 0.19 * Math.cos(b),
          z - 0.19 * Math.sin(b),
          0.065,
          0.227,
          0.071,
          pants,
          b,
        )
        piece(
          side * 0.09,
          Math.max(0.045, knee - 0.38 * Math.cos(b)),
          z - 0.38 * Math.sin(b) + 0.046,
          0.068,
          0.054,
          0.126,
          0xe3daca,
        )
        const raised = wet && side === 1
        piece(
          side * 0.194,
          hip + 0.356,
          raised ? 0.035 : 0.158 * Math.sin(a),
          0.071,
          0.206,
          0.073,
          cloth,
          raised ? -0.2 : -a,
        )
        piece(
          side * 0.204,
          hip + (raised ? 0.199 : 0.09),
          raised ? 0.19 : 0.436 * Math.sin(a) + 0.02,
          0.053,
          0.177,
          0.059,
          skin,
          raised ? 1.4 : -a - 0.18,
        )
      }
      local.position.set(0, 0.022, 0)
      local.rotation.x = -Math.PI / 2
      local.scale.set(1.04, 0.73, 1)
      local.updateMatrix()
      shadows.setMatrixAt(i, mat.multiplyMatrices(world.matrix, local.matrix))
      if (!initialized) umbrellas.setColorAt(i, tint.set([0xa7604b, 0x86aca0, 0xe3c389][i % 3]))
      if (wet) {
        umbrellas.setMatrixAt(
          i,
          mat.multiplyMatrices(world.matrix, local.matrix.makeTranslation(0.204, hip + 1.13, 0.29)),
        )
        handles.setMatrixAt(
          i,
          mat.multiplyMatrices(world.matrix, local.matrix.makeTranslation(0.204, hip + 0.8, 0.29)),
        )
      }
    }
    for (const mesh of pieces) if (mesh.visible) mesh.instanceMatrix.needsUpdate = true
    initialized = true
  }
}

// Real sources are obtained from the exported assemblies; use room-local anchors
// when a workshop is represented by preview geometry.
export function steam(engine, frame) {
  const { room, center, dir, source } = frame
  const tofu = room.id === 'S01'
  const origin =
    source ??
    center
      .clone()
      .addScaledVector(dir, tofu ? -4.19 : -2.32)
      .addScaledVector(new V(dir.z, 0, -dir.x), tofu ? -0.83 : -1.94)
      .add(new V(0, tofu ? 1.1 : 2.8, 0))
  const g = new T.BufferGeometry()
  const seeds = new Float32Array(32 * 3)
  for (let i = 0; i < 32; i++) seeds.set([Math.sin(i * 2.4), Math.cos(i * 2.4), i / 32], i * 3)
  g.setAttribute('position', new T.BufferAttribute(seeds, 3))
  const mist = new T.Points(
    g,
    new T.ShaderMaterial({
      uniforms: { uClock: engine.uniforms.uClock, rise: { value: tofu ? 1.32 : 0.86 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float uClock, rise;varying float age;
      void main(){age=fract(position.z+uClock*.32);
        vec3 p=vec3(position.x*.12,age*rise,position.y*.12);
        p.xz+=age*vec2(.24*sin(age*5.+uClock*1.4),.17*cos(age*7.+uClock));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((160.+age*350.)/max(.1,-eye.z),2.,210.);}`,
      fragmentShader: `varying float age; void main(){
      float density=(1.-smoothstep(.0,.5,length(gl_PointCoord-.5)))*sin(age*3.14159);
      gl_FragColor=vec4(.97,.91,.79,.07*density);}`,
    }),
  )
  mist.layers.set(1)
  mist.position.copy(origin)
  mist.userData.noCollision = true
  frame.details.push(mist)
  engine.scene.add(mist)
}

// A single irradiance texture projects all light pools onto the surveyed paths,
// including stepped and sloped decks, without a per-fragment loop over lights.
export function gardenLights(engine) {
  const sites = []
  const nodes = Object.values(engine.park.nodes)
  const landings = nodes.map((n) => engine.ground.landing(n)).filter(Boolean)
  const corridors = engine.park.paths.map(({ from, to }) =>
    new T.Line3(
      new V(...engine.park.nodes[from].three).setY(0),
      new V(...engine.park.nodes[to].three).setY(0),
    ),
  )
  const projected = new V(), closest = new V()
  const paths = engine.park.paths.filter(
    (e) =>
      /^(GATE_NORTH|N_PLAZA|N_MAGNOLIA|FARM_|COW_|WORKSHOP_|SUNSHINE_|BR_0[1237]_)/.test(e.from) &&
      !/INDOOR/.test(e.to + e.from),
  )
  for (const edge of paths) {
    const a = new V(...engine.park.nodes[edge.from].three),
      b = new V(...engine.park.nodes[edge.to].three)
    const bridge = engine.park.bridges[edge.bridge_id]
    const d = b.clone().sub(a).setY(0).normalize()
    const side = new V(-d.z, 0, d.x)
    const count = Math.round(edge.length_m / (bridge ? 9 : 18))
    for (let j = 0; j < count; j++) {
      const base = a.clone().lerp(b, (j + 0.5) / count)
      const height = engine.ground.height(base.x, base.z, base.y, bridge ? 1.1 : 0.36)
      if (height === null) continue
      for (const sign of bridge ? [-1, 1] : [j % 2 ? 1 : -1]) {
        const p = base.clone().addScaledVector(side, sign * (bridge ? bridge.width_m / 2 - 0.23 : 2.18))
        projected.copy(p).setY(0)
        if (landings.some((q) => (p.x - q.x) ** 2 + (p.z - q.z) ** 2 < 1.35 ** 2) ||
            corridors.some((line) =>
              line.closestPointToPoint(projected, true, closest).distanceToSquared(projected) < 1.35 ** 2,
            )) continue
        p.y = bridge ? height : engine.ground.height(p.x, p.z, height, 0.41)
        if (p.y === null || sites.some((q) => q.distanceToSquared(p) < 12)) continue
        sites.push(p)
      }
    }
  }
  engine.ground.poles = sites
  const poles = instances(
    engine.scene,
    new T.CylinderGeometry(0.047, 0.082, 1.58, 8),
    new T.MeshStandardMaterial({ color: 0x54392b }),
    sites.length,
  )
  const heads = instances(
    engine.scene,
    new T.CylinderGeometry(0.153, 0.125, 0.35, 8),
    new T.MeshBasicMaterial({ color: 0xffc575 }),
    sites.length,
  )
  const caps = instances(engine.scene, new T.ConeGeometry(0.234, 0.15, 8), poles.material, sites.length)
  const m = new T.Matrix4()
  sites.forEach(({ x, y, z }, i) => {
    poles.setMatrixAt(i, m.makeTranslation(x, y + 0.79, z))
    heads.setMatrixAt(i, m.makeTranslation(x, y + 1.74, z))
    caps.setMatrixAt(i, m.makeTranslation(x, y + 1.98, z))
  })
  const width = 1024,
    data = new Uint8Array(width * width)
  for (const p of sites) {
    const x = (p.x + 256) * 2,
      z = (p.z + 352) * 2
    for (let j = Math.floor(z) - 11; j <= z + 11; j++)
      for (let i = Math.floor(x) - 11; i <= x + 11; i++) {
        if (i < 0 || j < 0 || i >= width || j >= width) continue
        const r2 = ((i + 0.5 - x) ** 2 + (j + 0.5 - z) ** 2) / 4
        const index = j * width + i
        data[index] = Math.min(255, data[index] + Math.round(255 * Math.exp(-r2 * 0.19)))
      }
  }
  const lightMap = new T.DataTexture(data, width, width, T.RedFormat)
  lightMap.magFilter = lightMap.minFilter = T.LinearFilter
  lightMap.needsUpdate = true
  engine.uniforms.uLampMap.value = lightMap
  return (strength) => {
    heads.material.color.set(0xffb451).multiplyScalar(0.49 + strength * 1.95)
    engine.uniforms.uLampPower.value = strength
  }
}

// GPU-driven musical fountain in Yonglian Lake behind the Golden Finger sculpture (1 draw call).
export function goldenFingerFountain(engine) {
  const origin = new V(-558.5, -0.25, -482.5)
  const dirNE = new V(0.342, 0, -0.940)
  const rightSE = new V(0.940, 0, 0.342)
  const count = 1400
  const seeds = new Float32Array(count * 3)
  const meta = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    if (i < 600) {
      // Twin grand sweeping parabolic water curtains flanking left & right of the Golden Finger (Image 4!)
      const side = i % 2 === 0 ? -1 : 1
      const stream = (i >> 1) % 3
      const phase = (Math.floor(i / 6) / 100 + stream * 0.017 + (i % 13) * 0.007) % 1
      seeds.set([side, phase, 1.0], i * 3)
      meta.set([((i * 29) % 100) / 100, 17.5 + stream * 2.8, 7.8 + stream * 0.9], i * 3)
    } else {
      // 15 choreographed vertical musical fountain plumes across the lake basin
      const jet = (i - 600) % 15
      const phase = (Math.floor((i - 600) / 15) / 53 + jet * 0.067) % 1
      const lat = (jet - 7) * 2.65
      seeds.set([lat, phase, 0.0], i * 3)
      const peak = 5.2 + 5.6 * Math.cos((jet - 7) * 0.34)
      meta.set([jet * 0.55, peak, ((i * 37) % 100) / 100], i * 3)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(seeds, 3))
  g.setAttribute('aMeta', new T.BufferAttribute(meta, 3))
  const mat = new T.ShaderMaterial({
    uniforms: {
      uClock: engine.uniforms.uClock,
      uDay: engine.uniforms.uDay,
      uDir: { value: dirNE },
      uRight: { value: rightSE },
    },
    transparent: true,
    depthWrite: false,
    blending: T.NormalBlending,
    vertexShader: `
      attribute vec3 aMeta;
      uniform float uClock;
      uniform vec3 uDir, uRight;
      varying float vAge, vKind;
      void main() {
        vKind = position.z;
        float speed = vKind > 0.5 ? 0.56 : 0.78;
        float t = fract(position.y + uClock * speed);
        vAge = t;
        vec3 p;
        if (vKind > 0.5) {
          float s = position.x;
          float span = aMeta.y;
          float h = aMeta.z * (0.90 + 0.12 * sin(uClock * 1.5));
          float jitter = (aMeta.x - 0.5) * 0.9 * t;
          p = uRight * (s * (2.6 + t * span)) - uDir * (1.8 + t * 5.2 + jitter) + vec3(0.0, 4.0 * t * (1.0 - t) * h, 0.0);
        } else {
          float pulse = 0.74 + 0.26 * sin(uClock * 2.0 + aMeta.x);
          float h = aMeta.y * pulse;
          float ang = aMeta.z * 6.2831;
          float spread = 0.16 + 1.15 * t * t;
          p = uRight * (position.x + cos(ang) * spread) - uDir * (5.8 + sin(ang) * spread) + vec3(0.0, 4.0 * t * (1.0 - t) * h, 0.0);
        }
        vec4 eye = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * eye;
        float sz = (vKind > 0.5 ? 195.0 : 240.0) * (0.55 + 0.75 * sin(t * 3.14159));
        gl_PointSize = clamp(sz / max(1.0, -eye.z), 1.6, 36.0);
      }`,
    fragmentShader: `
      uniform float uDay;
      varying float vAge, vKind;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float core = 1.0 - smoothstep(0.05, 0.5, d);
        float alpha = core * core * sin(vAge * 3.14159) * (0.58 + 0.22 * uDay);
        vec3 dayCol = vec3(0.95, 0.98, 1.0);
        vec3 nightCol = mix(vec3(1.0, 0.82, 0.34), vec3(0.40, 0.90, 1.0), vKind);
        gl_FragColor = vec4(mix(nightCol, dayCol, smoothstep(0.12, 0.72, uDay)), alpha);
      }`,
  })
  const pts = new T.Points(g, mat)
  pts.position.copy(origin)
  pts.layers.set(1)
  pts.frustumCulled = false
  pts.userData.noCollision = true
  engine.scene.add(pts)
  return pts
}
