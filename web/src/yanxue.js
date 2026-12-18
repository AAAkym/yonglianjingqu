// Shared study-tour route resolver, importer, and sync utilities for
// yanxue-pricing-lab -> 3D + 3DGS Hybrid Map & PureGS VR Map.
// Zero DOM dependencies so it runs identically in browser & Node unit tests.

export const YANXUE_STORAGE_KEY = 'yl.yanxue.customRoutes.v1'
export const YANXUE_REPO_URL = 'https://github.com/y914426-byte/yanxue-pricing-lab'
export const YANXUE_LIVE_URL = 'https://yanxue-pricing-lab.pages.dev'

const ALIAS_RULES = [
  [/豆腐坊|磨豆浆|石磨豆浆|豆腐DIY/i, ['S01', 'WORKSHOP_TOFU_DOOR']],
  [/酒坊|花露酒|封坛|酿酒/i, ['S02', 'WORKSHOP_WINE_DOOR']],
  [/粉条坊|老味道/i, ['S03', 'WORKSHOP_NOODLE']],
  [/暨阳书画|书画社/i, ['S04', 'WORKSHOP_CERAMIC']],
  [/沙洲春晓|糕点坊/i, ['S05', 'WORKSHOP_PASTRY']],
  [/永瓷工坊|拉胚|陶瓷|古窑/i, ['S06', 'WORKSHOP_CERAMIC']],
  [/永联美术馆|美术馆/i, ['S08', 'WORKSHOP_ART']],
  [/永联戏楼|戏楼|戏台/i, ['S09', 'WORKSHOP_OPERA']],
  [/永联文体馆|文体中心|射击馆|篮球馆|冠军/i, ['W04', 'SPORTS_HALL_ENTRY']],
  [/北门|游客中心|入园集结|返程集结|集合签退|集合离场/i, ['GATE_NORTH']],
  [/西门/i, ['GATE_WEST']],
  [/田野厨房|稻田餐厅|稻田小课堂|割水稻|水稻体验|水稻画框|水稻/i, ['F01', 'PADDY_REST_ENTRY']],
  [/枇杷小院|手工区|室内手作/i, ['F02', 'FARM_COURTYARD']],
  [/木楝花下|木槿花下|牛岛|湖心岛/i, ['F03', 'COW_CENTER']],
  [/新农耕长廊|商业连廊|商业区/i, ['W10', 'COMMERCIAL_CORRIDOR', 'F05']],
  [/农耕长廊|农耕文化长廊/i, ['C02', 'CAMP_CORRIDOR']],
  [/阳光大?草坪|大草坪|拓展草坪/i, ['SUNSHINE_LAWN_N', 'SUNSHINE_LAWN_SE']],
  [/海狮表演|海狮剧场/i, ['P03', 'PET_SWAN_NE']],
  [/小猪跳水/i, ['P14', 'BR_11_AVIARY_BRIDGE_B']],
  [/动物表演|动物剧场/i, ['P19', 'PET_TRAIN_TURN']],
  [/百鸟园/i, ['P15', 'PET_AVIARY_HUB']],
  [/天鹅湖/i, ['P08', 'PET_SWAN_NE']],
  [/生态马场|马场|观光塔/i, ['P29', 'P28', 'PET_RANCH_CENTER']],
  [/紫藤长廊/i, ['G06', 'PET_WISTERIA']],
  [/白鹿园/i, ['G13', 'BR_10_SWAN_LAKE_A']],
  [/水豚|鸽子广场|百花球/i, ['G08', 'G11', 'PET_PLAZA_CENTER']],
  [/肥米粒.*南|萌宠.*南|迷雾兽林|黇鹿|梅花鹿|麋鹿/i, ['P26', 'P23', 'PET_COURTYARD_WEST']],
  [/肥米粒|萌宠乐园|萌宠|动物区|动物朋友|喂动物|投喂/i, ['G08', 'G11', 'PET_PLAZA_CENTER']],
  [/农家土灶|土灶区|土灶|野炊/i, ['C04', 'CAMP_STOVE_HUB']],
  [/滨水平台|粉色沙滩|沙滩/i, ['C05', 'CAMP_STOVE_HUB']],
  [/南门菜地|小菜地|小菜园|菜地/i, ['C03', 'CAMP_MID_S']],
  [/小森林营地|小森林|庇护所|营地/i, ['C02', 'C01', 'CAMP_CORRIDOR']],
  [/水上乐园|水乐园|水世界|海浪池|大喇叭|儿童水寨/i, ['W08', 'W01', 'WATERPARK_GATE']],
  [/游乐区|游乐场|摩天轮|旋转木马/i, ['A04', 'FERRIS_PLAZA']],
  [/作坊街|作坊区|老街/i, ['S01', 'WORKSHOP_TOFU_DOOR', 'S08']],
]

