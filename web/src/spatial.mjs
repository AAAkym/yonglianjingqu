export const roadKey=(from,to)=>[from,to].sort().join('~')
export const modes = { balanced: '均衡推荐', stroller: '推车平坡', shade: '林荫避雨' }
export function normalizeMode(m) {
  if (/stroller|access|flat|barrier|elder|推车|平坡|婴儿|长者|老人|无障碍|轮椅/.test(m))
    return 'stroller'
  if (/shade|shelter|cool|comfort|避晒|遮阳|清凉|林荫|树荫|遮阴|遮荫|阴凉|避雨|室内|防晒|避暑/.test(m)) return 'shade'
  return 'balanced'
}
const round = (x) => Math.round(x * 10) / 10
export const distance = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2])
const index = (a) => Object.fromEntries(a.map((o) => [o.id, o]))
const retreatWarning = '当前正位于石阶桥面，已先引导安全下桥至陆地，后续全程改走无障碍平坡栈桥'

function childFares(s, children) {
  let freeChildren = 0,
    paidChildren = 0,
    remaining = children
  // Match the whole spoken fraction first: 1米5 = 150 cm, 1米05 = 105 cm.
  const height =
    /(\d+(?:\.\d+)?)(厘米|公分|cm|米(?:(\d{1,2})(?![\d.]|个|元|岁|分钟|小时))?|m(?!in))(以上|以下)?/gi
  for (const match of s.matchAll(height)) {
    if (!remaining) break
    const [, value, unit, fraction, suffix] = match
    const cm = Number(value) * (/^(米|m)/i.test(unit) ? 100 : 1) + Number(fraction?.padEnd(2, '0') ?? 0)
    if (cm < 30 || cm > 240) continue
    const prefix = s
      .slice(0, match.index)
      .split(/[，,、。；;]/)
      .at(-1)
    if (/成人|大人|爸爸|妈妈|家长/.test(prefix) && !/孩子|儿童|小孩/.test(prefix)) continue
    const count = /都|均|全[部是]/.test(prefix) ? remaining : 1
    remaining -= count
    const below = suffix === '以下' || /(?:不足|不到|低于|不超(?:过)?|小于)$/.test(prefix)
    const above = suffix === '以上' || (!below && /(?:超过|高于|大于)$/.test(prefix))
    // A range straddling the free-ticket threshold leaves eligibility unknown.
    if (cm <= 120 && !above) freeChildren += count
    else if (!below && (cm > 120 || (above && cm === 120))) paidChildren += count
  }
  if (!freeChildren && /(?:儿童|小孩)(?:均|都)?免票/.test(s))
    freeChildren = Math.min(children - paidChildren, /(?:均|都)免票/.test(s) ? children : 1)
  return { freeChildren, paidChildren, unknownChildren: children - freeChildren - paidChildren }
}
export function parseIntent(text) {
  const cn = '零一二三四五六七八九'
  const s = text
    .normalize('NFKC')
    .replace(/\s+/g, '')
    .replace(/半天/g, '4小时')
    .replace(/([一两二三四五六七八九\d]+)个半(?:小时|钟头)/g, '$1.5小时')
    .replaceAll('两', '二')
    .replace(
      /米([零一二三四五六七八九]{2})/g,
      (_, digits) => '米' + Array.from(digits, (d) => cn.indexOf(d)).join(''),
    )
    .replace(/半个?(?:小时|钟头)/g, '30分钟')
    .replace(/([零一二三四五六七八九十百千]+)/g, (all, word, offset) => {
      if (word === '一' && text[offset + 1] === '起') return all
      let n = 0,
        k = 0
      for (const c of word)
        if (cn.includes(c)) k = cn.indexOf(c)
        else {
          n += (k || 1) * { 十: 10, 百: 100, 千: 1000 }[c]
          k = 0
        }
      return n + k
    })
  const get = (re, def) => Number(s.match(re)?.[1] ?? def)
  const hours = get(/(\d+(?:\.\d+)?)\s*(?:个)?(?:小时|钟头|h)/i, 0)
  const mins = get(/(\d+)\s*(?:分钟|min)/i, 0)
  const adults = get(/(\d+)\s*(?:位|个|名)?(?:大人?|成人|人|长者|老人)/, 1)
  const children = get(
    /(\d+)\s*(?:位|个|名)?(?:小(?!时)|儿童|娃|孩子|宝宝)/,
    /娃|孩子|岁[的儿女]|亲子|宝宝|儿童|小孩/.test(s) ? 1 : 0,
  )
  const fares = childFares(s, children)
  return {
    adults,
    children,
    ...fares,
    free: children > 0 && fares.freeChildren === children,
    ticketed: /已(?:经)?(?:入园|购票|买票)|有年卡|不含门票|园内预算/.test(s),
    budget: get(
      /(?:预算|不超|至多|最多|控制在)[^\d]{0,5}(\d+(?:\.\d+)?)(?![\d.]|厘米|公分|米|cm|m)/i,
      get(/(\d+(?:\.\d+)?)\s*(?:块|元)/, Infinity),
    ),
    minutes: hours || mins ? hours * 60 + mins : /(\d+)\s*(小时|分钟)/.test(s) ? 0 : 180,
    mode: normalizeMode(s),
    shade: normalizeMode(s) === 'shade' || /避雨|林荫|避晒/.test(s),
    noRepeat: /回头|折返|少走|不走重复/.test(s),
    study: /研学|班级|学生/.test(s),
    text,
  }
}

