import {stories, publicStop, pier, entrances} from './tour.mjs'

// Local import only. Match against the current park, never external map coordinates.
const byteLimit = 4 * 1024 * 1024
const rowLimit = 256
const singlePlan = '一次只能导入一场活动，请单独复制一条流程安排或一个方案。'
const invalid = '没有识别到研学需求或行程，请复制行程表或导入一个研学方案。'
const binary = '暂不支持二进制文档，请从研学平台直接导出 Word 或复制行程表。'
const timePattern = /(?:^|[^\d])((?:[01]?\d|2[0-3])[:：][0-5]\d)(?:\s*(?:至|到|[-—–~～])\s*((?:[01]?\d|2[0-3])[:：][0-5]\d))?(?!\d)/
const sensitive = /[<>@\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]|(?:\d[\s-]*){8}|https?:|sk-[\w-]{8}|bearer\s|手机号?|电话|联系人|身份证|微信号|密钥|口令|密码|邮箱/i
function safe(value, max = 60) {
  if (typeof value !== 'string' || value.length > 2048 || sensitive.test(value)) return ''
  return value.trim().replace(/\s+/g, ' ').slice(0, max)
}

function scalar(value) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
}
function clock(value) {
  const t = scalar(value).replace('：', ':')
  return /^(?:[01]?\d|2[0-3]):[0-5]\d$/.test(t) ? t.padStart(5, '0') : ''
}
function timeNumber(t) { return Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) }

function minutes(value) {
  const text = scalar(value).replace(/\s/g, '').replace(/^约/, '')
  if (text === '半小时') return 30
  const m = /^(?:(\d{1,2}(?:\.\d+)?)(?:小时|h))?(?:(\d{1,4})(?:分钟?|min)?)?$/i.exec(text)
  const n = m && Math.round(Number(m[1] || 0) * 60 + Number(m[2] || 0))
  if (n > 0 && n <= 4320) return n
}
function timing(step) {
  const text = safe(step.timeRange, 100)
  const match = timePattern.exec(text)
  const start = clock(match?.[1]), end = clock(match?.[2])
  const span = start && end && timeNumber(end) - timeNumber(start)
  const explicit = minutes(step.duration) || minutes(text.match(/[（(]([^()（）]+)[）)]/)?.[1])
  return {start, end, length: explicit || (span > 0 ? span : undefined)}
}

function places(park) {
  const names = new Map()
  const add = (id, name) => {
    if (!name) return
    const key = name.replace(/\s/g, '').toUpperCase()
    names.set(key, names.has(key) && names.get(key) !== id ? null : id)
  }
  for (const id of [...Object.keys(stories), ...entrances]) {
    if (!entrances.includes(id) && !publicStop(park, id)) continue
    for (const name of [id, park.name(id), park.pois[id]?.name]) add(id, name)
  }
  const aliases = {
    GATE_NORTH: ['北门', '北门入口', '北门广场', '北门游客中心', '北门主入口与游客中心'],
    GATE_WEST: ['西门', '西门入口', '西门广场', '西门检票口'],
    [pier]: ['西门码头', '西门游船码头', '游船码头'],
    S02: ['花露酒坊'], S03: ['粉条坊'], S04: ['书画社'], S06: ['瓷工坊'],
    S08: ['美术馆'], S09: ['戏楼'], W04: ['文体馆'],
  }
  for (const [id, labels] of Object.entries(aliases)) {
    if (names.has(id)) for (const label of labels) add(id, label)
  }
  return label => {
    const key = safe(label, 128).toUpperCase().replace(/\s/g, '')
      .replace(/(?:[（(]集散口[）)]|集合点?|出发|入园)$/, '')
    return names.get(key)
  }
}

// A copied schedule may have separate time, activity and place columns. Never
// search objectives, staff notes or free-form advice for destinations.
const placeColumn = /^(?:园区点位|落地场地|活动地点|场地|地点|点位|位置)$/
function tableStep(row, columns) {
  const get = pattern => row[columns.findIndex(c => pattern.test(c))]
  return {
    timeRange: get(/^(?:时段与时长|时间段?|时段|起止时间|开始时间)$/),
    duration: get(/^(?:时长|活动时长|时长[（(]分钟[）)])$/),
    location: get(placeColumn),
    activityName: get(/^(?:环节.*|活动|活动名(?:称)?|活动内容|项目)$/)?.split('\n')[0],
  }
}