function norm(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[\s·\-—_()（）【】[\]「」『』,，。、:：;；/\\]+/g, '')
}

function bigrams(text) {
  const s = norm(text)
  const out = new Set()
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2))
  return out
}

function overlap(a, b) {
  const sa = bigrams(a),
    sb = bigrams(b)
  if (!sa.size || !sb.size) return 0
  let hit = 0
  for (const t of sa) if (sb.has(t)) hit++
  return hit / Math.min(sa.size, sb.size)
}

export function isValidTarget(park, id) {
  if (!id || !park) return false
  if (park.pois?.[id]) return Boolean(park.pois[id].is_public)
  if (park.nodes?.[id]) return true
  return false
}

export function nodeOfTarget(park, id) {
  if (!id || !park) return null
  if (park.pois?.[id]) return park.pois[id].nearest_nav_node
  if (park.nodes?.[id]) return id
  return null
}

function coordsOfTarget(park, id) {
  if (park.pois?.[id]?.three_pos) return park.pois[id].three_pos
  if (park.nodes?.[id]?.three) return park.nodes[id].three
  return null
}

// Least-squares 2D affine fit from yanxue-pricing-lab percentage map (x,y in 0..100)
// to whichever 3D/PureGS coordinate frame `park` uses.
export function fitMapAffine(park, parkZones = []) {
  const samples = []
  for (const z of parkZones) {
    if (!Number.isFinite(z?.x) || !Number.isFinite(z?.y)) continue
    const id = (z.targetIds || []).find((cand) => isValidTarget(park, cand))
    const p = id ? coordsOfTarget(park, id) : null
    if (p) samples.push({ x: z.x, y: z.y, tx: p[0], tz: p[2] })
  }
  if (samples.length < 3) return null
  // Solve (A^T A) c = A^T b for 3 unknowns [c0, c1, c2]
  const ata = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const atx = [0, 0, 0],
    atz = [0, 0, 0]
  for (const s of samples) {
    const row = [1, s.x, s.y]
    for (let i = 0; i < 3; i++) {
      atx[i] += row[i] * s.tx
      atz[i] += row[i] * s.tz
      for (let j = 0; j < 3; j++) ata[i][j] += row[i] * row[j]
    }
  }
  const solve3 = (m, b) => {
    const a = m.map((r, i) => [...r, b[i]])
    for (let col = 0; col < 3; col++) {
      let pivot = col
      for (let r = col + 1; r < 3; r++)
        if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r
      if (Math.abs(a[pivot][col]) < 1e-8) return null
      ;[a[col], a[pivot]] = [a[pivot], a[col]]
      const div = a[col][col]
      for (let k = col; k < 4; k++) a[col][k] /= div
      for (let r = 0; r < 3; r++) {
        if (r === col) continue
        const factor = a[r][col]
        for (let k = col; k < 4; k++) a[r][k] -= factor * a[col][k]
      }
    }
    return [a[0][3], a[1][3], a[2][3]]
  }
  const cx = solve3(ata, atx),
    cz = solve3(ata, atz)
  if (!cx || !cz) return null
  return (x, y) => [cx[0] + cx[1] * x + cx[2] * y, 0.5, cz[0] + cz[1] * x + cz[2] * y]
}