export class Park {
  constructor(data) {
    this.data = data
    this.nodes = data.nav_graph.nodes
    this.pois = index(data.pois)
    this.rooms = index(data.walkin_interiors)
    this.bridges = index(data.bridges)
    this.spans = data.bridges.map((b) => {
      const [x, , z] = b.p1_three
      const dx = b.p2_three[0] - x,
        dz = b.p2_three[2] - z
      const length = Math.hypot(dx, dz)
      // Use the same horizontal deck footprint for navigation and swept collisions.
      // The inner workshop bridge terminates early on the workshop landing.
      return {
        ...b,
        length,
        dir: { x: dx / length, z: dz / length },
        projection(px, pz) {
          const t = ((px - x) * dx + (pz - z) * dz) / (length * length)
          return Math.abs(t - 0.5) < 1e-12 ? 0.5 : t
        },
        lateral(px, pz) {
          return Math.abs((px - x) * dz - (pz - z) * dx) / length
        },
        onDeck(t) {
          return t * length >= 0.48 && (1 - t) * length >= (b.id === 'BR_07_WORKSHOP_INNER' ? 4.9 : 0.48)
        },
      }
    })
    this.closed = new Set()
    this.barriers = new Set()
    this.sun = [0.7, 0.6, 0.3]
    this.trees = new Map()
    this.adj = Object.fromEntries(Object.keys(this.nodes).map((id) => [id, []]))
    for (const e of data.nav_graph.edges) {
      this.adj[e.from].push(e)
      // Bridge halves describe geometry once. Road edges already include reverse arcs.
      if (e.bridge_id && !data.nav_graph.edges.some((r) => r.from === e.to && r.to === e.from))
        this.adj[e.to].push({ ...e, from: e.to, to: e.from })
    }
    this.paths = Object.values(this.adj)
      .flat()
      .filter((e) => e.from < e.to)
  }
  name(id) {
    return this.rooms[id]?.name || this.pois[id]?.name || this.nodes[id]?.label || id
  }
  nearest(xyz, points = Object.values(this.nodes)) {
    let best,
      dist = Infinity
    for (const p of points) {
      const d = distance(p.three ?? p.three_pos, xyz)
      if (d < dist) {
        dist = d
        best = p
      }
    }
    return best
  }
  alternative(p) {
    return this.nearest(
      p.three_pos,
      this.data.pois.filter((o) => o.is_public),
    )
  }
  setClosed(id, closed) {
    if (!this.bridges[id]) return false
    if (closed) this.closed.add(id)
    else this.closed.delete(id)
    this.trees.clear()
    return true
  }
  setSun(dir) {
    this.sun = dir
    this.trees.clear()
  }
  restricted(bridge, mode) {
    return (
      this.closed.has(bridge.id) ||
      (mode === 'stroller' && (bridge.has_steps || bridge.stroller_accessible === false))
    )
  }
  retreatAt(pos, mode) {
    if (!pos) return null
    const { x, y, z } = pos
    for (const b of this.spans) {
      if (!this.restricted(b, mode)) continue
      const t = b.projection(x, z)
      if (!b.onDeck(t) || b.lateral(x, z) > b.width_m / 2) continue
      const crown = b.id + '_CROWN'
      const to = b.id + (t <= 0.5 ? '_A' : '_B')
      const [bx, by, bz] = this.nodes[to].three
      return {
        ...this.adj[crown].find((e) => e.to === to),
        retreat: true,
        fromXYZ: [x, y, z],
        length_m: Math.hypot(x - bx, y - by, z - bz),
      }
    }
    return null
  }
  shade(e) {
    if (e.rain_sheltered) return 1
    const a = e.fromXYZ ?? this.nodes[e.from].three,
      b = this.nodes[e.to].three,
      [x, y, z] = this.sun
    const cross = Math.abs((a[0] - b[0]) * z - (a[2] - b[2]) * x) / e.length_m
    return Math.min(0.99, e.shade_ratio * (0.84 + 0.16 * y + 0.35 * cross))
  }
  tree(start, mode) {
    const key = start + mode
    if (this.trees.has(key)) return this.trees.get(key)
    const prev = {},
      dist = { [start]: 0 },
      queue = new Set([start])
    while (queue.size) {
      let u
      for (const v of queue) if (u === undefined || dist[v] < dist[u]) u = v
      queue.delete(u)
      for (const e of this.adj[u]) {
        if (this.barriers.has(roadKey(e.from,e.to))) continue
        const bridge = this.bridges[e.bridge_id]
        // Without live coordinates a crown is the midpoint, which exits via A.
        const blocked = bridge && this.restricted(bridge, mode)
        const retreat = blocked && u === start && u.endsWith('_CROWN') && e.to.endsWith('_A')
        if (!retreat && (blocked || (mode === 'stroller' && !e.stroller_ok))) continue
        const cost =
          dist[u] +
          e.length_m *
            (1 +
              (mode === 'shade' ? 4 * (1 - this.shade(e)) : 0) +
              (mode === 'stroller' ? (bridge?.max_slope_deg ?? e.slope_deg) * 0.055 : 0))
        if ((dist[e.to] ?? Infinity) > cost) {
          dist[e.to] = cost
          prev[e.to] = retreat ? { ...e, retreat: true } : e
          queue.add(e.to)
        }
      }
    }
    this.trees.set(key, prev)
    return prev
  }
  leg(start, target, mode) {
    if (!this.nodes[start] || !this.nodes[target]) return null
    const prev = this.tree(start, mode),
      edges = []
    while (target !== start) {
      const edge = prev[target]
      if (!edge) return null
      edges.push(edge)
      target = edge.from
    }
    return edges.reverse()
  }
  route(start, stops, mode = 'balanced', position) {
    const retreat = this.retreatAt(position, mode)
    if (retreat) start = retreat.from
    let tail = retreat?.to ?? start
    const edges = retreat ? [retreat] : []
    for (const id of stops) {
      const p = this.pois[id]
      if (p && !p.is_public) return null
      const to = p?.nearest_nav_node ?? id
      const part = this.leg(tail, to, mode)
      if (!part) return null
      edges.push(...part)
      tail = to
    }
    const meters = edges.reduce((sum, e) => sum + e.length_m, 0)
    return {
      start,
      stops,
      mode,
      edges,
      nodes: [start, ...edges.map((e) => e.to)],
      bridges: [...new Set(edges.map((e) => e.bridge_id).filter(Boolean))],
      warnings: edges[0]?.retreat
        ? [
            mode === 'stroller' && this.bridges[edges[0].bridge_id].has_steps
              ? retreatWarning
              : '当前桥梁已封闭，请先就近安全下桥。',
          ]
        : [],
      meters: round(meters),
      maxSlope: Math.max(
        0,
        ...edges.map((e) => this.bridges[e.bridge_id]?.max_slope_deg ?? e.slope_deg),
      ),
      shade: Math.round(
        (100 * edges.reduce((sum, e) => sum + e.length_m * this.shade(e), 0)) / (meters || 1),
      ),
      walkMin: Math.ceil(meters / (mode === 'stroller' ? 62 : 78)),
    }
  }
  plan(text, start = 'GATE_NORTH', preferences = [], position) {
    const clock = performance.now(),
      intent = parseIntent(text)
    const { adults, children, paidChildren, unknownChildren, ticketed, budget, mode, minutes } = intent
    const t = this.data.freshness_verified_policy.main_ticket
    const gateMin = ticketed ? 0 : adults * t.adult_official_cny + paidChildren * t.discount_cny
    // No height/eligibility evidence means reserve full fare, never infer free admission from age.
    const gateMax = ticketed ? 0 : (adults + paidChildren + unknownChildren) * t.adult_official_cny
    const conditional = gateMin <= budget && budget < gateMax
    const group = adults + children
    const logistics = this.data.pois.filter(
      (p) => !p.is_public && (text.includes(p.name) || text.includes(p.id)),
    )
    const explicit = this.data.pois
      .filter((p) => p.is_public && (text.includes(p.name) || text.includes(p.id)))
      .map((p) => p.id)
    for (const p of logistics) explicit.push(this.alternative(p).id)
    const choices = [
      ...new Set([
        ...explicit,
        ...preferences,
        'F03',
        'A04',
        'P15',
        'G06',
        'G11',
        'F07',
        'W04',
        'F02',
        'S01',
        'S02',
        'S08',
        'F01',
        'A15',
      ]),
    ]
      .map((id) => this.pois[id])
      .filter((p) => p?.is_public)
    const cache = new Map()
    const seed = {
      stops: [],
      last: start,
      costMin: gateMin,
      costMax: gateMax,
      time: 0,
      score: 0,
      seen: new Set([start]),
      meters: 0,
    }
    let beam = [seed],
      best = seed
    // Bounded beam search. Hard time and upper-cost limits apply to every extension.
    for (let step = 0; step < 6; step++) {
      let next = []
      for (const state of beam)
        for (const p of choices) {
          if (state.stops.includes(p.id)) continue
          const paid = !p.included_in_ticket || p.price_min > 0
          const costMax = state.costMax + (paid ? p.price_max * group : 0)
          if (costMax - (conditional ? gateMax - gateMin : 0) > budget) continue
          const key = (step === 0 && position ? 'start:' : '') + state.last + p.id
          if (!cache.has(key))
            cache.set(key, this.route(state.last, [p.id], mode, step === 0 ? position : undefined))
          const r = cache.get(key)
          if (!r) continue
          const time = state.time + r.walkMin + p.stay_min
          if (time > minutes) continue
          const repeated = r.edges.filter((e) => state.seen.has(e.to)).length
          const score =
            state.score +
            5 +
            (explicit.includes(p.id) ? 80 : preferences.includes(p.id) ? 6 : 0) +
            (p.tags.includes('child') && children ? 3 : 0) +
            (intent.study && p.tags.includes('study_tour') ? 6 : 0) +
            (p.walkin_interior ? 7 : 0) +
            (p.id === 'F03' ? 6 : 0) +
            (p.tags.includes('hot_zone') ? 3 : 0) +
            (intent.shade ? (p.shaded_or_indoor ? 6 : 0) + r.shade * 0.035 : 0) -
            r.meters * 0.009 -
            repeated * (intent.noRepeat ? 5 : 0.9) -
            Number(paid)
          const item = {
            score,
            time,
            costMax,
            costMin: state.costMin + (paid ? p.price_min * group : 0),
            meters: state.meters + r.meters,
            stops: state.stops.concat(p.id),
            seen: new Set([...state.seen, ...r.nodes]),
            last: p.nearest_nav_node,
          }
          next.push(item)
          if (item.score > best.score) best = item
        }
      if (!next.length) break
      beam = next.sort((a, b) => b.score - a.score).slice(0, 9)
    }
    const { stops, time, costMin, costMax } = best
    const route = stops.length ? this.route(start, stops, mode, position) : null
    const warnings = logistics.map(
      (p) => p.name + ' 属园务工作区，已建议附近的 ' + this.name(this.alternative(p).id) + '。',
    )
    if (route) warnings.push(...route.warnings)
    if (unknownChildren && !ticketed)
      warnings.push(unknownChildren + ' 名儿童身高未知，按全票预留，符合免票政策可减免。')
    if (paidChildren && !ticketed)
      warnings.push(paidChildren + ' 名儿童超过 1.2 米，按优惠票至全票估算，优惠资格需现场确认。')
    if (conditional) warnings.push('本行程有条件满足预算，须先确认儿童可享受的减免金额。')
    else if (budget < gateMin) warnings.push('预算低于最低门票费用，请调整预算。')
    else if (!route) warnings.push('当前时间、费用或通行条件不足，未找到可行行程。')
    for (const id of explicit)
      if (!stops.includes(id)) warnings.push(this.name(id) + ' 未纳入，检查时间、消费和通行条件。')
    return {
      intent,
      conditional,
      stops,
      time,
      costMin,
      costMax,
      gateMin,
      gateMax,
      warnings,
      route,
      items: stops.map((id) => {
        const p = this.pois[id],
          paid = !p.included_in_ticket || p.price_min > 0
        return {
          id,
          name: this.name(id),
          min: paid ? p.price_min * group : 0,
          max: paid ? p.price_max * group : 0,
          optional: paid ? 0 : p.price_max,
          stay: p.stay_min,
        }
      }),
      solverMs: round(performance.now() - clock),
    }
  }
}