function pastedTable(text) {
  const lines = text.split('\n')
  const header = lines.findIndex(line => line.trim().split(/[\s|,]+/).some(s => placeColumn.test(s)))
  if (header < 0) return
  const first = lines[header]
  const separator = ['\t', '|', ','].find(key => first.includes(key)) || /\s+/
  const fields = line => line.replace(/^\||\|$/g, '').split(separator).map(s => s.trim())
  const columns = fields(first.trim())
  if (lines.length > rowLimit * 6 || columns.length > 64) throw new Error('表格过长，请只复制活动行程表。')
  const rows = []
  // Browser copy may split the duration and the learning goal onto their own
  // lines inside a cell. Rejoin those fragments before extracting columns.
  let pending = ''
  for (const line of lines.slice(header + 1)) {
    if (!line.trim() || /^[-|:\s]+$/.test(line)) continue
    pending += (pending ? '\n' : '') + line
    if (pending.length > 4096) throw new Error('无法区分表格各行，请单独复制地点列。')
    const row = fields(pending)
    if (row.some(s => placeColumn.test(s))) throw new Error(singlePlan)
    if (separator === '\t' && row.length < columns.length) continue
    rows.push(tableStep(row, columns))
    pending = ''
  }
  if (pending) rows.push(tableStep(fields(pending), columns))
  return rows
}

function flowRows(value, resolve) {
  if (typeof value !== 'string' || value.length > 65536) throw new Error('请只复制一场活动的行程安排。')
  const text = value.trim().replace(/\r\n?/g, '\n')
  const table = pastedTable(text)
  if (table) return table
  const lines = text.split(/[\n；;]/).map(l => l.trim()).filter(Boolean)
  if (lines.length > rowLimit || lines.some(l => l.length > 2048)) throw new Error('行程表过长，请分段导入。')
  return lines.flatMap(raw => {
    const line = raw.replace(/^(?:\d{1,3}[.、．)]|[-•])\s*/, '')
    const time = timePattern.exec(line)
    const rest = line.replace(timePattern, ' ').trim()
    const duration = rest.match(/[（(]([^()（）]+)[）)]\s*$/)
    const body = duration && minutes(duration[1]) ? rest.slice(0, duration.index).trim() : rest
    const info = {timeRange: time?.[0], duration: duration?.[1]}
    const marked = body.match(/^【([^】]+)】\s*(.*)$/)
    if (marked) return [{...info, location: marked[1], activityName: marked[2]}]
    const route = body.split(/\s*(?:→|->|➜|、|，|,)\s*/).filter(Boolean)
    if (route.length > 1) return route.map(location => ({location}))
    if (resolve(body) !== undefined) return [{...info, location: body}]
    const parts = body.split(/[\s|]+/)
    const known = parts.filter(p => resolve(p) !== undefined)
    if (known.length === 1 && !parts.some(p => /^[A-Z]\d{2,}$/i.test(p) && !resolve(p))) {
      return [{...info, location: known[0], activityName: parts.filter(p => p !== known[0]).join(' ')}]
    }
    return [{...info, location: body}]
  })
}

function textPlan(text, resolve) {
  if (text.length > 65536) throw new Error('请只复制一场活动的行程安排。')
  const sections = text.split('【精彩行程安排】')
  if (sections.length > 2 || text.split('【出团通知】').length > 2) throw new Error(singlePlan)
  if (sections.length === 1) {
    if (text.includes('【出团通知】')) throw new Error('这份通知没有行程，请复制含流程的通知。')
    return {schedule: flowRows(text, resolve)}
  }
  const people = sections[0].match(/研学团队[：:]([^\n（]+)（预计\s*(\d+)\s*人）/)
  return {
    docTitle: sections[0].match(/【出团通知】([^\n]*)/)?.[1],
    meta: {audience: people?.[1], peopleCount: people?.[2]},
    schedule: flowRows(sections[1].split(/\n\s*(?:⚠|🎒|📲|【|https?:)/, 1)[0], resolve),
  }
}

function calendar(rows) {
  const [columns, row] = rows
  if (rows.length > 2) throw new Error(singlePlan)
  if (!row || row.length !== columns.length) throw new Error('请保留排期表的表头和一条完整活动。')
  const get = (...keys) => row[columns.findIndex(c => keys.includes(c))]
  const slot = get('开始时间与时长', '活动时间与时长') || ''
  return {
    name: get('活动名称', '活动主题'), audience: get('研学对象'), people: get('人数', '预估人数'),
    startTime: timePattern.exec(slot)?.[1], duration: slot.match(/[（(·]\s*([^（）)]+)/)?.[1],
    flow: get('流程安排', '流程日程安排'),
  }
}