export function resolveStopTarget(stop, park, parkZones = [], affine = null) {
  for (const direct of [stop?.targetId, stop?.poiId, stop?.nodeId]) {
    if (isValidTarget(park, direct)) {
      return {
        targetId: direct,
        nodeId: nodeOfTarget(park, direct),
        matchedBy: 'direct',
        resolvedName: park.name(direct),
      }
    }
  }

  const primary = `${stop?.location || ''} ${stop?.title || ''}`.trim()
  const full = `${primary} ${stop?.activityName || ''} ${stop?.task || stop?.note || ''}`.trim()

  // 1. Exact/regex canonical zone & POI aliases (location first, then full text)
  for (const hay of [primary, full]) {
    if (!hay) continue
    for (const [re, candidates] of ALIAS_RULES) {
      if (re.test(hay)) {
        const chosen = candidates.find((c) => isValidTarget(park, c))
        if (chosen) {
          return {
            targetId: chosen,
            nodeId: nodeOfTarget(park, chosen),
            matchedBy: 'alias',
            resolvedName: park.name(chosen),
          }
        }
      }
    }
  }

  // 2. Match against parkZones from yanxue-pricing-lab
  let bestZone = null,
    bestZoneScore = 0
  for (const z of parkZones) {
    const names = [z.title, ...(z.aliases || [])]
    for (const n of names) {
      const score = Math.max(overlap(primary, n), overlap(full, n) * 0.85)
      if (score > bestZoneScore) {
        bestZoneScore = score
        bestZone = z
      }
    }
  }
  if (bestZone && bestZoneScore >= 0.45) {
    const chosen = (bestZone.targetIds || []).find((c) => isValidTarget(park, c))
    if (chosen) {
      return {
        targetId: chosen,
        nodeId: nodeOfTarget(park, chosen),
        matchedBy: 'zone',
        resolvedName: park.name(chosen),
      }
    }
  }

  // 3. Direct fuzzy match against park public POIs
  let bestPoi = null,
    bestPoiScore = 0
  for (const p of park.data.pois) {
    if (!p.is_public) continue
    const n1 = p.name,
      n2 = park.name(p.id)
    if (primary && (primary.includes(n1) || primary.includes(n2))) {
      bestPoi = p
      bestPoiScore = 1
      break
    }
    const score = Math.max(overlap(primary, n1), overlap(primary, n2), overlap(full, n1) * 0.75)
    if (score > bestPoiScore) {
      bestPoiScore = score
      bestPoi = p
    }
  }
  if (bestPoi && bestPoiScore >= 0.5) {
    return {
      targetId: bestPoi.id,
      nodeId: bestPoi.nearest_nav_node,
      matchedBy: 'poi',
      resolvedName: park.name(bestPoi.id),
    }
  }

  // 4. 2D map coordinate affine projection fallback (for custom pins from yanxue-pricing-lab)
  if (Number.isFinite(stop?.x) && Number.isFinite(stop?.y)) {
    const mapFn = affine || fitMapAffine(park, parkZones)
    if (mapFn) {
      const xyz = mapFn(stop.x, stop.y)
      const outdoor = Object.values(park.nodes).filter((n) => !n.indoor)
      const nearest = park.nearest(xyz, outdoor)
      if (nearest) {
        return {
          targetId: nearest.id,
          nodeId: nearest.id,
          matchedBy: 'coords',
          resolvedName: park.name(nearest.id),
        }
      }
    }
  }

  // 5. Fallback to main gate
  const gate = isValidTarget(park, 'GATE_NORTH') ? 'GATE_NORTH' : Object.keys(park.nodes)[0]
  return {
    targetId: gate,
    nodeId: gate,
    matchedBy: 'fallback',
    resolvedName: park.name(gate),
  }
}

