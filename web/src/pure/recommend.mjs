// Visitor timelines use the same park instance, closures, workshop doors and
// gate nodes as the Gaussian viewer. Only public POIs can enter the itinerary.
import { profiles, topics, readDemand, recommendations, validateRequest, walkMode } from '../trip-planner.mjs'
import { options, publicStop, nodeOf } from '../tour.mjs'

export { profiles, options as modes }
export const gates = { GATE_NORTH: '北门', GATE_WEST: '西门' }
export const interests = Object.fromEntries(Object.entries(topics).map(([id, [name]]) => [id, name]))

function preferencesFor(park, prefs) {
  if (typeof prefs === 'string') prefs = { text: prefs }
  const profile = prefs.profile ?? 'family'
  const base = {
    profile, minutes: Number(prefs.minutes ?? 120), people: Number(prefs.people ?? 3),
    start: prefs.start ?? '09:00', gate: prefs.gate ?? 'GATE_NORTH',
    interests: prefs.interests ?? ['nature', 'craft'], mode: prefs.mode ?? walkMode(profile)
  }
  const text = String(prefs.text || '').trim().replace(/长辈/g, '长者')
  // Typed requests override form defaults, e.g. “从西门出发，90 分钟看非遗”.
  const d = text ? readDemand(park, text, base) : { ...base, pins: [], omit: [] }
  if(Array.isArray(prefs.omit))d.omit=[...new Set([...d.omit,...prefs.omit.filter(id=>publicStop(park,id))])]
  validateRequest(d)
  d.interests = [...new Set(d.interests)]
  const pinned = prefs.pins ?? []
  if (!Array.isArray(pinned)) throw Error('请从公开景点中选择想去的地方。')
  d.pins = [...new Set([...(d.exact ? [] : pinned), ...d.pins])].filter(id => !d.omit.includes(id))
  if (d.pins.length > 8) throw Error('一段游程最多安排 8 站，请分段游览。')
  let from = d.gate
  for (const id of d.pins) {
    if (!publicStop(park, id)) throw Error('仅可选择园内公开景点。')
    if (park.unavailable?.has(id)) throw Error(park.name(id) + '暂停接待，请换一站。')
    if (!park.route(from, [id], d.mode)) {
      throw Error(park.name(id) + '在当前路线偏好下无法到达，请调整站点或入口。')
    }
    from = nodeOf(park, id)
  }
  return d
}

function summary(plan) {
  const { d, rows, route, elapsed, slack, walkingMinutes, breakMinutes, finish, missed, guidance } = plan
  if (slack < 0) throw Error('到访指定景点约需 ' + elapsed + ' 分钟，请多留 ' + (-slack) + ' 分钟或减少站点。')
  const covered = d.interests.map(k => interests[k]).filter(t => !missed.includes(t))
  const title = covered.length ? covered.slice(0, 2).join(' · ') : rows[0].title + '之旅'
  const reason = guidance + (missed.length ? '本次未排入' + missed.join('、') + '。' : '')
  return {
    title, reason, gate: d.gate, mode: d.mode, stops: route.stops, rows, elapsed, slack,
    walkingMinutes, breakMinutes, meters: route.meters, finish, missed, start: d.start,
    profile: d.profile, people: d.people, minutes: d.minutes, interests: d.interests,
    alternative: null
  }
}

export function recommend(park, preferences = {}) {
  const demand = preferencesFor(park, preferences)
  const [primary, shorter] = recommendations(park, demand)
  const trip = summary(primary)
  if (shorter) trip.alternative = summary(shorter)
  return trip
}
