import * as T from 'three'
import { Walk } from './walk.js'
import { Layers } from './layers.js'
import { modes, normalizeMode } from './spatial.mjs'
import { presets } from './engine.js'
import { preferences, dispatch, Soundscape } from './services.js'

const $ = (id) => document.getElementById(id),
  V = T.Vector3
const money = (a, b = a) => '¥' + a + (a === b ? '' : ' – ' + b)
const btn = (action, text, css = '') => `<button class="${css}" data-action="${action}">${text}</button>`
const badge = (text, type = '') => `<small class="tag ${type}">${text}</small>`
const row = (a, b) => `<div class="row"><span>${a}</span><strong>${b}</strong></div>`
const stamp = badge('空间测算'),
  demoTag = badge('演示模拟态', 'warn'),
  verified = badge('2024-2026公开核验')
const examples = [
  '两大一小带5岁娃，预算150元以内，玩3小时，推婴儿车不想走回头路',
  '两位长者已入园，清凉林荫避雨，2小时',
  '一大一小，儿童免票，100元玩3小时，推婴儿车去牛岛、豆腐坊',
  '研学半天，想参观传统工坊和永联美术馆',
]
// Scene cameras use mesh coordinates. Walking still starts at a validated graph node.
const parkViews = [
  {id:'theatre', poi:'S09', name:'永联戏楼', eye:[97,10,-64], look:[113.4,4,-83.7], fov:48},
  {id:'water', poi:'W07', name:'水上乐园 · 海浪池', eye:[192,36,-110], look:[230.64,1.14,-165.52], fov:47},
]
const townViews = [
  {
    id: 'TOWN_PANORAMA',
    name: '园镇联动 · 永联小镇航拍全景',
    eye: [-110, 248, -155],
    look: [-500, 12, -310],
    fov: 50,
  },
  {
    id: 'TOWN_ROUNDABOUT_MALL',
    name: '永联小镇 · 环岛雕塑与商业综合体',
    eye: [-215, 118, 68],
    look: [-525, 14, -270],
    fov: 46,
  },
  {
    id: 'TOWN_GOLDEN_FINGER_PLAZA',
    name: '金手指广场 · 中国农耕村与议事厅',
    eye: [-492, 24, -662],
    look: [-552, 4, -502],
    fov: 48,
  },
  {
    id: 'TOWN_GOLDEN_FINGER_HERO',
    name: '金手指雕塑与音乐喷泉近景',
    eye: [-549.2, 2.35, -509.8],
    look: [-557.2, 5.5, -487.5],
    fov: 46,
  },
  {
    id: 'TOWN_COMMERCIAL_STREET',
    name: '永联风情商业街与江南洋房',
    eye: [-418, 28, -84],
    look: [-645, 9, -162],
    fov: 48,
  },
  {
    id: 'TOWN_YONGGANG_WATERFRONT',
    name: '水世界 · 六干河双拱桥与永钢水岸',
    eye: [125, 115, 25],
    look: [375, 12, -385],
    fov: 48,
  },
]
const icons = {
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  mute: 'M11 4L6 9H3v6h3l5 5zM16 10l5 5m0-5-5 5',
  sound: 'M11 4L6 9H3v6h3l5 5zM15 8q4 4 0 8m3-11q7 7 0 14',
  clean: 'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
  walk: 'M14 3a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 1 1 3.6 0M5 13l2-4 5-2 3 4 4 1m-7-5-2 7 5 3 1 5m-6-8-1 4-4 4',
  search: 'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0m-2 5 6 6',
  spark: 'M10 3q0 8 8 9-8 1-8 9-1-8-8-9 7-1 8-9m9-1v6m-3-3h6M19 16v5m-2.5-2.5h5',
  craft: 'M2 9q5 1 10-6 4 6 10 6M4 10h16M6 10v10m12-10v10M3 20h18M10 20v-6h4v6',
  play: 'M9 7v10l8-5zM22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
}
const icon = (name) => `<svg viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`
const vec = (a) => new V(...a)
function clearToast() {
  clearTimeout(toast.timer)
  $('toast').hidden = true
  $('toast').textContent = ''
}
function toast(text) {
  $('toast').textContent = text
  $('toast').hidden = false
  clearTimeout(toast.timer)
  toast.timer = setTimeout(() => ($('toast').hidden = true), 3350)
}