export function buildStudyRoute(studyRoute, park, mode = 'balanced', parkZones = []) {
  if (!studyRoute?.stops?.length || !park) return null
  const affine = fitMapAffine(park, parkZones)
  const resolvedStops = studyRoute.stops.map((stop, idx) => {
    const res = resolveStopTarget(stop, park, parkZones, affine)
    return {
      ...stop,
      index: idx,
      order: stop.order || idx + 1,
      targetId: res.targetId,
      nodeId: res.nodeId,
      matchedBy: res.matchedBy,
      resolvedName: res.resolvedName,
      atMeters: 0,
      reachable: true,
    }
  })

  const startStop = resolvedStops[0]
  const startNode = startStop.nodeId
  const edges = []
  const nodes = [startNode]
  const activeStops = []
  const warnings = []
  let tail = startNode
  let cumulative = 0

  const routeLeg = (fromNode, targetId) => {
    if (typeof park.itinerary === 'function') {
      return park.itinerary(fromNode, [targetId], mode)
    }
    const direct = park.route(fromNode, [targetId], mode)
    if (direct) return direct
    // Graceful cow-island overlook fallback if bridge is closed or stroller blocked
    if (targetId === 'F03' && park.nodes.FARM_EAST_FORK) {
      const alt = park.route(fromNode, ['FARM_EAST_FORK'], mode)
      if (alt) {
        alt.warnings = [...(alt.warnings || []), '牛岛通道暂不可用，已改为白拱桥东岸观景节点。']
        return alt
      }
    }
    return null
  }

  for (let i = 1; i < resolvedStops.length; i++) {
    const stop = resolvedStops[i]
    const targetNode = stop.nodeId
    if (targetNode === tail) {
      stop.atMeters = Math.round(cumulative * 10) / 10
      continue
    }
    const leg = routeLeg(tail, stop.targetId)
    if (!leg) {
      stop.reachable = false
      stop.atMeters = Math.round(cumulative * 10) / 10
      warnings.push(`第 ${stop.order} 站「${stop.location || stop.resolvedName}」在当前通行条件下暂不可达，已顺延下一站。`)
      continue
    }
    if (leg.warnings?.length) {
      for (const w of leg.warnings) if (!warnings.includes(w)) warnings.push(w)
    }
    for (const e of leg.edges) {
      edges.push(e)
      nodes.push(e.to)
      cumulative += e.length_m
    }
    tail = leg.nodes.at(-1)
    stop.nodeId = tail
    stop.atMeters = Math.round(cumulative * 10) / 10
    const actualTarget = leg.stops?.at(-1) || stop.targetId
    stop.actualTargetId = actualTarget
    activeStops.push(actualTarget)
  }

  const meters = Math.round(edges.reduce((sum, e) => sum + e.length_m, 0) * 10) / 10
  const maxSlope =
    Math.round(
      Math.max(
        0,
        ...edges.map((e) => park.bridges?.[e.bridge_id]?.max_slope_deg ?? e.slope_deg ?? 0),
      ) * 10,
    ) / 10
  const shade = Math.round(
    (100 * edges.reduce((sum, e) => sum + e.length_m * (typeof park.shade === 'function' ? park.shade(e) : (e.shade_ratio ?? 0.5)), 0)) /
      (meters || 1),
  )
  let slopeMeters = 0,
    canopyMeters = 0
  for (const e of edges) {
    const obs = e.observation
    if (obs?.slope_deg != null) slopeMeters += e.length_m * obs.ground_support
    if (obs?.canopy_ratio != null) canopyMeters += e.length_m * obs.shade_support
  }

  const route = {
    start: startNode,
    stops: activeStops.length ? activeStops : [startStop.targetId],
    requested: resolvedStops.map((s) => s.targetId),
    mode,
    edges,
    nodes,
    bridges: [...new Set(edges.map((e) => e.bridge_id).filter(Boolean))],
    warnings,
    meters,
    maxSlope,
    shade,
    walkMin: Math.ceil(meters / (mode === 'stroller' ? 62 : 78)),
    slopeCoverage: Math.min(100, Math.round((100 * slopeMeters) / (meters || 1))),
    shadeCoverage: Math.min(100, Math.round((100 * canopyMeters) / (meters || 1))),
    studyId: studyRoute.id,
    studyName: studyRoute.name,
  }

  return {
    studyRoute,
    route,
    resolvedStops,
    warnings,
  }
}

