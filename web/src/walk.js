import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
const V = T.Vector3,
  clamp = T.MathUtils.clamp
const STEP = 1 / 60
const motion = /^(Key[WASD]|Arrow(Up|Left|Down|Right))$/
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const euler = (yaw, pitch) => new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
function aiming(from, to) {
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(from, to, new V(0, 1, 0)))
}
export class Walk {
  constructor(engine, layers, notify) {
    const { camera, park, ground, renderer } = engine
    Object.assign(this, {
      camera,
      park,
      ground,
      layers,
      notify,
      mode: 'god',
      ops: false,
      yaw: Math.PI - 0.38,
      pitch: -0.08,
      fpHeight: park.data.coordinate_system.visitor_eye_height_m,
      keys: new Set(),
      velocity: new V(),
      mission: null,
      autowalk: false,
      flight: null,
      demo: 0,
      still: false,
      accumulator: 0,
    })
    const start = ground.landing(park.nodes.GATE_NORTH)
    if (!start) throw Error('北门未找到安全落点，请复核模型')
    this.pos = start
    this.eyeY = start.y
    this.dy = 0
    const canvas = renderer.domElement
    this.controls = new OrbitControls(camera, canvas)
    Object.assign(this.controls, {
      enableDamping: true,
      dampingFactor: 0.1,
      zoomToCursor: true,
      minDistance: 3,
      maxDistance: 1680,
      maxPolarAngle: Math.PI * 0.486,
    })
    this.home(0)
    addEventListener('keydown', (e) => {
      if (e.target.closest?.('input,textarea,select,[contenteditable=true]')) return
      if (motion.test(e.code)) {
        e.preventDefault()
        if (!e.repeat) this.takeover(true)
      }
      this.keys.add(e.code)
    })
    addEventListener('keyup', (e) => this.keys.delete(e.code))
    addEventListener('blur', () => {
      this.keys.clear()
      this.drag = false
    })
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        this.takeover(false)
        if (this.mode === 'fp') {
          this.drag = true
          canvas.setPointerCapture(e.pointerId)
        }
      },
      true,
    )
    canvas.addEventListener('pointermove', (e) => {
      if (this.mode !== 'fp' || (!this.drag && !document.pointerLockElement)) return
      this.yaw -= e.movementX * 0.0034
      this.pitch = clamp(this.pitch - e.movementY * 0.0034, -1.39, 1.39)
    })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
      canvas.addEventListener(type, () => (this.drag = false))
    canvas.addEventListener('wheel', () => this.takeover(false), { capture: true, passive: true })
    canvas.addEventListener('dblclick', () => {
      if (this.mode === 'fp') canvas.requestPointerLock?.()?.catch(() => {})
    })
    for (const button of document.querySelectorAll('[data-key]')) {
      button.onpointerdown = (e) => {
        this.takeover(true)
        button.setPointerCapture(e.pointerId)
        this.keys.add(button.dataset.key)
      }
      button.onlostpointercapture = () => this.keys.delete(button.dataset.key)
    }
  }
  get start() {
    return this.park.nearest(this.pos.toArray()).id
  }
  route(stops, mode) {
    return this.park.route(this.start, stops, mode, this.pos)
  }
  eye() {
    return new V(this.pos.x, this.eyeY + this.fpHeight, this.pos.z)
  }
  home(duration = 1.45) {
    this.fly(new V(-45, 67, -51), new V(-127, 4, -175), 48, duration)
  }
  operations(seconds = 1.65, done) {
    const points = [
      'BR_01_WHITE_ARCH_CROWN',
      'BR_02_TIMBER_SLUICE_CROWN',
      'FERRIS_PLAZA',
      'WORKSHOP_WINE_INDOOR',
      'WORKSHOP_CERAMIC',
      'WORKSHOP_TOFU_INDOOR',
      'COW_CENTER',
      'GATE_NORTH',
    ].map((id) => new V(...this.park.nodes[id].three))
    points.push(points[2].clone().add(new V(-12, 62, -14)))
    const center = new T.Box3().setFromPoints(points).getCenter(new V()).setY(3)
    const right = new V(0.82, 0, 0.57).normalize()
    const backward = new V(-right.z, 1.82, right.x).normalize()
    const up = backward.clone().cross(right)
    const panel = document.getElementById('drawer').getBoundingClientRect()
    const mobile = innerWidth <= 700
    const left = mobile ? 0.04 : Math.min(0.55, (panel.right + 24) / innerWidth)
    const bottom = mobile ? Math.min(0.66, panel.height / innerHeight) : 0.1
    const offsetX = left - 0.075,
      offsetY = bottom - 0.13
    const halfHeight = Math.tan(T.MathUtils.degToRad(26))
    const halfWidth = halfHeight * this.camera.aspect
    let distance = 0
    for (const p of points) {
      const q = p.clone().sub(center),
        depth = q.dot(backward)
      distance = Math.max(
        distance,
        depth +
          Math.max(
            (Math.abs(q.dot(right) + depth * offsetX * halfWidth) + 18) /
              (halfWidth * (1 - left - 0.075)),
            (Math.abs(q.dot(up) + depth * offsetY * halfHeight) + 12) /
              (halfHeight * (1 - bottom - 0.13)),
          ),
      )
    }
    distance = Math.min(975, distance)
    center
      .addScaledVector(right, -distance * halfWidth * offsetX)
      .addScaledVector(up, -distance * halfHeight * offsetY)
    this.fly(center.clone().addScaledVector(backward, distance), center, 52, seconds, done)
  }
  setFov(fov) {
    if (Math.abs(this.camera.fov - fov) > 0.0001) {
      this.camera.fov = fov
      this.camera.updateProjectionMatrix()
    }
  }
  fly(end, look, fov, seconds, done, fp = false) {
    const { camera, controls } = this
    if (!fp && document.pointerLockElement) document.exitPointerLock()
    this.mode = fp ? 'fp' : 'god'
    this.still = false
    this.velocity.setScalar(0)
    this.drag = false
    const start = camera.position.clone(),
      q = camera.quaternion.clone(),
      old = camera.fov
    const dest = fp ? euler(this.yaw, this.pitch) : aiming(end, look)
    controls.enabled = false
    const frame = (t) => {
      camera.position.lerpVectors(start, end, t)
      camera.quaternion.slerpQuaternions(q, dest, t)
      this.setFov(T.MathUtils.lerp(old, fov, t))
      if (t === 1) {
        this.flight = null
        if (!fp) {
          controls.target.copy(look)
          controls.enabled = true
        }
        done?.()
      }
    }
    this.flight = { frame, seconds, time: 0 }
    if (!seconds) frame(1)
  }
  pose(eye, look, fov = 48) {
    this.demo = 0
    this.flight = null
    this.mode = 'god'
    this.controls.enabled = false
    this.still = true
    this.camera.position.fromArray(eye)
    this.controls.target.fromArray(look)
    this.camera.lookAt(this.controls.target)
    this.setFov(fov)
    this.camera.updateMatrixWorld()
    return true
  }
  setView(mode, seconds = 1.36) {
    if (!['fp', 'god'].includes(mode)) return false
    this.demo = 0
    if (mode === this.mode && !this.still && !this.flight) return true
    if (mode === 'fp') {
      this.eyeY = this.pos.y
      this.dy = 0
      this.fly(this.eye(), null, 64, seconds, null, true)
    } else {
      const end = this.pos.clone().add(new V(0, 94, 0)),
        center = this.pos.clone()
      center.x -= Math.sin(this.yaw) * 0.86
      center.z -= Math.cos(this.yaw) * 0.86
      this.fly(end, center, 50, seconds)
    }
    return true
  }
  takeover(keyboard) {
    const animated = !!this.demo || !!this.flight
    this.demo = 0
    if (this.autowalk && (keyboard || animated || this.mode === 'fp')) {
      this.autowalk = false
      this.notify('已手动接管 · 保留导航路线')
    }
    if (keyboard || (this.mode === 'fp' && animated)) {
      if (this.mode !== 'fp' || animated) this.setView('fp', 0)
      this.flight = null
    } else if (this.still || animated) {
      this.flight = null
      this.still = false
      const dist = clamp(this.camera.position.y * 1.4, 8, 540)
      this.controls.target.copy(
        this.camera.getWorldDirection(new V()).multiplyScalar(dist).add(this.camera.position),
      )
      this.controls.enabled = true
    }
  }
  teleport(id) {
    const node = this.park.nodes[id]
    if (!node) return false
    const safe = this.ground.landing(node)
    if (!safe) {
      this.notify('该处暂无安全落点，请选择附近的公共入口')
      return false
    }
    this.stop()
    this.pos.copy(safe)
    const next = this.park.adj[id].find((e) => e.to.endsWith('INDOOR')) ?? this.park.adj[id][0]
    const dir = new V(...this.park.nodes[next.to].three).sub(this.pos)
    if (id.endsWith('INDOOR')) dir.negate()
    this.yaw = Math.atan2(-dir.x, -dir.z)
    this.pitch = -0.07
    this.eyeY = safe.y
    this.dy = 0
    this.fly(this.eye(), null, 64, 0, null, true)
    this.demo = 0
    return true
  }
  stop() {
    this.autowalk = false
    this.mission = null
    this.layers.clear()
    this.velocity.setScalar(0)
  }
  overview(route, done) {
    const box = new T.Box3().setFromPoints(route.nodes.map((id) => new V(...this.park.nodes[id].three)))
    const center = box.getCenter(new V()),
      span = box.getSize(new V())
    const h = Math.max(46, span.z * 1.35, (span.x * 1.6) / this.camera.aspect)
    this.fly(center.clone().add(new V(0.08 * h, h, 0.46 * h)), center, 53, 1.78, done)
  }
  follow(route, auto = true, descend = true) {
    if (!route) return false
    // A preview can outlive a closure or a manual move across the crown.
    const firstEdge = route.edges[0]
    if (
      this.park.retreatAt(this.pos, route.mode) &&
      (!firstEdge?.fromXYZ || !this.pos.equals(new V(...firstEdge.fromXYZ)))
    ) {
      route = this.route(route.stops, route.mode)
      if (!route) return false
    }
    const targets = []
    for (const [i, id] of route.nodes.entries()) {
      const point =
        i === 0 && route.edges[0]?.retreat ? this.pos.clone() : this.ground.landing(this.park.nodes[id])
      if (!point) {
        this.notify(this.park.name(id) + ' 暂无安全落点')
        return false
      }
      for(const three of route.edges[i-1]?.via||[]){
        const turn=this.ground.landing({three})
        if(!turn)return false
        targets.push({point:turn,id:null,i})
      }
      targets.push({ point, id, i })
    }
    // Rejoin the next edge directly after a manual takeover if the swept path
    // is clear. Walking back to its origin is unnecessary on a continuous span.
    const first = this.park.pois[route.stops[0]]?.nearest_nav_node ?? route.stops[0]
    let skipped = null
    if (targets.length > 1 && first !== targets[0].id && flat(this.pos, targets[0].point) > 0.35) {
      const begin = targets[0].point,
        end = targets[1].point
      const axis = end.clone().sub(begin).setY(0)
      const t = this.pos.clone().sub(begin).dot(axis) / (axis.lengthSq() || 1)
      if (
        t >= 0 &&
        t <= 1 &&
        this.ground.trace(this.pos, end, (route.mode === 'stroller' ? 1.04 : 1.3) * STEP, route.mode)
      )
        skipped = targets.shift()
    }
    this.layers.clear()
    const samples = this.ground.profile(route)
    if (skipped) {
      for (let i = samples.length - 1; i >= 0; i--) {
        if (samples[i].meters <= route.edges[0].length_m && flat(this.pos, samples[i].p) < 0.7) {
          samples.splice(0, i)
          break
        }
      }
    }
    if (!samples.length) samples.push({ p: targets[0].point, meters: 0 })
    if (flat(this.pos, samples[0].p) > 0.3)
      samples.unshift({ p: this.pos.clone(), meters: samples[0].meters - flat(this.pos, samples[0].p) })
    this.layers.draw(samples)
    this.mission = {
      route,
      targets,
      stops: [...route.stops],
      remaining: route.meters,
      reroutes: 0,
      detours: 0,
      slope: 0,
      lastFix: this.pos.clone(),
      waypoint: this.pos.clone(),
    }
    this.autowalk = auto
    if (route.warnings?.length) this.notify(route.warnings[0])
    this.updateDistance()
    if (descend) this.setView('fp')
    return true
  }
  reroute() {
    if (!this.mission) return false
    const { stops, route, reroutes } = this.mission
    const r = this.route(stops, route.mode)
    if (!r || !this.follow(r, this.autowalk, false)) {
      this.stop()
      this.notify('通行条件已改变，暂时没有安全路线')
      return false
    }
    this.mission.reroutes = reroutes + 1
    return true
  }
  updateDistance() {
    const m = this.mission
    if (!m) return
    let sum = 0,
      p = this.pos
    for (const t of m.targets) {
      sum += p.distanceTo(t.point)
      p = t.point
    }
    m.remaining = sum
    const edge = m.route.edges[(m.targets[0]?.i ?? 0) - 1]
    m.slope = this.park.bridges[edge?.bridge_id]?.max_slope_deg ?? edge?.slope_deg ?? 0
  }
  guide(dt) {
    const m = this.mission
    while (m.targets.length && flat(m.targets[0].point, this.pos) < 1e-5) {
      const node = m.targets.shift()
      m.waypoint.copy(node.point)
      const edge = node.id && m.route.edges[node.i - 1]
      if (
        edge?.bridge_id &&
        !edge.retreat &&
        edge.from.endsWith('_CROWN') &&
        node.i >= 2 &&
        m.route.edges[node.i - 2].bridge_id === edge.bridge_id
      )
        m.crossed = true
      while (
        m.stops.length &&
        (this.park.pois[m.stops[0]]?.nearest_nav_node ?? m.stops[0]) === node.id
      ) {
        const id = m.stops.shift()
        const handled=this.arrive?.(id, m.crossed)
        const poi = this.park.pois[id],
          name = this.park.name(id)
        const d = poi ? Math.hypot(this.pos.x - poi.three_pos[0], this.pos.z - poi.three_pos[2]) : 0
        if(!handled)this.notify(
          d > 18 && !poi.walkin_interior
            ? `已抵达最近观赏入口（距${name}约 ${Math.round(d)} 米）`
            : '已到达 · ' + name,
        )
        m.crossed = false
      }
    }
    if (!m.targets.length) {
      this.stop()
      return
    }
    const { point, i } = m.targets[0],
      dir = point.clone().sub(this.pos).setY(0)
    const desired = Math.atan2(-dir.x, -dir.z)
    this.yaw +=
      Math.atan2(Math.sin(desired - this.yaw), Math.cos(desired - this.yaw)) * (1 - Math.exp(-dt * 5.6))
    this.pitch += (-0.095 - this.pitch) * (1 - Math.exp(-dt * 3))
    const speed = m.route.mode === 'stroller' ? 1.04 : 1.3
    if (m.search || !this.ground.move(this.pos, dir.clampLength(0, speed * dt), false, m.route.mode)) {
      m.search ??= this.ground.searchBypass(this.pos.clone(), point, speed * dt, true, m.route.mode)
      const { done, value: path } = m.search.next()
      if (!done) return
      m.search = null
      if (path?.length && m.detours++ < 18) {
        m.targets.unshift(...path.map((pt) => ({ point: pt, i })))
      } else {
        this.autowalk = false
        this.notify('前方受阻，已停步。可手动绕行后继续领航')
      }
    }
    this.updateDistance()
  }
  manual(dt) {
    const held = (a, b) => Number(this.keys.has(a) || this.keys.has(b))
    const x = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      z = held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp')
    const speed = held('ShiftLeft', 'ShiftRight') ? 3.65 : 1.68
    const v = new V(x, 0, z)
      .normalize()
      .multiplyScalar(speed)
      .applyAxisAngle(new V(0, 1, 0), this.yaw)
    this.velocity.lerp(v, 1 - Math.exp(-dt * 12))
    if (this.velocity.lengthSq() > 0.0002) {
      this.ground.move(
        this.pos,
        this.velocity.clone().multiplyScalar(dt),
        true,
        this.mission?.route.mode,
      )
      const m = this.mission
      if (m) {
        this.updateDistance()
        const target = m.targets[0]
        if (!target) return
        const segment = new T.Line3(m.waypoint, target.point)
        const deviation = segment.closestPointToPoint(this.pos, true, new V()).distanceTo(this.pos)
        if (deviation > 3.4 && flat(this.pos, m.lastFix) > 3.4) this.reroute()
        else if (flat(this.pos, target.point) < 0.45 && m.targets.length > 1) {
          m.waypoint.copy(m.targets.shift().point)
          while (m.stops.length && this.park.pois[m.stops[0]]?.nearest_nav_node === target.id)
            m.stops.shift()
        }
      }
    }
  }
  tick(dt) {
    this.accumulator += clamp(dt, 0, 0.1)
    while (this.accumulator + 1e-10 >= STEP) {
      this.accumulator -= STEP
      this.step(STEP)
    }
  }
  step(dt) {
    if (this.flight) {
      const f = this.flight
      f.time += dt
      f.frame(T.MathUtils.smootherstep(f.time / f.seconds, 0, 1))
      return
    }
    if (this.still) return
    if (this.mode === 'god') {
      this.controls.update(dt)
      if (this.camera.position.y < 1.4) this.camera.position.y = 1.4
      return
    }
    if (this.autowalk && this.mission) this.guide(dt)
    else this.manual(dt)
    // Critically damped spring with exact integration, stable even on a slow frame.
    const err = this.eyeY - this.pos.y,
      s = 17,
      d = Math.exp(-s * dt),
      v = this.dy + s * err
    this.eyeY = this.pos.y + (err + v * dt) * d
    this.dy = (this.dy - s * v * dt) * d
    this.camera.position.copy(this.eye())
    this.camera.quaternion.copy(euler(this.yaw, this.pitch))
  }
}