export class App {
  constructor(engine) {
    this.engine = engine
    this.park = engine.park
    this.audio = new Soundscape(this.park)
    this.layers = new Layers(engine)
    this.walk = new Walk(engine, this.layers, toast)
    this.role = 'C'
    this.clean = false
    this.mode = 'balanced'
    this.drawer = ''
    this.plan = null
    this.stagger = false
    this.counts = [0, 0, 0, 0]
    this.hotNodes = new Set(
      this.park.data.pois
        .filter((p) => p.is_public && p.tags.includes('hot_zone'))
        .map((p) => p.nearest_nav_node),
    )
    this.coupon = false
    this.config = {}
    this.query = examples[0]
    this.generation = 0
    const drawer = $('drawer')
    this.updateScrollHint = () => {
      const hint = $('scrollHint')
      if (!hint) return
      hint.hidden = drawer.scrollHeight - drawer.clientHeight - drawer.scrollTop <= 2
    }
    drawer.addEventListener('scroll', this.updateScrollHint, { passive: true })
    this.drawerResize = new ResizeObserver(this.updateScrollHint)
    this.walk.arrive = (id, crossed) => {
      if (this.role === 'C' && crossed && this.park.pois[id]?.group === '作坊区') this.counts[2] = 1
      if (this.journal){this.journal.reached(id);return true}
      if (this.park.rooms[id]) {
        this.select = id
        this.craft(id)
      }
    }
    for (const i of document.querySelectorAll('[data-icon]')) i.innerHTML = icon(i.dataset.icon)
    $('weatherList').innerHTML = Object.entries(presets)
      .map(([id, p]) => btn('weather:' + id, p[0]))
      .join('')
    $('ui').addEventListener('click', (ev) => {
      const button = ev.target.closest('[data-action]')
      if (button) this.click(...button.dataset.action.split(':'))
    })
    addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !this.journal) {
        this.setClean(!this.clean)
        document.activeElement.blur()
      }
      if (ev.key === 'Enter' && ev.target.id === 'query' && !ev.shiftKey && !ev.isComposing) {
        ev.preventDefault()
        this.click('solve')
      }
    })
    $('park').addEventListener('pointerdown', () => ($('weatherList').hidden = true))
    this.labels = engine.park.data.pois.map((p) => {
      const b = document.createElement('button')
      b.className = 'pin'
      b.innerHTML = `<span>${this.park.name(p.id)}</span><em></em>`
      b.hidden = true
      b.dataset.action = 'poi:' + p.id
      $('pins').append(b)
      return {
        b,
        p,
        point: vec(p.three_pos),
        score: [
          'A04',
          'F03',
          'S01',
          'W04',
          'P15',
          'F01',
          'S02',
          'G06',
          'A15',
          'P08',
          'F06',
          'S09',
        ].indexOf(p.id),
      }
    })
    this.sync()
  }
  sync() {
    for (const b of document.querySelectorAll(
      'header [data-action],.views [data-action],#weatherList button',
    )) {
      b.classList.toggle(
        'active',
        ['role:' + this.role, 'view:' + this.walk.mode, 'weather:' + this.engine.weather].includes(
          b.dataset.action,
        ),
      )
    }
    $('weatherName').textContent = presets[this.engine.weather][0]
    $('pad').hidden = this.walk.mode !== 'fp'
  }
  open(id, title, content, tag = '') {
    clearToast()
    this.drawerResize.disconnect()
    this.layers.marker.visible = false
    this.drawer = id
    const d = $('drawer')
    d.dataset.panel = id
    d.hidden = false
    d.innerHTML = `<div class="heading"><h2>${title}</h2>${tag}${btn('close', '×', 'close')}</div>${content}`
    d.scrollTop = 0
    document.body.classList.add('panel')
  }
  close() {
    this.generation++
    this.drawerResize.disconnect()
    $('drawer').hidden = true
    this.drawer = ''
    this.layers.marker.visible = false
    document.body.classList.remove('panel')
  }
  setClean(v) {
    this.clean = !!v
    $('ui').hidden = this.clean
    this.layers.marker.visible = false
    this.layers.tick(this.walk, this.clean)
    return this.clean
  }
  search() {
    const groups = [...new Set(this.park.data.pois.map((p) => p.group))]
    this.open(
      'search',
      '寻一处风景',
      `<input id="term" placeholder="景点名、编号或区域" autocomplete="off">
      <div class="chips">${['全部', ...groups].map((g, i) => btn('group:' + i, g)).join('')}</div><div id="matches"></div>`,
      badge('106 处'),
    )
    this.groups = groups
    this.group = 0
    $('term').oninput = () => this.filter()
    this.filter()
    $('term').focus()
  }
  filter() {
    const q = $('term').value.toLowerCase().trim()
    const matches = this.park.data.pois.filter(
      (p) =>
        (!this.group || p.group === this.groups[this.group - 1]) &&
        (p.id + p.name + p.group + this.park.name(p.id)).toLowerCase().includes(q),
    )
    for (const [i, b] of document.querySelectorAll('.chips button').entries())
      b.classList.toggle('active', i === this.group)
    $('matches').innerHTML =
      matches
        .map((p) =>
          btn(
            'poi:' + p.id,
            `<small>${p.id}</small> ${this.park.name(p.id)} <em>${p.is_public ? (p.price_min ? '¥' + p.price_min + ' 起' : '含门票') : '非游览区'}　›</em>`,
            'list',
          ),
        )
        .join('') || '<p>没有匹配点位，请更换关键词。</p>'
  }
  boundary(p) {
    const alt = this.park.alternative(p)
    this.open(
      'boundary',
      p.name,
      `<p>为保证园区作业与游客安全，此处暂不对外开放。附近可参观${this.park.name(alt.id)}。</p>${btn('go:' + alt.id, '导航前往 · ' + this.park.name(alt.id), 'primary full')}`,
      badge('非游览区', 'warn'),
    )
    toast('这里是园务工作区，欢迎前往附近开放景点')
    return false
  }
  routing(stops) {
    const routes = Object.keys(modes).map((m) => this.walk.route(stops, m))
    const route = routes[Object.keys(modes).indexOf(this.mode)]
    this.previewRoute = route
    const delta = (r) => Math.round(r.meters - (routes[0]?.meters ?? r.meters))
    const labels = ['均衡推荐', '婴儿车 / 长者平坡无障碍', '清凉林荫 / 室内避晒避雨']
    const list = routes
      .map((r, i) =>
        btn(
          'mode:' + Object.keys(modes)[i],
          `<b>${labels[i]}</b><small>${r ? Math.round(r.meters) + ' m　' + (delta(r) > 0 ? '+' : '') + delta(r) + ' m　' + r.maxSlope + '°　' + r.shade + '% 遮荫' : '当前不可达'}</small>`,
          'option ' + (this.mode === Object.keys(modes)[i] ? 'active' : ''),
        ),
      )
      .join('')
    if (!route)
      return list + '<p>无法按此通行条件抵达，请更换路线或入口。</p>'
    const samples = (this.samples = this.engine.ground.profile(route))
    const area = samples
      .map(({ p, meters }) =>
        [8 + (meters / (route.meters || 1)) * 306, 62 - Math.max(0, p.y) * 11.5].join(','),
      )
      .join(' ')
    const shade = samples
      .map(({ meters, shade }, i) =>
        i
          ? `<rect x="${8 + (306 * samples[i - 1].meters) / route.meters}" y="67" height="6" width="${0.1 + (306 * (meters - samples[i - 1].meters)) / route.meters}" fill="#287561" opacity="${shade}"/>`
          : '',
      )
      .join('')
    const chart = route.edges.length
      ? `<svg id="profile" viewBox="0 0 330 82" role="img" aria-label="路线海拔及遮荫剖面">
      <path d="M8 61H314l9-6M8 38H314M8 15H314" fill="none" stroke="#a4b8aa" stroke-width=".6" stroke-dasharray="3 3"/>
      <polygon points="8,62 ${area} 314,62" fill="#91beaf" opacity=".48"/>
      <polyline points="${area}" transform="translate(3 -4)" fill="none" stroke="#77a299" stroke-width="1"/>
      <polyline points="${area}" fill="none" stroke="#166052" stroke-width="2"/>${shade}</svg>
      <div class="hint" id="cursor">沿图移动查看距离、高程、路段最大坡度与遮荫</div>`
      : '<p>已在最近通行节点附近。</p>'
    const [white, wood] = this.park.data.bridges
    return `<h3>路线对比 ${stamp}</h3>${route.warnings.map((w) => `<p class="warn">${w}</p>`).join('')}<p class="hint">相对均衡线增减 · 最大坡度 · 日照与树冠估算</p>${list}${chart}
      <p class="hint">白拱桥 ${white.max_slope_deg}° 有台阶，推车优先走 ${wood.max_slope_deg}° 木栈桥。实际开放与无障碍条件以现场为准。</p>`
  }
  bindProfile() {
    const chart = $('profile')
    if (!chart) return
    chart.onpointermove = (e) => {
      const rect = chart.getBoundingClientRect(),
        dist = ((((e.clientX - rect.left) / rect.width) * 330 - 8) / 306) * this.previewRoute.meters
      const s = this.samples.find((s) => s.meters >= dist) ?? this.samples.at(-1)
      this.layers.marker.position.copy(s.p)
      this.layers.marker.position.y += 1
      this.layers.marker.visible = true
      $('cursor').textContent =
        `${s.meters.toFixed(0)} m　高程 ${s.p.y.toFixed(2)} m　${s.slope}°　遮荫 ${Math.round(s.shade * 100)}%`
    }
    chart.onpointerleave = () => (this.layers.marker.visible = false)
  }
  poi(id) {
    const p = this.park.pois[id]
    if (!p) return false
    if (!p.is_public) return this.boundary(p)
    if (this.role === 'C' && p.tags.includes('hot_zone')) this.counts[0] = 1
    this.select = id
    const tier = p.verification_tier.startsWith('aerial') ? '航拍与总图校准' : '导览图定位 · 待现场复核'
    this.open(
      'poi',
      this.park.name(id),
      `<p>${badge(id + ' · ' + p.group)} ${badge(tier)}</p>
    ${row('建议停留', p.stay_min + ' 分钟')}<p>${p.price_note}</p>
    <p class="hint">${verified} 官方与主流 OTA 交叉核验，单项价格仅供参考。</p>
    ${this.park.rooms[id] ? btn('craft:' + id, '非遗工坊步入预览 →', 'full') : ''}
    <div class="actions">${btn('go:' + id, '导航前往', 'primary')}${btn('jump:' + id, '立即前往（安全落点）')}</div>
    <p class="hint">落点 · ${this.park.name(p.nearest_nav_node)}${p.snap_dist_m ? '，距图标约 ' + p.snap_dist_m + ' m' : ''}</p>
    ${this.routing([id])}${btn('preview', '俯瞰路线', 'full')}`,
    )
    this.bindProfile()
    return true
  }
  craft(id) {
    if (!id) {
      this.open(
        'craft',
        '非遗工坊步入预览',
        `<p>穿过临水作坊街，进门看看手艺。</p>${Object.values(this.park.rooms)
          .map((r, i) =>
            btn(
              'craft:' + r.id,
              `<small>零${i ? '二' : '一'}　/　${r.id}</small><h2>${r.name}　→</h2><p>${r.subtitle.split(' · ')[0]}</p>`,
              'feature',
            ),
          )
          .join('')}`,
      )
      return
    }
    const r = this.park.rooms[id]
    this.select = id
    this.open(
      'room',
      r.name,
      `<p>${r.subtitle}</p>
    ${btn('enter:' + id, '步入室内 · 实景预览', 'primary full')}
    <h3>匠心器物</h3><div class="chips">${r.highlights.map((s, i) => btn('hot:' + i, s.split(/[与、（]/)[0])).join('')}</div>
    <p id="hotspot">轻点器物，近看传统手艺。</p>
    <h3>体验价目 ${badge('参考价 · 以现场为准')}</h3>${r.menu_items.map((m) => row(m.name, money(m.price_cny))).join('')}
    ${this.coupon ? `<p>${demoTag} 跨桥体验优享 · 已领券</p>${btn('redeem', '模拟到店核销', 'full')}` : ''}
    <div class="actions">${btn('go:' + id, '导航前往', 'primary')}${btn('jump:' + id, '立即前往（安全落点）')}</div>
    ${btn('poi:' + id, '查看路线与坡度', 'full')}`,
    )
  }
  ai() {
    this.open(
      'ai',
      'AI 行程规划',
      `<details id="request" open><summary>调整出游需求</summary>
    <p class="hint">说说同行人数、可用时间、预算和出行偏好。</p>
    <textarea rows="3" id="query" maxlength="600"></textarea>
    <div class="chips">${['亲子推车', '长者避晒', '百元亲子', '半日研学'].map((s, i) => btn('sample:' + i, s)).join('')}</div>
    ${btn('solve', '规划我的行程　→', 'primary full')}
    <details><summary>可选 · 本地或云端模型</summary><p class="hint">留空即离线。配置后仅在点击规划时向指定服务发送需求与公共景点清单，密钥仅保留在当前页面内存。接口需允许浏览器跨域。</p>
    <input id="endpoint" placeholder="OpenAI 兼容接口地址（以 /v1 结尾）"><input id="model" placeholder="模型名"><input id="key" type="password" autocomplete="off" placeholder="API Key（按需）"></details>
    </details><div id="result"></div>
    <div id="scrollHint" hidden aria-hidden="true"><span>↓ 下滑查看分项账单与坡度剖面</span></div>`,
      badge('空间智能'),
    )
    $('query').value = this.query
    for (const k of ['endpoint', 'key', 'model']) $(k).value = this.config[k] || ''
  }
  solve(text, preferred = [], source = '本地求解') {
    this.query = text
    this.previewRoute = null
    this.layers.clear()
    const p = (this.plan = this.park.plan(text, this.walk.start, preferred, this.walk.pos))
    this.mode = p.intent.mode
    this.ai()
    this.displayPlan(source)
    if (p.route) {
      this.drawPreview(p.route)
      this.walk.overview(p.route)
    }
    return p
  }
  drawPreview(route) {
    if (!route) return
    this.layers.clear()
    this.layers.draw(this.engine.ground.profile(route))
  }
  displayPlan(source = '本地求解') {
    clearToast()
    const p = this.plan,
      t = this.park.data.freshness_verified_policy.main_ticket
    const result = $('result')
    const chart = p.route ? this.routing(p.stops) : ''
    $('request').open = !p.route
    result.innerHTML = `<h3>${p.intent.adults} 大 ${p.intent.children} 小　${p.time} 分钟　${badge(source + ' ' + p.solverMs + ' ms')}</h3>
    ${row('合计预估', money(p.costMin, p.costMax))}
    ${p.conditional ? badge('有条件满足预算 · 需确认儿童减免', 'warn') : ''}
    ${p.route ? btn('startPlan', '开始第一人称领航', 'full primary') : ''}
    ${p.warnings.map((w) => `<p class="warn">${w}</p>`).join('')}
    ${p.route ? row('林荫 / 廊棚覆盖率', p.route.shade + '%　·　最大坡度 ' + p.route.maxSlope + '°') : ''}
    <h3>分项账单</h3>
    ${row(p.intent.ticketed ? '已入园 · 不重复计费' : '大门票预留', money(p.gateMin, p.gateMax))}
    <details><summary>大门票政策 ${verified}</summary>
    <p class="hint">成人票 ¥${t.adult_official_cny}，线上参考 ¥${t.adult_online_ref_cny}，优惠票 ¥${t.discount_cny}。${t.free_policy}。${this.park.data.freshness_verified_policy.opening_hours}</p></details>
    ${p.route ? '<h3>行程与项目费用</h3>' : ''}
    ${p.items.map((i) => row(i.name + ' · ' + i.stay + ' 分', i.max ? money(i.min, i.max) : '¥0 含票免费')).join('')}
    <h3>自选二消参考区间 · 不计入合计</h3>
    ${
      p.items
        .filter((i) => i.optional)
        .map((i) => row(i.name, money(0, i.optional) + ' / 份'))
        .join('') || '<p>所选行程无额外选购项目</p>'
    }
    ${chart}`
    this.bindProfile()
    $('drawer').scrollTop = 0
    if (p.route) {
      for (const el of [$('drawer'), $('request'), result]) this.drawerResize.observe(el)
      this.updateScrollHint()
    }
  }
  async ask() {
    const text = $('query').value.trim()
    if (!text) return toast('请先写下出游需求')
    for (const k of ['endpoint', 'model', 'key']) this.config[k] = $(k).value.trim()
    const version = ++this.generation
    this.solve(text)
    if (!this.config.endpoint || !this.config.model) return
    try {
      const ids = await preferences(this.config, text, this.park)
      if (version === this.generation && this.drawer === 'ai' && $('query').value === text)
        this.solve(text, ids, '模型偏好 + 本地求解')
    } catch {
      if (version === this.generation) toast('模型暂不可用，已使用本地规划')
    }
  }
  setRole(role) {
    if (!['B', 'C'].includes(role)) return false
    this.role = role
    this.walk.ops = role === 'B'
    document.querySelector('footer').hidden = this.walk.ops
    $('opsStatus').hidden = !this.walk.ops
    clearToast()
    if (this.walk.ops) {
      this.walk.demo = 0
      this.walk.autowalk = false
      $('nav').hidden = true
      this.ops()
      this.walk.operations()
    } else {
      this.close()
      this.layers.clear()
      if (this.walk.mission) this.drawPreview(this.walk.mission.route)
      if (this.coupon) toast('作坊街体验优享已送达 · 点击非遗工坊查看')
    }
    this.sync()
    return true
  }
  bridge(id, value) {
    if (!this.park.setClosed(id, value)) return false
    if (this.walk.mission) this.walk.reroute()
    if (this.role === 'B') this.ops()
    else if (this.drawer === 'poi') this.poi(this.select)
    else if (this.drawer === 'ai' && this.plan) this.solve(this.query)
    return true
  }
  ops() {
    const p = this.park,
      closed = p.closed.has(p.data.bridges[0].id)
    const sim = (this.sim = dispatch(p, this.stagger))
    this.layers.clear()
    $('opsStatus').textContent = '研学调度 · ' + (sim?.status ?? '路线中断，请恢复通行')
    $('opsStatus').classList.toggle('alert', !sim?.executable)
    if (!sim) {
      this.open(
        'ops',
        '运营调度',
        '<p>当前道路封闭，研学路线不可通行。</p>' + btn('restore', '恢复开放', 'primary full'),
        demoTag,
      )
      return
    }
    const routes = [...new Set(sim.after.map((a) => a.route))]
    routes.forEach((route, i) =>
      this.layers.draw(this.engine.ground.profile(route), i ? 0xfccb68 : 0x00e7c2, i > 0),
    )
    this.layers.dispatch(sim)
    this.layers.loads(
      Object.fromEntries([
        ...sim.bridges.map((b) => [b.id + '_CROWN', b.after / b.capacity_warn]),
        ['A04', this.coupon ? 0.67 : 1.12],
        ['S01', this.coupon ? 0.65 : 0.23],
      ]),
    )
    const [white, wood] = p.data.bridges
    const bars = sim.bridges
      .map((b) => {
        const name = b.id === wood.id ? '跨河木栈桥' : b.name
        const over = b.after > b.capacity_warn
        const status = p.closed.has(b.id) ? '维护' : over ? '超限' : '正常'
        return `<div class="span-load">
        ${row(name + ' ' + badge(status, over ? 'warn' : ''), b.before + ' → ' + b.after + ' / ' + b.capacity_warn)}
        <div class="bars"><i style="width:${b.before / 3}%"></i><i style="width:${b.after / 3}%;background:${over ? '#bb5e34' : '#126b58'}"></i><b style="left:${b.capacity_warn / 3}%"></b></div></div>`
      })
      .join('')
    const compare =
      row('封桥前常规线', '经白拱桥 · ' + white.max_slope_deg + '° 陡阶') +
      (routes[0].bridges.includes(wood.id)
        ? row('改道后平坡线', '经跨河木栈桥 · ' + wood.max_slope_deg + '° 平坡')
        : '') +
      `<p class="hint">常规 ${Math.round(sim.before.meters)} m　当前 ${routes.map((r, i) => (this.stagger ? (i ? '戏楼 ' : '引桥 ') : '') + Math.round(r.meters) + ' m').join(' / ')}，全程最大坡度 ${Math.max(...routes.map((r) => r.maxSlope))}°</p>`
    const timeline = sim.after
      .map(({ lane, delay }, i) => `<div>${i + 1} 班<br><b>+${delay}′</b><br>${lane}</div>`)
      .join('')
    const funnel = ['热门区触达', '室内实景预览', '跨桥导流成行', '到店核销转化']
      .map((s, i) => row(s, this.counts[i] + ' 人'))
      .join('')
    this.open(
      'ops',
      '智慧运营沙盘',
      `
      <div class="heat-key">园区热力 <span class="legend"></span> 疏 → 密 <span>摩天轮 · ${this.coupon ? '引流中' : '排队预警'}</span></div>
      ${btn('closure', closed ? '恢复白拱桥通行' : '模拟白拱桥拥堵 / 临时维护改道', 'primary full')}
      ${btn('school', this.stagger ? '恢复六班同时出发' : '300人研学6班错峰动线推演', 'full')}
      <p class="${sim.executable ? 'safe' : 'warn'}">${sim.status}</p>
      <h3>北门 → 牛岛 → 豆腐坊 ${stamp}</h3>${compare}
      <div class="timeline">${timeline}</div>
      <div class="row">班级推演 <b id="simulation-time"></b></div>
      <h3>桥面峰值 <small>常规同发 → 当前 / 预警人数</small></h3>
      ${bars}
      <p class="hint">每班 50 人，队速 1.05 m/s，尾队 42 秒。分段统计同时在桥人数，错峰间隔 5 分钟。</p>
      <h3>跨桥定向引流 ${badge('本页访客去重')}</h3>
      ${btn('coupon', this.coupon ? '已发放 · 查看工坊' : '向热门区游客发放作坊体验券', 'primary full')}
      <div class="funnel">${funnel}</div>
      <p class="hint">热力、队列、核销均为模拟，跨桥抵达作坊后计入成行。</p>`,
      demoTag,
    )
  }
  focusedView() {
    if (this.walk.mode !== 'god' || this.walk.ops || this.walk.flight) return null
    const point = this.walk.controls.target
    return parkViews.find(v => v.poi === this.select &&
      Math.hypot(point.x - v.look[0], point.z - v.look[2]) < 4 &&
      this.engine.camera.position.distanceTo(point) < (v.id === 'water' ? 130 : 64))
  }
  sceneView(id, instant = false) {
    const spot = parkViews.find(v => v.id === id)
    const view = id === 'plaza' ? townViews.find(v => v.id === 'TOWN_GOLDEN_FINGER_PLAZA') : spot
    if (!view || this.walk.ops) return false
    this.close()
    this.walk.demo = 0
    this.walk.autowalk = false
    this.select = spot?.poi
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const eye = vec(view.eye)
    const look = vec(view.look)
    if (this.engine.camera.aspect < 0.82) eye.sub(look).multiplyScalar(1.35).add(look)
    this.walk.fly(eye, look, view.fov, instant || reduced || this.engine.lite ? 0 : 1.45)
    this.sync()
    if (!instant) toast(view.name)
    return true
  }
  demos() {
    this.open(
      'demos',
      '切换场景',
      `<div class="chips">${btn('home','全园鸟瞰')}${btn('scene:plaza','金手指广场')}</div>
      ${parkViews.map(v => btn('scene:' + v.id, v.name + '　→', 'full')).join('')}
      <p class="hint">选择视角查看模型。点景点标记可打开步行路线。</p>
      <h3>游园演示</h3>${['亲子行程与路线领航','走进传统豆腐坊','桥梁客流与路线调整'].map((s, i) => btn('demo:' + (i + 1), s, 'full')).join('')}
      <h3>永联小镇联动视点</h3>${townViews.map((v, i) => btn('town:' + i, v.name, 'list')).join('')}
      <h3>园区观察视角</h3>${this.park.data.benchmark_cameras.map((c, i) => btn('camera:' + i, c.name.split('（')[0], 'list')).join('')}`,
    )
  }
  flyToTownView(index, instant = false) {
    const v = townViews[+index]
    if (!v) return false
    this.close()
    this.walk.demo = 0
    if (instant) this.walk.pose(v.eye, v.look, v.fov)
    else this.walk.fly(vec(v.eye), vec(v.look), v.fov, 1.65)
    toast('切换至 · ' + v.name)
    return true
  }
  enter(id, demo = false) {
    const { walk: w, park } = this
    const reduced=this.journal&&matchMedia('(prefers-reduced-motion: reduce)').matches
    this.select = id
    const room = park.rooms[id],
      end = vec(room.three_pos),
      doorNode = park.nodes[park.adj[park.pois[id].nearest_nav_node][0].to]
    const door = w.ground.landing(doorNode)
    if (!door) return toast('门前暂无安全落点，请先查看路线')
    const start = id === 'S01' ? 'SUNSHINE_LAWN_SE' : 'WORKSHOP_ART'
    const route = park.route(start, [id])
    if (!route) return toast('通道维护中，暂时无法预览')
    this.drawPreview(route)
    const dir = end.clone().sub(door).setY(0).normalize()
    const eye = door.clone().add(new V(0, w.fpHeight, 0)),
      look = eye.clone().addScaledVector(dir, 6)
    const approach = () => {
      w.fly(eye, look, 61, reduced?0:2.65, () => {
        const landing = w.ground.landing(park.nodes[park.pois[id].nearest_nav_node])
        if (!landing || !w.ground.trace(door, landing)) {
          toast('门内通道受阻，请从安全点进入')
          w.demo = 0
          return
        }
        const viewpoint = landing.add(new V(0, w.fpHeight, 0)).addScaledVector(dir, -1)
        w.fly(
          viewpoint,
          viewpoint
            .clone()
            .addScaledVector(dir, 5)
            .add(new V(0, -0.38, 0)),
          62,
          reduced?0:4.25,
          () => {
            w.pose(
              viewpoint.toArray(),
              viewpoint
                .clone()
                .addScaledVector(dir, 5)
                .add(new V(0, -0.38, 0))
                .toArray(),
              62,
            )
            if (this.role === 'C') this.counts[1] = 1
            if(this.journal)this.journal.inRoom(id)
            else this.craft(id)
          },
        )
      })
    }
    this.close()
    w.demo = demo ? 2 : 'preview'
    const high = end
      .clone()
      .addScaledVector(dir, -51)
      .add(new V(0, 34, 0))
    if (demo) {
      this.engine.setWeather('sunset')
      w.fly(new V(0, 480, 62), new V(), 54, 1.35, () => w.fly(high, end, 47, 2.1, approach))
    } else w.fly(high, end, 47, reduced?0:1.5, approach)
  }
  hotspot(i) {
    const id = this.select,
      probe = this.engine.probes.find((p) => p.room.id === id)
    const eye = probe.center
      .clone()
      .addScaledVector(probe.dir, 1.25)
      .add(new V(0, 1.58, 0))
    const lateral = new V(probe.dir.z, 0, -probe.dir.x)
    const [x, z, y] = (
      this.engine.models.includes('park_workshops_indoors.glb')
        ? id === 'S01'
          ? [
              [-1.54, 0.606, 1.04],
              [-0.11, 4.19, 1.12],
              [2.89, 4.11, 1.28],
              [3.46, -1.07, 0.91],
              [0, 0.2, 3.65],
            ]
          : [
              [-5.64, 5.1, 1.52],
              [-1.94, 2.32, 1.5],
              [3.56, 1.48, 1],
              [3.17, -2.02, 2.98],
            ]
        : [
            [-1.9, id === 'S01' ? -1.65 : 4, 0.85],
            [2.9, 2, 1],
            [-3.1, 1, 1],
            [2.5, 0, 1],
            [0, 0.2, 3.65],
          ]
    )[i]
    const point = probe.center
      .clone()
      .addScaledVector(lateral, x)
      .addScaledVector(probe.dir, -z)
      .add(new V(0, y, 0))
    $('hotspot').textContent = probe.room.highlights[i].split('（')[0]
    this.walk.fly(eye, point, 46, 1.2, () => this.walk.pose(eye.toArray(), point.toArray(), 46))
  }
  demo(number) {
    if (![1, 2, 3].includes(+number)) return false
    const w = this.walk
    this.close()
    this.setClean(false)
    this.setRole(+number === 3 ? 'B' : 'C')
    if (+number === 1) {
      const p = this.solve(examples[2])
      if (!p.route) return false
      this.drawPreview(p.route)
      w.demo = 1
      w.overview(p.route, () => {
        this.close()
        w.follow(p.route)
      })
    } else if (+number === 2) this.enter('S01', true)
    else {
      const id = this.park.data.bridges[0].id
      this.stagger = false
      this.bridge(id, false)
      w.demo = 3
      w.operations(2.25, () => {
        this.coupon = true
        this.bridge(id, true)
        toast('白拱桥维护 · 已改走跨河木栈桥')
        w.operations(2.6, () => {
          this.stagger = true
          this.ops()
          w.demo = 0
        })
      })
    }
    return true
  }
  navigate(id, mode = this.mode) {
    const p = this.park.pois[id]
    if (!p) return false
    if (!p.is_public) return this.boundary(p)
    this.mode = normalizeMode(mode)
    const route = this.walk.route([id], this.mode)
    if (!route) {
      toast('没有符合条件的路线，请检查桥梁或更换入口')
      return false
    }
    this.close()
    if (!this.walk.follow(route)) return false
    return route
  }
  jump(id) {
    const p = this.park.pois[id]
    if (!p) return false
    if (!p.is_public) return this.boundary(p)
    this.close()
    return this.walk.teleport(p.nearest_nav_node)
  }
  async click(action, arg) {
    const w = this.walk,
      white = this.park.data.bridges[0].id
    if (action !== 'weather') $('weatherList').hidden = true
    if (action !== 'solve') this.generation++
    switch (action) {
      case 'close':
        this.close()
        break
      case 'ops':
        this.ops()
        break
      case 'role':
        this.setRole(arg)
        break
      case 'clean':
        this.setClean(true)
        break
      case 'audio': {
        const on = await this.audio.toggle()
        document.querySelector('[data-action="audio"] i').innerHTML = icon(on ? 'sound' : 'mute')
        break
      }
      case 'weather':
        if (arg) {
          this.engine.setWeather(arg)
          $('weatherList').hidden = true
          if (this.drawer === 'poi') this.poi(this.select)
          if (w.mission && w.mission.route.mode === 'shade') w.reroute()
        } else $('weatherList').hidden = !$('weatherList').hidden
        break
      case 'onsite':
        location.assign('./?onsite=1')
        break
      case 'scene':
        this.sceneView(arg)
        break
      case 'home':
        if (this.drawer === 'demos') this.close()
        this.select = undefined
        w.demo = 0
        if (w.ops) w.operations()
        else w.home()
        break
      case 'view':
        w.setView(arg)
        break
      case 'search':
        this.search()
        break
      case 'group':
        this.group = +arg
        this.filter()
        break
      case 'poi':
        if (w.ops) this.ops()
        else if(this.journal)this.journal.detail(arg)
        else this.poi(arg)
        break
      case 'craft':
        this.craft(arg)
        break
      case 'enter':
        this.enter(arg)
        break
      case 'hot':
        this.hotspot(+arg)
        break
      case 'jump':
        this.jump(arg)
        break
      case 'go':
        this.navigate(arg)
        break
      case 'mode':
        this.mode = arg
        if (this.drawer === 'poi') this.poi(this.select)
        else {
          const r = w.route(this.plan.stops, arg)
          if (r) {
            this.plan.route = r
            this.plan.time = r.walkMin + this.plan.items.reduce((t, i) => t + i.stay, 0)
          }
          this.displayPlan()
        }
        if (this.previewRoute) {
          this.drawPreview(this.previewRoute)
          w.overview(this.previewRoute)
        } else this.layers.clear()
        break
      case 'preview':
        if (this.previewRoute) {
          this.drawPreview(this.previewRoute)
          w.overview(this.previewRoute)
        }
        break
      case 'ai':
        this.ai()
        break
      case 'sample':
        this.solve(examples[+arg])
        break
      case 'solve':
        await this.ask()
        break
      case 'startPlan': {
        const r = w.route(this.plan.stops, this.mode)
        if (!r) {
          toast('当前路线不可通行')
          break
        }
        if (r.walkMin + this.plan.items.reduce((t, i) => t + i.stay, 0) > this.plan.intent.minutes) {
          toast('此路线超出时间预算，请缩短行程')
          break
        }
        this.close()
        w.follow(r)
        break
      }
      case 'demos':
        this.demos()
        break
      case 'demo':
        this.demo(+arg)
        break
      case 'camera': {
        const c = this.park.data.benchmark_cameras[+arg]
        w.pose(c.three_eye, c.three_look, c.fov_deg)
        this.close()
        break
      }
      case 'town':
        this.flyToTownView(+arg)
        break
      case 'school':
        this.stagger = !this.stagger
        this.ops()
        if (this.sim) w.operations()
        break
      case 'closure':
        this.bridge(white, !this.park.closed.has(white))
        if (this.sim) w.operations()
        break
      case 'restore':
        for (const id of this.park.closed) this.park.setClosed(id, false)
        this.ops()
        break
      case 'coupon':
        if (this.coupon) {
          this.setRole('C')
          this.craft('S01')
        } else {
          this.coupon = true
          this.ops()
          toast('演示体验券已送达游客端')
        }
        break
      case 'redeem':
        if (
          !this.coupon ||
          this.role !== 'C' ||
          this.engine.indoor !== this.select ||
          w.mode !== 'fp' ||
          w.flight
        ) {
          toast('请先导航或安全落点进店')
          break
        }
        this.counts[3] = 1
        this.coupon = false
        this.craft(this.select)
        toast('模拟核销完成')
        break
      case 'resume':
        if (w.reroute()) {
          w.autowalk = true
          w.setView('fp')
        }
        break
      case 'stop':
        w.stop()
        break
    }
    this.sync()
  }
  pins() {
    if(this.journal&&!this.walk.ops)return this.journal.pins()
    const { camera } = this.engine,
      w = this.walk
    const width = innerWidth,
      height = innerHeight
    const taken = [],
      active = new Set(),
      planned = this.plan?.stops ?? []
    if (w.mode === 'god' && camera.position.y > 6 && !w.still && w.demo !== 2) {
      const bounds = this.drawer ? $('drawer').getBoundingClientRect() : null
      const limit = Math.min(w.ops ? 5 : 9, Math.max(2, Math.floor((width * height) / 146000)))
      const list = []
      const focus = this.focusedView()
      for (const label of this.labels) {
        const { point, p, score } = label
        if (focus && p.id !== focus.poi) continue
        const pos = point.clone().project(camera)
        const x = Math.round(((pos.x + 1) * width) / 2),
          y = Math.round(((1 - pos.y) * height) / 2)
        if (pos.z >= 1 || pos.z < -1 || x < 96 || x > width - 108 || y < 159 || y > height - 100)
          continue
        if (bounds && x < bounds.right + 88 && y > bounds.top - 30 && y < bounds.bottom + 74) continue
        const dist = camera.position.distanceTo(point)
        if (score === -1 && dist > 205 && !planned.includes(p.id) && p.id !== this.select) continue
        const priority =
          (p.id === this.select ? -1000 : planned.includes(p.id) ? -500 : score < 0 ? 34 : score) * 9 +
          dist
        list.push({ x, y, label, priority })
      }
      for (const { x, y, label } of list.sort((a, b) => a.priority - b.priority)) {
        if (taken.some(([a, b]) => Math.abs(a - x) < 175 && Math.abs(b - y) < 98)) continue
        const { p, b } = label
        b.style.transform = `translate3d(${x}px,${y}px,0)`
        b.classList.toggle('focus', this.select === p.id || planned.includes(p.id))
        b.hidden = false
        active.add(b)
        taken.push([x, y])
        if (active.size >= limit) break
      }
    }
    for (const { b } of this.labels) if (!active.has(b)) b.hidden = true
  }
  tick(dt) {
    const w = this.walk
    w.tick(dt)
    this.engine.firstPerson = w.mode === 'fp' && !w.flight
    if (this.engine.firstPerson && !w.ops && !this.counts[0]) {
      const node = this.park.nodes[w.start]
      if (this.hotNodes.has(node.id) && w.pos.distanceToSquared(vec(node.three)) < 100)
        this.counts[0] = 1
    }
    this.layers.tick(w, this.clean)
    this.audio.tick(this.engine)
    if (this.clean) return
    this.engine.camera.updateMatrixWorld()
    this.pins()
    if (!this.engine.software && this.engine.frames % 6 !== 0) return
    this.sync()
    const m = w.mission
    const nav = $('nav')
    if(this.journal){nav.hidden=true;this.journal.showWalk(w);return}
    nav.hidden = !m || w.ops || this.drawer === 'ai'
    if (m) {
      const text = `${this.park.name(m.stops[0] || m.route.stops.at(-1))}　${Math.ceil(m.remaining)} m · ${Math.ceil(m.remaining / (m.route.mode === 'stroller' ? 62 : 78))} 分 · ${m.slope}°`
      if (nav.dataset.auto !== String(w.autowalk)) {
        nav.dataset.auto = String(w.autowalk)
        nav.innerHTML =
          '<span></span>' + (w.autowalk ? '' : btn('resume', '继续领航')) + btn('stop', '结束')
      }
      nav.firstChild.textContent = text
    }
    const fp = w.mode === 'fp'
    const hint = fp ? 'WASD 行走 · Shift 快步 · 拖动环顾' : '拖动环绕 · 右键平移 · 滚轮缩放'
    const target = w.controls.target
    let focusLabel = this.park.nearest(target.toArray()).label
    if (target.x < -318) {
      if (Math.hypot(target.x + 548, target.z + 510) < 120) focusLabel = '永联小镇 · 金手指广场与议事厅'
      else if (Math.hypot(target.x + 402, target.z + 75) < 115) focusLabel = '永联小镇 · 门户环岛与商业中心'
      else if (target.z > -280 && target.x < -460) focusLabel = '永联小镇 · 风情商业街与江南洋房'
      else focusLabel = '永联小镇 · 中心水系与现代天际线'
    } else if (target.z < -340 && target.x > 60) {
      focusLabel = '永钢水岸 · 六干河大桥与工业天际线'
    }
    focusLabel = this.focusedView()?.name ?? focusLabel
    const body = fp
      ? `<small>第一人称 · ${w.fpHeight} m</small><b>${this.park.name(w.start)}</b><small>${hint}</small>`
      : `<small>步行起点 · ${this.park.name(w.start)}</small><b>${focusLabel}</b><small>${hint}</small>`
    if ($('status').innerHTML !== body) $('status').innerHTML = body
    const dir = this.engine.camera.getWorldDirection(new V())
    $('compass').style.transform = `rotate(${Math.atan2(dir.x, -dir.z) * -1}rad)`
  }
  api() {
    const w = this.walk,
      e = this.engine
    return {
      getState: () => ({
        ready: true,
        viewMode: w.mode,
        role: this.role,
        position: w.pos.toArray(),
        eyeHeight: w.fpHeight,
        yaw: w.yaw,
        pitch: w.pitch,
        camera: {
          eye: e.camera.position.toArray(),
          look: e.camera.getWorldDirection(new V()).add(e.camera.position).toArray(),
          fov: e.camera.fov,
        },
        weather: e.weather,
        wetness: e.uniforms.uWetness.value,
        indoor: e.indoor,
        probeBlend: e.uniforms.uProbeBlend.value,
        node: w.start,
        autoWalking: w.autowalk,
        transitioning: !!w.flight,
        demo: w.demo,
        cleanUI: this.clean,
        route: w.mission?.route ?? null,
        remainingMeters: w.mission?.remaining ?? null,
        reroutes: w.mission?.reroutes ?? 0,
        closedBridges: [...this.park.closed],
        plan: this.plan,
        operations: this.role === 'B' ? this.sim?.bridges : null,
        operationStatus: this.role === 'B' ? this.sim?.status : null,
        executable: this.role === 'B' ? (this.sim?.executable ?? false) : null,
        funnel: [...this.counts],
        models: e.models,
        fallback: e.fallback,
      }),
      setViewMode: (mode) => w.setView(mode),
      setCameraPose: (eye, look, fov) => w.pose(eye, look, fov),
      showScene: (id, instant = true) => this.sceneView(id, instant),
      flyToTownView: (index, instant = true) => this.flyToTownView(index, instant),
      getTownViews: () => townViews,
      teleportToNode: (id) => w.teleport(id),
      teleportToPOI: (id) => this.jump(id),
      navigateToPOI: (id, mode) => this.navigate(id, mode),
      planWithAI: (text) => this.solve(text),
      setWeather: (id) => e.setWeather(id),
      setRole: (r) => this.setRole(r),
      setBridgeClosed: (id, closed) => this.bridge(id, closed),
      triggerDemo: (n) => this.demo(n),
      setCleanUI: (v) => this.setClean(v),
      auditNavigation: () => e.ground.audit(),
      getPerfMetrics: () => e.metrics(),
    }
  }
}
