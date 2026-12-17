// Shared opt-in proxy for syncing study-tour routes from yanxue-pricing-lab.
// Invoked ONLY when a user clicks "同步研学平台" — never called on page load.

export async function handleYanxueSync(reqUrl, res) {
  const baseRaw = reqUrl.searchParams.get('base') || 'https://yanxue-pricing-lab.pages.dev'
  let base
  try {
    base = new URL(baseRaw)
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' })
    return res.end(JSON.stringify({ ok: false, message: '研学平台地址格式无效' }))
  }
  const isLoopback = ['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)
  if (base.protocol !== 'https:' && !(base.protocol === 'http:' && isLoopback)) {
    res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' })
    return res.end(JSON.stringify({ ok: false, message: '远程研学平台仅支持 HTTPS 地址' }))
  }
  const origin = base.origin
  const endpoints = [
    ['parkMap', '/api/ai-knowledge/park-map'],
    ['templates', '/api/ai-knowledge/route-templates'],
    ['planner', '/api/ai-planner'],
    ['calendar', '/api/learning-calendar'],
  ]
  const out = {
    ok: true,
    origin,
    syncedAt: new Date().toISOString(),
    authRequired: false,
    parkMap: null,
    templates: [],
    plans: [],
    calendarEvents: [],
  }
  let anyReachable = false
  await Promise.all(
    endpoints.map(async ([key, path]) => {
      try {
        const r = await fetch(origin + path, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(7000),
        })
        anyReachable = true
        if (r.status === 401 || r.status === 403) {
          out.authRequired = true
          return
        }
        if (!r.ok) return
        const data = await r.json().catch(() => null)
        if (!data) return
        if (key === 'parkMap' && data.parkMap) out.parkMap = data.parkMap
        else if (key === 'templates' && Array.isArray(data.templates)) out.templates = data.templates
        else if (key === 'planner' && Array.isArray(data.plans)) out.plans = data.plans
        else if (key === 'calendar' && Array.isArray(data.events)) out.calendarEvents = data.events
      } catch {
        // Ignore single endpoint failure
      }
    }),
  )
  if (!anyReachable) {
    res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' })
    return res.end(JSON.stringify({ ok: false, message: '无法连接研学平台，请检查网络或直接粘贴路线 JSON 导入' }))
  }
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  return res.end(JSON.stringify(out))
}