// The calendar exporter quotes every CSV field. Embedded commas, quotations
// and line breaks in the unused columns must not create extra stops.
function csvRows(text, delimiter) {
  const rows = [], row = []
  let cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++ }
      else quoted = !quoted
    } else if (!quoted && (c === delimiter || c === '\n')) {
      row.push(cell.trim())
      if (row.length > 64) throw new Error('排期表列数过多，请只复制一条流程安排。')
      cell = ''
      if (c === '\n') rows.push(row.splice(0))
      if (rows.length > 1) throw new Error(singlePlan)
    } else cell += c
  }
  if (quoted) throw new Error('排期表缺少结束引号，请重新导出 CSV。')
  row.push(cell.trim())
  rows.push(row)
  return rows
}

// Official .doc and calendar .xls exports contain UTF-8 HTML. Tokenize text
// only. No DOM, resource loading, script evaluation or external references.
function htmlPlan(text) {
  const tables = []
  let rows, row, cell, skip, title = '', inTitle = false
  for (const token of text.matchAll(/<([^<>]*)>|([^<>]+)/g)) {
    if (token[2]) {
      if (skip) continue
      if (inTitle) title += token[2]
      if (cell !== undefined) cell += token[2]
      continue
    }
    const tag = token[1].match(/^\/?[\w]+/)?.[0]?.toLowerCase()
    if (skip) { if (tag === '/' + skip) skip = ''; continue }
    if (tag === 'script' || tag === 'style') skip = tag
    if (tag === 'title' || tag === '/title') inTitle = tag === 'title'
    if (tag === 'table') rows = []
    if (!rows) continue
    if (tag === 'tr') row = []
    if (tag === 'th' || tag === 'td') cell = ''
    if ((tag === 'br' || tag === '/div') && cell !== undefined) cell += '\n'
    if ((tag === '/td' || tag === '/th') && row) {
      row.push((cell || '').trim().replace(/&(?:nbsp|amp|quot|#39);/g,
        s => ({'&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&#39;': "'"})[s]))
      cell = undefined
    }
    if (tag === '/tr' && row) {
      if (rows.length > rowLimit) throw new Error('表格过长，请只复制一场活动的行程表。')
      rows.push(row)
      row = undefined
    }
    if (tag === '/table') {
      const header = rows[0] || []
      if (header.includes('流程日程安排')) tables.push(calendar(rows))
      if (header.includes('时段与时长') && (header.includes('园区点位') || header.includes('落地场地'))) {
        tables.push({docTitle: title.replace(/（内部执行与成本手册）$/, ''),
          schedule: rows.slice(1).map(r => tableStep(r, header))})
      }
      rows = undefined
    }
  }
  if (tables.length > 1) throw new Error(singlePlan)
  if (!tables.length) throw new Error('未找到研学行程表，请复制活动实施时间轴或日历流程。')
  return tables[0]
}

function json(text) {
  try { return JSON.parse(text) }
  catch { throw new Error('研学 JSON 格式不正确，请检查括号、引号和内容是否完整。') }
}
function record(value) {
  if (typeof value === 'string') value = json(value)
  if (Array.isArray(value)) {
    if (value.length !== 1) throw new Error(singlePlan)
    value = value[0]
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(invalid)
  return value
}
function readSource(raw, resolve) {
  if (!raw || !['string', 'object'].includes(typeof raw)) throw new Error(invalid)
  let text
  try { text = typeof raw === 'string' ? raw : JSON.stringify(raw) }
  catch { throw new Error(invalid) }
  if (!text) throw new Error(invalid)
  if (text.length > byteLimit || new TextEncoder().encode(text).length > byteLimit) {
    throw new Error('文件超过 4 MB，请只复制行程表。')
  }
  text = text.trim()
  if (/^(?:PK\x03\x04|%PDF|MIME-Version:|Content-Type:\s*multipart)/i.test(text) || /[\0\ufffd]/.test(text)) {
    throw new Error(binary)
  }
  if (text.startsWith('{') || text.startsWith('[')) {
    let source = record(json(text))
    for (let i = 0; i < 3; i++) {
      const wrappers = ['data', 'result', 'record', 'records', 'plans', 'events'].filter(k => source[k] != null)
      if (!wrappers.length) break
      if (wrappers.length > 1 || source.plan || source.plan_json || source.schedule) throw new Error(singlePlan)
      source = record(source[wrappers[0]])
    }
    return source
  }
  if (text.startsWith('<')) return htmlPlan(text)
  const header = text.slice(0, 512).split('\n')[0]
  if (/流程(?:日程)?安排/.test(header) && /[\t,]/.test(header)) {
    return calendar(csvRows(text, header.includes('\t') ? '\t' : ','))
  }
  return textPlan(text, resolve)
}

function readDemand(source, meta, times) {
  const demand = {}
  for (const key of ['audienceProfile', 'audience', 'prompt', 'specialConstraints']) {
    const value = safe(source[key], key === 'prompt' || key === 'specialConstraints' ? 360 : 60)
    if (value) demand[key] = value
  }
  if (!demand.audience && safe(meta.audience)) demand.audience = safe(meta.audience)
  const count = scalar(source.peopleCount || source.people || meta.peopleCount).match(/^(\d{1,5})\s*人?$/)
  if (count && Number(count[1])) demand.peopleCount = Number(count[1])
  if (Array.isArray(source.planDirections)) {
    const directions = [...new Set(source.planDirections.slice(0, 32).map(t => safe(t, 40)).filter(Boolean))]
    if (directions.length) demand.planDirections = directions
  }
  const start = clock(source.startTime) || times[0]?.start
  if (start) demand.startTime = start
  const hours = Number(scalar(source.durationHours))
  const total = minutes(meta.totalDuration) || minutes(source.duration)
  if (hours > 0 && hours <= 72) demand.durationHours = hours
  else if (total) demand.durationHours = total / 60
  else if (times.length) {
    const monotone = times.every(({start, end}, i) => start && end && start < end && (!i || start >= times[i - 1].end))
    if (monotone) demand.durationHours = (timeNumber(times.at(-1).end) - timeNumber(times[0].start)) / 60
    else if (times.every(t => t.length)) demand.durationHours = times.reduce((n, t) => n + t.length, 0) / 60
  }
  return demand
}

export function parseYanxue(raw, park) {
  const resolve = places(park)
  const source = readSource(raw, resolve)
  if ((source.plan != null && source.plan_json != null) || (source.demand != null && source.demand_json != null)) {
    throw new Error(singlePlan)
  }
  const plan = record(source.plan ?? source.plan_json ?? source)
  const input = record(source.demand ?? source.demand_json ?? source)
  const calendarEvent = typeof plan.flow === 'string'
  if (calendarEvent && plan.schedule != null) throw new Error(singlePlan)
  const rows = calendarEvent ? flowRows(plan.flow, resolve) : (plan.schedule ?? [])
  if (!Array.isArray(rows) || rows.length > rowLimit) throw new Error('请导入单场活动的行程数组，最多 256 行。')
  if (calendarEvent && !rows.length) throw new Error('该活动没有流程安排，请复制含地点的行程表。')
  const times = rows.map(step => timing(step || {}))
  const demand = readDemand(input, plan.meta || {}, times)
  const title = safe(plan.docTitle || source.title || input.suggestedTitle || (calendarEvent && plan.name), 80)
  const stops = [], schedule = [], unmatched = new Set(), warnings = new Set()
  const seen = new Set()
  let gate
  for (const [i, step] of rows.entries()) {
    const label = safe(typeof step === 'string' ? step : step?.location ?? step?.poiId ?? step?.id, 128)
    const id = resolve(label)
    if (entrances.includes(id)) {
      if (!gate && !stops.length) gate = id
      else warnings.add('行程中的返程或其他出入口需另行核对。')
      continue
    }
    if (!id || !publicStop(park, id)) {
      unmatched.add(label.slice(0, 32) || '第 ' + (i + 1) + ' 行地点缺失或含敏感信息')
      if (id === null) warnings.add('存在同名地点，请核对后用公开点位编号指定。')
      continue
    }
    if (seen.has(id)) {
      warnings.add('重复站点仅保留首次到访，返程与重复活动请另行安排。')
      continue
    }
    seen.add(id)
    if (stops.length === 8) continue
    const activityName = safe(step.activityName)
    const item = {id}
    if (times[i].length) item.minutes = times[i].length
    if (activityName) item.activityName = activityName
    stops.push(id)
    schedule.push(item)
  }
  if (seen.size > 8) warnings.add('超过单条路线 8 站上限，已保留前 8 站，另有 ' + (seen.size - 8) + ' 站请分段导入。')
  if (unmatched.size) warnings.add('未匹配的地点没有加入导航，请核对名称或公开点位编号。')
  if (!rows.length && !Object.keys(demand).length) throw new Error(invalid)
  return {demand, stops, unmatched: [...unmatched], title, ...(gate && {gate}), warnings: [...warnings], schedule}
}
