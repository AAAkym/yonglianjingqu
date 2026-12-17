import * as T from 'three'
import { classSpeed } from './services.js'
const V = T.Vector3
export class Layers {
  constructor(engine) {
    this.engine = engine
    this.heat = new T.Group()
    this.beacon = new T.Group()
    this.routes = new T.Group()
    this.marker = new T.Mesh(
      new T.SphereGeometry(0.67, 18, 12),
      new T.MeshBasicMaterial({ color: 0xffc34b, depthTest: false }),
    )
    this.marker.visible = false
    this.marker.renderOrder = 1001
    engine.scene.add(this.heat, this.beacon, this.routes, this.marker)
    for (const [i, size] of [0.33, 0.51, 1].entries()) {
      const m = new T.Mesh(
        new T.RingGeometry(i ? size - 0.069 : 0, size, 64),
        new T.MeshBasicMaterial({
          color: i === 1 ? 0xfff8d3 : 0x00f1b2,
          transparent: true,
          side: T.DoubleSide,
          depthTest: false,
        }),
      )
      m.rotation.x = -Math.PI / 2
      m.position.y = 0.09
      m.renderOrder = 890
      this.beacon.add(m)
    }
    this.heat.visible = false
    this.teams = Array.from({ length: 6 }, (_, i) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 96
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = ['#146157', '#942c22', '#664899', '#a36120', '#2a4885', '#992864'][i]
      ctx.strokeStyle = '#fffbea'
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.arc(48, 48, 40, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.font = 'bold 51px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#fffbea'
      ctx.fillText(String(i + 1), 48, 65)
      const tex = new T.CanvasTexture(canvas)
      tex.colorSpace = T.SRGBColorSpace
      const marker = new T.Sprite(
        new T.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false }),
      )
      marker.visible = false
      marker.renderOrder = 950
      engine.scene.add(marker)
      return marker
    })
    for (const id of [
      'F03',
      'A04',
      'S01',
      'P15',
      'W04',
      'A15',
      'G11',
      'BR_01_WHITE_ARCH_CROWN',
      'BR_02_TIMBER_SLUICE_CROWN',
      'BR_03_COW_NORTH_DECK_CROWN',
      'BR_07_WORKSHOP_INNER_CROWN',
    ]) {
      const dot = new T.Mesh(
        new T.PlaneGeometry(1, 1),
        new T.ShaderMaterial({
          depthWrite: false,
          depthTest: false,
          transparent: true,
          uniforms: { load: { value: 0.5 } },
          vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader: `uniform float load;varying vec2 st;void main(){
          float v=load*(1.-smoothstep(.03,.5,length(st-.5)));
          vec3 heat=mix(vec3(.02,.74,.45),vec3(1.,.69,.06),smoothstep(.08,.58,v));
          heat=mix(heat,vec3(1.,.068,.02),smoothstep(.52,.97,v));
          gl_FragColor=vec4(heat,min(.36,v*.42));}`,
        }),
      )
      dot.name = id
      dot.rotation.x = -Math.PI / 2
      dot.renderOrder = 701
      dot.position.fromArray(engine.park.pois[id]?.three_pos ?? engine.park.nodes[id].three)
      dot.position.y += 1.2
      this.heat.add(dot)
    }
    for (const group of [this.heat, this.beacon, this.routes, this.marker, ...this.teams])
      group.traverse((o) => o.layers.set(1))
    this.loads({})
  }
  loads(values) {
    for (const [i, dot] of this.heat.children.entries()) {
      const load = values[dot.name] ?? [0.79, 1.1, 0.24, 0.57, 0.42, 0.7, 0.62][i] ?? 0
      dot.material.uniforms.load.value = Math.min(load, 1.16)
    }
  }
  dispatch(sim) {
    this.epoch = this.engine.time
    const shared = new Map()
    this.schedule = sim.after.map(({ route, delay }) => {
      if (!shared.has(route)) shared.set(route, this.engine.ground.profile(route))
      return { track: shared.get(route), delay: delay * 60, meters: route.meters }
    })
    this.period = Math.max(...this.schedule.map((s) => s.delay + s.meters / classSpeed)) + 60
  }
  updateTeams(visible) {
    const { camera, time } = this.engine
    const seconds = ((time - this.epoch) * 60) % this.period
    for (const [i, marker] of this.teams.entries()) {
      marker.visible = false
      if (!visible || !this.schedule) continue
      const { track, delay, meters } = this.schedule[i]
      const distance = (seconds - delay) * classSpeed
      if (distance < 0 || distance >= meters || !track.length) continue
      const j = track.findIndex((s) => s.meters >= distance)
      if (j < 0) continue
      const a = track[Math.max(0, j - 1)],
        b = track[j]
      marker.position.lerpVectors(a.p, b.p, (distance - a.meters) / (b.meters - a.meters || 1))
      const size = Math.max(0.9, (camera.position.distanceTo(marker.position) * 27) / innerHeight)
      if (this.schedule[5].delay === 0) marker.position.x += (i - 2.5) * size * 0.83
      marker.scale.setScalar(size)
      marker.position.y += 1
      marker.visible = true
    }
    const label = document.getElementById('simulation-time')
    if (label && this.schedule) label.textContent = Math.floor(seconds / 60) + ' 分钟 · 60 倍速'
  }
  clear() {
    this.schedule = null
    for (const m of this.routes.children) {
      m.geometry.dispose()
      m.material.dispose()
    }
    this.routes.clear()
    this.marker.visible = false
  }
  draw(samples, color = 0x00dfb0, secondary = false) {
    if (samples.length < 2) return
    const positions = [],
      offsets = [],
      uv = [],
      idx = []
    for (let i = 0; i < samples.length; i++) {
      const { p, meters } = samples[i]
      const v = samples[Math.min(i + 1, samples.length - 1)].p.clone().sub(samples[Math.max(0, i - 1)].p)
      const n = new V(-v.z, 0, v.x).normalize()
      for (const side of [-1, 1]) {
        positions.push(p.x, p.y + 0.094, p.z)
        offsets.push(n.x * side, n.z * side)
        uv.push(meters, side)
      }
      if (i) {
        const a = i * 2
        idx.push(a - 2, a - 1, a, a, a - 1, a + 1)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('edge', new T.Float32BufferAttribute(offsets, 2))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    const mat = new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      uniforms: {
        uClock: this.engine.uniforms.uClock,
        ink: { value: new T.Color(color) },
        thin: { value: secondary ? 0.61 : 1 },
      },
      vertexShader: `attribute vec2 edge;varying vec2 st;uniform float thin;
       void main(){st=uv;vec3 p=position;p.xz+=edge*clamp(cameraPosition.y*.008,.235,3.6)*thin;
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 st;uniform float uClock;uniform vec3 ink;void main(){
        float bands=fract((st.x-uClock*3.+abs(st.y)*.5)/4.);
        float edge=1.-smoothstep(.65,1.,abs(st.y));
        gl_FragColor=vec4(ink*1.45+pow(bands,10.)*1.86,edge*.86+.12);}`,
    })
    const m = new T.Mesh(g, mat)
    m.layers.set(1)
    m.renderOrder = 800
    this.routes.add(m)
  }
  tick(walk, clean) {
    const { camera, time } = this.engine
    this.beacon.visible = !clean && walk.mode === 'god'
    this.beacon.position.copy(walk.pos)
    this.beacon.scale.setScalar(Math.max(1, camera.position.y * 0.018))
    this.beacon.children[2].scale.setScalar(1 + 0.28 * Math.sin(time * 2))
    this.beacon.children[2].material.opacity = 0.7 + 0.28 * Math.sin(time * 2)
    for (const m of this.routes.children) m.material.depthTest = camera.position.y < 9
    this.routes.visible = !clean
    this.heat.visible = !clean && walk.mode === 'god' && walk.ops
    if (this.heat.visible) {
      const scale = T.MathUtils.clamp(camera.position.y / 260, 0.32, 1.12)
      for (const dot of this.heat.children)
        dot.scale.setScalar((17 + dot.material.uniforms.load.value * 26) * scale)
    }
    this.updateTeams(this.heat.visible)
  }
}