export function findActiveStop(built, walkedMeters) {
  if (!built?.resolvedStops?.length) return { current: null, next: null, index: 0 }
  const stops = built.resolvedStops
  const d = Math.max(0, Number(walkedMeters) || 0)
  let index = 0
  for (let i = 0; i < stops.length; i++) {
    if (d >= stops[i].atMeters - 4) index = i
  }
  const current = stops[index]
  const next = stops[Math.min(stops.length - 1, index + 1)]
  return { current, next, index }
}

function makeStopFromMarker(m, idx) {
  return {
    order: Number(m.order) || idx + 1,
    timeRange: String(m.timeRange || `第 ${idx + 1} 站`).trim(),
    duration: String(m.duration || '').trim(),
    location: String(m.location || m.title || m.activityName || `点位 ${idx + 1}`).trim(),
    activityName: String(m.activityName || m.title || m.location || `研学环节 ${idx + 1}`).trim(),
    task: String(m.task || m.note || m.goalAndContent || '').trim(),
    indoorOutdoor: String(m.indoorOutdoor || '').trim(),
    ...(m.targetId ? { targetId: String(m.targetId) } : {}),
    ...(Number.isFinite(Number(m.x)) ? { x: Number(m.x) } : {}),
    ...(Number.isFinite(Number(m.y)) ? { y: Number(m.y) } : {}),
  }
}

