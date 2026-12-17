import { Vector3 } from 'three'

// The model can rank public stops only. Prices, graph costs and access never
// come from its response. Credentials live in memory for this tab only.
export async function preferences(config, prompt, park) {
  if (!config.endpoint || !config.model) return []
  const url = new URL(config.endpoint)
  if (
    url.protocol !== 'https:' &&
    !(url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
  )
    throw Error('远程服务需要 HTTPS')
  if (!url.pathname.endsWith('/chat/completions'))
    url.pathname = url.pathname.replace(/\/$/, '') + '/chat/completions'
  const headers = { 'Content-Type': 'application/json' }
  if (config.key) headers.Authorization = 'Bearer ' + config.key
  const catalog = park.data.pois
    .filter((p) => p.is_public)
    .map((p) => p.id + ' ' + p.name)
    .join('、')
  const response = await fetch(url, {
    method: 'POST',
    headers,
    signal: AbortSignal.timeout(3100),
    redirect: 'error',
    body: JSON.stringify({
      model: config.model,
      temperature: 0,
      max_tokens: 96,
      messages: [
        {
          role: 'system',
          content: '从下列景点选最多五个符合需求的 ID，只输出 JSON 字符串数组。' + catalog,
        },
        { role: 'user', content: prompt },
      ],
    }),
  })
  if (!response.ok) throw Error('模型不可用')
  const content = (await response.json()).choices[0].message.content
  return JSON.parse(content.slice(content.indexOf('['), content.lastIndexOf(']') + 1))
    .filter((id) => park.pois[id]?.is_public)
    .slice(0, 5)
}

export const classSpeed = 1.05
const classSize = 50,
  tailSeconds = 42

// Each visit occupies [entry, tail exit). Adjacent halves share a single visit.
// Track active classes so that a short loop never counts the same children twice.
export function bridgePeaks(schedule) {
  const events = new Map()
  for (const [team, { route, delay }] of schedule.entries()) {
    let t = delay * 60,
      span = null
    for (const edge of route.edges) {
      const id = edge.bridge_id
      if (span !== id) {
        if (span) events.get(span).push({ t: t + tailSeconds, team, delta: -1 })
        if (id) {
          if (!events.has(id)) events.set(id, [])
          events.get(id).push({ t, team, delta: 1 })
        }
        span = id
      }
      t += edge.length_m / classSpeed
    }
    if (span) events.get(span).push({ t: t + tailSeconds, team, delta: -1 })
  }
  const peaks = new Map()
  for (const [id, changes] of events) {
    const active = new Map()
    let peak = 0
    for (const { team, delta } of changes.sort((a, b) => a.t - b.t || a.delta - b.delta)) {
      const count = (active.get(team) ?? 0) + delta
      if (count) active.set(team, count)
      else active.delete(team)
      peak = Math.max(peak, active.size * classSize)
    }
    peaks.set(id, peak)
  }
  return peaks
}

export function dispatch(park, stagger) {
  const from = 'GATE_NORTH',
    target = ['F03', 'S01']
  const baseline = new park.constructor(park.data).route(from, target)
  const regular = park.route(from, target, stagger ? 'stroller' : 'balanced')
  const branch = stagger ? park.route(from, ['F03', 'WORKSHOP_OPERA', 'S01'], 'stroller') : regular
  if (!regular || !branch || !baseline) return null
  const before = Array.from({ length: 6 }, () => ({ route: baseline, delay: 0 }))
  const after = before.map((_, i) => {
    const viaOpera = stagger && i % 2 === 1
    const route = viaOpera ? branch : regular
    return {
      route,
      delay: stagger ? i * 5 : 0,
      mode: route.mode,
      lane: viaOpera ? '戏楼' : stagger ? '引桥' : '同发',
    }
  })
  const initial = bridgePeaks(before),
    proposed = bridgePeaks(after)
  const bridges = park.data.bridges
    .filter((b) => initial.has(b.id) || proposed.has(b.id))
    .map((b) => ({ ...b, before: initial.get(b.id) ?? 0, after: proposed.get(b.id) ?? 0 }))
  const executable = bridges.every((b) => b.after <= b.capacity_warn)
  return {
    after,
    before: baseline,
    bridges,
    executable,
    status: executable
      ? '各桥峰值均在预警线内'
      : stagger
        ? '超载不可执行 · 请调整发班间隔'
        : '超载不可执行 · 请开启6班错峰分流',
  }
}

export class Soundscape {
  constructor(park) {
    this.park = park
  }
  async toggle() {
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext())
      this.master = ctx.createGain()
      this.master.gain.value = 0.15
      this.master.connect(ctx.destination)
      const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate)
      const pcm = noise.getChannelData(0)
      let value = 0
      for (let i = 0; i < pcm.length; i++)
        pcm[i] = value = 0.965 * value + 0.15 * (Math.random() * 2 - 1)
      const panner = (point, refDistance) => {
        const p = new PannerNode(ctx, {
          positionX: point[0],
          positionY: point[1],
          positionZ: point[2],
          refDistance,
          distanceModel: 'inverse',
          rolloffFactor: 1.75,
        })
        p.connect(this.master)
        return p
      }
      const stream = (output, freq, gain) => {
        const src = ctx.createBufferSource(),
          bpf = ctx.createBiquadFilter(),
          amp = ctx.createGain()
        src.buffer = noise
        src.loop = true
        bpf.type = 'bandpass'
        bpf.frequency.value = freq
        amp.gain.value = gain
        src.connect(bpf).connect(amp).connect(output)
        src.start()
        return amp
      }
      this.wind = stream(this.master, 460, 0.28)
      this.rain = stream(this.master, 3200, 0.01)
      for (const b of this.park.data.bridges) stream(panner(b.p1_three, 9), 1200, 0.61)
      this.craft = this.park.data.walkin_interiors.map((r) => panner(r.three_pos, 4))
      this.ride = panner(this.park.pois.A04.three_pos, 29)
      this.birds = panner(this.park.nodes.N_MAGNOLIA.three, 63)
      this.last = 0
    }
    this.on = !this.on
    if (this.on) await this.ctx.resume()
    else await this.ctx.suspend()
    return this.on
  }
  tick(engine) {
    if (!this.on) return
    const ctx = this.ctx,
      t = ctx.currentTime,
      l = ctx.listener,
      p = engine.camera.position,
      d = engine.camera.getWorldDirection(new Vector3())
    for (const a of ['X', 'Y', 'Z']) {
      l['position' + a].value = p[a.toLowerCase()]
      l['forward' + a].value = d[a.toLowerCase()]
    }
    this.rain.gain.setTargetAtTime(
      engine.uniforms.uWetness.value * (1 - engine.uniforms.uProbeBlend.value),
      t,
      0.15,
    )
    this.wind.gain.setTargetAtTime(0.3 - 0.26 * engine.uniforms.uProbeBlend.value, t, 0.15)
    if (t - this.last < 0.83) return
    this.last = t
    const tone = (dest, f, f2, volume, duration) => {
      const osc = ctx.createOscillator(),
        amp = ctx.createGain()
      osc.frequency.value = f
      osc.frequency.exponentialRampToValueAtTime(f2, t + duration)
      amp.gain.value = 0.001
      amp.gain.linearRampToValueAtTime(volume, t + 0.018)
      amp.gain.exponentialRampToValueAtTime(0.001, t + duration)
      osc.connect(amp).connect(dest)
      osc.start()
      osc.stop(t + duration)
    }
    if (engine.uniforms.uDay.value > 0.45 && Math.sin(t * 5) > 0)
      tone(this.birds, 2100, 3280, 0.27, 0.24)
    tone(this.craft[0], 139, 51, 0.65, 0.31)
    tone(this.craft[1], 770, 520, 0.24, 0.48)
    const n = [329, 392, 440, 587, 523][Math.floor(t) % 5]
    tone(this.ride, n, n, 0.086, 0.71)
  }
}