export function parseImportedYanxuePayload(rawInput, parkZones = []) {
  const routes = []
  let data = rawInput

  if (typeof rawInput === 'string') {
    const trimmed = rawInput.trim()
    if (!trimmed) throw Error('请输入研学路线 JSON 或中文站点序列')
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        data = JSON.parse(trimmed)
      } catch {
        throw Error('JSON 格式解析失败，请核对是否复制完整')
      }
    } else {
      // Parse plain Chinese route string or multi-line schedule:
      // e.g. "北门 → 阳光草坪 → 豆腐坊 → 萌宠乐园" or lines with "09:00-09:30 地点 活动"
      const lines = trimmed
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
      const stops = []
      if (lines.length === 1 && /[→\->＞、，,]/.test(lines[0])) {
        const parts = lines[0]
          .split(/\s*(?:→|->|-->|＞|>|、|，|,)\s*/)
          .map((s) => s.trim())
          .filter(Boolean)
        parts.forEach((loc, idx) => {
          stops.push({
            order: idx + 1,
            timeRange: `第 ${idx + 1} 站`,
            duration: '',
            location: loc,
            activityName: loc,
            task: `导入自文本动线 · 第 ${idx + 1} 站`,
          })
        })
      } else {
        lines.forEach((line, idx) => {
          const timeMatch = line.match(/^(\d{1,2}[:：]\d{2}\s*[-—~至到]\s*\d{1,2}[:：]\d{2}|\d{1,2}[:：]\d{2})/)
          const timeRange = timeMatch ? timeMatch[1].replace(/：/g, ':') : `第 ${idx + 1} 站`
          const rest = (timeMatch ? line.slice(timeMatch[0].length) : line)
            .replace(/^[\s|｜,，\-—:：]+/, '')
            .trim()
          if (!rest) return
          const segs = rest.split(/\s*[|｜:：]\s*|\s{2,}/).filter(Boolean)
          const location = segs[0] || rest
          const activityName = segs[1] || location
          const task = segs.slice(2).join(' · ') || rest
          stops.push({
            order: stops.length + 1,
            timeRange,
            duration: '',
            location,
            activityName,
            task,
          })
        })
      }
      if (!stops.length) throw Error('未能从文本中提取出有效站点')
      return [
        {
          id: 'custom-' + Date.now(),
          name: `自定义研学路线（${stops.length} 站）`,
          subtitle: stops.map((s) => s.location).slice(0, 4).join(' → '),
          sourceLabel: '手工文本导入',
          audience: '自定义研学团',
          duration: `${stops.length} 个站点`,
          recommendedMode: 'balanced',
          tags: ['自定义导入'],
          highlights: '由文本动线自动映射至实景三维路网。',
          stops,
        },
      ]
    }
  }

  // Case 1: OfficialStudyPlan (from yanxue-pricing-lab AI planner)
  if (data && typeof data === 'object' && !Array.isArray(data) && (data.docTitle || data.mapRouteMarkers || data.schedule)) {
    const baseName = String(data.docTitle || data.title || data.name || '导入研学方案').trim()
    const markers = Array.isArray(data.mapRouteMarkers) && data.mapRouteMarkers.length
      ? data.mapRouteMarkers
      : Array.isArray(data.schedule)
        ? data.schedule.map((s, idx) => ({
            order: idx + 1,
            timeRange: s.timeRange,
            duration: s.duration,
            location: s.location,
            activityName: s.activityName,
            note: s.goalAndContent || s.supportNotes,
          }))
        : []
    if (markers.length) {
      routes.push({
        id: String(data.id || 'plan-' + Date.now()),
        name: baseName,
        subtitle: String(data.subtitle || data.meta?.audience || '来自 yanxue-pricing-lab 方案').trim(),
        sourceLabel: 'yanxue-pricing-lab · 方案导入',
        audience: String(data.meta?.audience || '研学团队').trim(),
        duration: String(data.meta?.totalDuration || `${markers.length} 个站点`).trim(),
        priceHint: data.pricingEstimate?.suggestedPricePerPerson
          ? `建议报价 ¥${data.pricingEstimate.suggestedPricePerPerson} / 人`
          : '',
        recommendedMode: 'balanced',
        tags: ['方案导入', '晴天主线'],
        highlights: String(data.subtitle || '从 yanxue-pricing-lab 研学方案自动导入。'),
        stops: markers.map(makeStopFromMarker),
      })
    }
    if (Array.isArray(data.rainyMapRouteMarkers) && data.rainyMapRouteMarkers.length) {
      routes.push({
        id: String((data.id || 'plan-' + Date.now()) + '-rainy'),
        name: `${baseName}（雨天备选线）`,
        subtitle: '室内/半室内避雨动线 · 来自 yanxue-pricing-lab',
        sourceLabel: 'yanxue-pricing-lab · 雨天备选',
        audience: String(data.meta?.audience || '研学团队').trim(),
        duration: String(data.meta?.totalDuration || `${data.rainyMapRouteMarkers.length} 个站点`).trim(),
        recommendedMode: 'shade',
        tags: ['雨天备选', '室内避雨'],
        highlights: '优先室内工坊与避雨连廊，雨雪天可无缝切换。',
        stops: data.rainyMapRouteMarkers.map(makeStopFromMarker),
      })
    }
    if (routes.length) return routes
  }

  // Case 2: { templates: ParkRouteTemplate[] } from /api/ai-knowledge/route-templates
  if (data && typeof data === 'object' && Array.isArray(data.templates)) {
    for (const t of data.templates) {
      if (Array.isArray(t?.markers) && t.markers.length) {
        routes.push({
          id: String(t.id || 'tpl-' + Math.random().toString(36).slice(2, 8)),
          name: String(t.name || '路线模板').trim(),
          subtitle: String(t.description || '来自 yanxue-pricing-lab 路线模板').trim(),
          sourceLabel: 'yanxue-pricing-lab · 路线模板',
          audience: '研学路线模板',
          duration: `${t.markers.length} 个点位`,
          recommendedMode: 'balanced',
          tags: ['路线模板'],
          highlights: String(t.description || '同步自 yanxue-pricing-lab 路线模板库。'),
          stops: t.markers.map(makeStopFromMarker),
        })
      }
    }
    if (routes.length) return routes
  }

  // Case 3: Single ParkRouteTemplate { name, markers: [...] }
  if (data && typeof data === 'object' && !Array.isArray(data) && Array.isArray(data.markers) && data.markers.length) {
    return [
      {
        id: String(data.id || 'tpl-' + Date.now()),
        name: String(data.name || '导入路线模板').trim(),
        subtitle: String(data.description || '来自 yanxue-pricing-lab 路线模板').trim(),
        sourceLabel: 'yanxue-pricing-lab · 路线模板',
        audience: '研学团队',
        duration: `${data.markers.length} 个点位`,
        recommendedMode: 'balanced',
        tags: ['路线模板'],
        highlights: String(data.description || '导入自路线模板 JSON。'),
        stops: data.markers.map(makeStopFromMarker),
      },
    ]
  }

  // Case 4: { routes: [...] } bundle
  if (data && typeof data === 'object' && Array.isArray(data.routes)) {
    for (const r of data.routes) {
      if (Array.isArray(r?.stops) && r.stops.length) {
        routes.push({
          ...r,
          id: String(r.id || 'route-' + Math.random().toString(36).slice(2, 8)),
          name: String(r.name || '研学路线').trim(),
          stops: r.stops.map(makeStopFromMarker),
        })
      }
    }
    if (routes.length) return routes
  }

  // Case 5: { parkMap: { zones: [...] } }
  if (data && typeof data === 'object' && data.parkMap && Array.isArray(data.parkMap.zones)) {
    const zones = data.parkMap.zones.filter((z) => z?.title)
    if (zones.length) {
      return [
        {
          id: 'parkmap-' + Date.now(),
          name: `${data.parkMap.mapName || '园区地图'} · 全分区巡览`,
          subtitle: `${zones.length} 个标注分区`,
          sourceLabel: 'yanxue-pricing-lab · 园区地图',
          audience: '全园踩点',
          duration: `${zones.length} 个分区`,
          recommendedMode: 'balanced',
          tags: ['园区地图同步'],
          highlights: String(data.parkMap.overallLayoutSummary || '同步自园区标注分区。'),
          stops: zones.slice(0, 12).map((z, idx) =>
            makeStopFromMarker(
              {
                order: idx + 1,
                timeRange: `分区 ${idx + 1}`,
                location: z.title,
                activityName: z.title,
                note: z.content || z.category,
                indoorOutdoor: z.indoorOutdoor,
                x: z.x,
                y: z.y,
              },
              idx,
            ),
          ),
        },
      ]
    }
  }

  // Case 6: Raw PlanMapMarker[] array
  if (Array.isArray(data) && data.length) {
    if (data[0]?.stops) {
      return data
        .filter((r) => Array.isArray(r?.stops) && r.stops.length)
        .map((r, i) => ({
          ...r,
          id: String(r.id || `import-${Date.now()}-${i}`),
          name: String(r.name || `导入路线 ${i + 1}`),
          stops: r.stops.map(makeStopFromMarker),
        }))
    }
    return [
      {
        id: 'markers-' + Date.now(),
        name: `导入研学路线（${data.length} 站）`,
        subtitle: '来自 PlanMapMarker 坐标点位数组',
        sourceLabel: 'yanxue-pricing-lab · 坐标点位导入',
        audience: '研学团队',
        duration: `${data.length} 个站点`,
        recommendedMode: 'balanced',
        tags: ['点位导入'],
        highlights: '由研学地图点位坐标自动映射至实景三维步行路网。',
        stops: data.map(makeStopFromMarker),
      },
    ]
  }

  throw Error('未识别到有效的研学路线数据（支持方案 JSON、路线模板 JSON、点位数组或中文路线串）')
}

export function loadCustomRoutes(storage) {
  try {
    const raw = storage?.getItem?.(YANXUE_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((r) => r?.id && Array.isArray(r?.stops) && r.stops.length) : []
  } catch {
    return []
  }
}

export function saveCustomRoutes(storage, routes) {
  try {
    storage?.setItem?.(YANXUE_STORAGE_KEY, JSON.stringify((routes || []).slice(0, 24)))
    return true
  } catch {
    return false
  }
}

export function mergeRouteLibraries(baseRoutes = [], customRoutes = []) {
  const byId = new Map()
  for (const r of customRoutes) if (r?.id) byId.set(r.id, { ...r, isCustom: true })
  for (const r of baseRoutes) if (r?.id && !byId.has(r.id)) byId.set(r.id, r)
  return [...byId.values()]
}

export function encodeRouteForUrl(studyRoute) {
  const compact = {
    id: studyRoute.id,
    name: studyRoute.name,
    subtitle: studyRoute.subtitle || '',
    audience: studyRoute.audience || '',
    duration: studyRoute.duration || '',
    recommendedMode: studyRoute.recommendedMode || 'balanced',
    stops: (studyRoute.stops || []).map((s) => ({
      order: s.order,
      timeRange: s.timeRange || '',
      location: s.location || '',
      activityName: s.activityName || '',
      task: (s.task || '').slice(0, 120),
      targetId: s.targetId || '',
      ...(Number.isFinite(s.x) ? { x: s.x, y: s.y } : {}),
    })),
  }
  const bytes = new TextEncoder().encode(JSON.stringify(compact))
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeRouteFromUrl(token) {
  try {
    const b64 = token.replace(/-/g, '+').replace(/_/g, '/')
    const pad = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
    const bin = atob(pad)
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
    const parsed = JSON.parse(new TextDecoder().decode(bytes))
    if (parsed?.stops?.length) return parsed
  } catch {
    return null
  }
  return null
}

// Parse live sync bundle returned by /api/yanxue-sync or /vr/yanxue-sync
export function parseSyncResponse(payload, fallbackZones = []) {
  const imported = []
  const zones = payload?.parkMap?.zones?.length ? payload.parkMap.zones : fallbackZones
  if (Array.isArray(payload?.templates)) {
    for (const r of parseImportedYanxuePayload({ templates: payload.templates }, zones)) {
      imported.push(r)
    }
  }
  if (Array.isArray(payload?.plans)) {
    for (const p of payload.plans) {
      try {
        imported.push(...parseImportedYanxuePayload(p.plan || p, zones))
      } catch {
        // ignore unparseable plan
      }
    }
  }
  if (Array.isArray(payload?.calendarEvents)) {
    const flowEvents = payload.calendarEvents.filter((e) => e?.flow && /[→\->]/.test(e.flow))
    for (const ev of flowEvents.slice(0, 6)) {
      const stops = ev.flow
        .split(/\s*(?:→|->)\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((step, idx) => ({
          order: idx + 1,
          timeRange: ev.start_time || `环节 ${idx + 1}`,
          location: ev.place || step,
          activityName: step,
          task: `${ev.name}（${ev.event_date || ''} · ${ev.people || ''}人）`,
        }))
      if (stops.length) {
        imported.push({
          id: 'cal-' + ev.id,
          name: `${ev.name}（日历实录）`,
          subtitle: `${ev.event_date || ''} · ${ev.audience || '研学团'} · ${ev.people || ''}人`,
          sourceLabel: 'yanxue-pricing-lab · 活动日历同步',
          audience: ev.audience || '研学团',
          duration: ev.duration || '半日',
          recommendedMode: 'balanced',
          tags: ['日历同步'],
          highlights: ev.flow,
          stops,
        })
      }
    }
  }
  return { routes: imported, zones }
}
