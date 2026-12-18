import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Park} from '../src/spatial.mjs'
import {publicStop, stories} from '../src/tour.mjs'
import {parseYanxue} from '../src/yanxue-bridge.mjs'

const park = new Park(JSON.parse(readFileSync(new URL('../public/data/park_spatial_contract.json', import.meta.url))))
const parse = raw => parseYanxue(raw, park)
const demand = {
  audienceProfile: 'primary_low', audience: '小学三年级', peopleCount: 32,
  durationHours: 2.5, startTime: '9:00', planDirections: ['自然科普/生态探究', '非遗传承/文化手作'],
  prompt: '观察鸟类', specialConstraints: '带推车',
}
const plan = {
  docTitle: '湖畔研学', meta: {audience: '小学生', peopleCount: 30, totalDuration: '1 小时 30 分钟'},
  schedule: [
    {location: '北门主入口与游客中心', timeRange: '09:00-09:10', activityName: '签到'},
    {location: '天鹅湖', timeRange: '09:10-09:50', activityName: '辨认水鸟', goalAndContent: '内部说明'},
    {location: '传统豆腐坊', duration: '40分钟', activityName: '磨豆', supportNotes: '内部说明'},
  ],
  mapRouteMarkers: [{id: 'A04', x: 30, y: 50}], pricingEstimate: {secret: '内部说明'},
}
const flow = '1. 09:00-09:10【西门入口】签到（10分钟）\n2. 09:10-09:45【酒坊】识曲（35分钟）'

test('one demand, plan and saved record keep public itinerary fields only', () => {
  const expected = {...demand, startTime: '09:00'}
  assert.deepEqual(parse(demand).demand, expected)
  assert.deepEqual(parse({demand}).demand, expected)
  for (const raw of [
    plan, {plan}, {data: {plan}}, {records: [{plan}]}, {ok: true, plan, demand},
    {plan_json: JSON.stringify(plan), demand_json: JSON.stringify(demand), createdBy: '内部说明'},
  ]) {
    const result = parse(JSON.stringify(raw))
    assert.deepEqual(result.demand, raw.demand || raw.demand_json ? expected :
      {audience: '小学生', peopleCount: 30, durationHours: 1.5, startTime: '09:00'})
    assert.deepEqual(result.stops, ['P08', 'S01'])
    assert.equal(result.title, '湖畔研学')
    assert.equal(result.gate, 'GATE_NORTH')
    assert.deepEqual(result.schedule, [
      {id: 'P08', activityName: '辨认水鸟', minutes: 40}, {id: 'S01', activityName: '磨豆', minutes: 40},
    ])
    assert.doesNotMatch(JSON.stringify(result), /内部说明|A04|pricingEstimate/)
  }
})
test('all public IDs work, aliases are local and shared names require an exact ID', () => {
  for (const id of Object.keys(stories)) {
    assert.deepEqual(parse({schedule: [{location: id}]}).stops, [id])
  }
  const result = parse('北门 → 西门码头 → 粉条坊 → 花露酒坊 → 水上无动力设施 → 无动力设施 → F04')
  assert.deepEqual(result.stops, ['WEST_PIER_HUB', 'S03', 'S02', 'W03', 'F04'])
  assert.deepEqual(result.unmatched, ['无动力设施'])
  assert.match(result.warnings.join(' '), /同名/)
  assert.equal(result.gate, 'GATE_NORTH')
})
test('unknown IDs, nonpublic and uncertain locations stay unresolved even with valid-looking map coordinates', () => {
  const names = ['S07', 'P20', '排涝站', 'constructor', '__proto__', 'Z999', '西门以外的天鹅湖', '农耕体验区']
  const result = parse({schedule: names.map(location => ({location, activityName: '牛岛', id: 'F03', x: 1, y: 2}))})
  assert.deepEqual(result.unmatched, names)
  assert.deepEqual(result.stops, [])
  assert.equal(result.gate, undefined)
  assert.deepEqual(parse('Z99 豆腐坊').stops, [])
})
test('only first eight unique stops kept, with explicit notices for repeats, return and overflow', () => {
  const result = parse('西门 → A01 → A01 → A02 → A03 → A04 → A05 → A06 → A07 → A08 → A09 → 北门')
  assert.equal(result.stops.length, 8)
  assert.equal(result.gate, 'GATE_WEST')
  assert.deepEqual(result.schedule.map(row => row.id), result.stops)
  assert.ok(result.stops.every(id => publicStop(park, id)))
  for (const tag of ['8 站', '重复', '返程']) assert.ok(result.warnings.join(' ').includes(tag))
})
test('copied tabular text and time ranges never use notes to add places', () => {
  const table = '时间\t活动\t地点\t备注\n9:20—9:35\t观察\t牛岛\t稻田餐厅\n09:35-10:30\t参观\t美术馆\t北门'
  assert.deepEqual(parse(table).schedule, [
    {id: 'F03', activityName: '观察', minutes: 15}, {id: 'S08', activityName: '参观', minutes: 55},
  ])
  assert.deepEqual(parse('09:00-09:30 豆腐坊 做豆腐\n09:30-10:00 赏鸟 天鹅湖').stops, ['S01', 'P08'])
  assert.deepEqual(parse('1. 09:00-09:30【牛岛】观察（30分钟）').schedule, [{id:'F03', activityName:'观察', minutes:30}])
})
test('parent notice and calendar flow retain only the requested timeline', () => {
  const note = '🌾【出团通知】田园日\n📍 集合场地：北门 → 牛岛\n👥 研学团队：亲子（预计 28 人）\n\n⏰【精彩行程安排】\n' +
    flow + '\n\n⚠️【重要行前提醒】\n牛岛\n🎒【营地配备物资】\n豆腐坊'
  const result = parse(note)
  assert.equal(result.title, '田园日')
  assert.deepEqual(result.demand, {audience:'亲子', peopleCount:28, durationHours:0.75, startTime:'09:00'})
  for (const r of [result, parse(flow), parse({flow, place:'牛岛', people:0})]) {
    assert.deepEqual(r.stops, ['S02'])
    assert.equal(r.gate, 'GATE_WEST')
    assert.deepEqual(r.schedule, [{id:'S02', activityName:'识曲', minutes:35}])
  }
  assert.throws(() => parse(note + '\n' + note), /一场/)
})
test('browser copy with line breaks inside time and activity cells keeps columns aligned', () => {
  const table = '序号\t时段与时长\t环节内容与教学目标\t园区点位\t温馨提示\n' +
    '1\t09:00-09:30\n（30分钟）\t磨豆\n参观；制作\t豆腐坊\t牛岛\n' +
    '2\t09:30-10:00\n（30分钟）\t观鸟\n拍照\t天鹅湖\t稻田餐厅'
  const result = parse(table)
  assert.deepEqual(result.schedule, [
    {id:'S01', activityName:'磨豆', minutes:30}, {id:'P08', activityName:'观鸟', minutes:30},
  ])
  assert.equal(result.demand.durationHours, 1)
  assert.deepEqual(result.unmatched, [])
})
test('calendar pasted from a spreadsheet uses flow and rejects additional records', () => {
  const header = '活动名称\t人数\t场地\t流程安排\t备注说明\n'
  const row = '研学\t22\t北门\t' + flow.replace('\n', '；') + '\t农耕长廊'
  const result = parse(header + row)
  assert.equal(result.gate, 'GATE_WEST')
  assert.equal(result.demand.peopleCount, 22)
  assert.deepEqual(result.stops, ['S02'])
  assert.throws(() => parse(header + row + '\n' + row), /一场/)
})
test('single-activity CSV, escaped comma and newline in private notes', () => {
  const header = '"序号","开始时间与时长","活动名称","研学对象","人数","场地","流程安排","备注说明"'
  const row = '"1","09:00 - 09:45（45分钟）","田园日","亲子","20","牛岛","' +
    flow.replace('\n','；') + '","备注, 备选""天鹅湖""\n豆腐坊"'
  const result = parse('\ufeff' + header + '\r\n' + row)
  assert.equal(result.title, '田园日')
  assert.deepEqual(result.stops, ['S02'])
  assert.equal(result.demand.peopleCount, 20)
  assert.doesNotMatch(JSON.stringify(result), /天鹅湖|牛岛|豆腐坊/)
  assert.throws(() => parse(header + '\r\n' + row + '\r\n' + row), /一场/)
})
test('UTF-8 HTML Word, client and staff variants, plus calendar HTML worksheet', () => {
  for (const [heading, location] of [['环节内容与教学目标', '园区点位'], ['环节执行内容与目标', '落地场地']]) {
    const doc = '\ufeff<!DOCTYPE html><html><head><title>探究课</title></head><body><img src="https://example.invalid/map">' +
      '<table><thead><tr><th>序号</th><th>时段与时长</th><th>' + heading + '</th><th>' + location + '</th><th>备注</th></tr></thead>' +
      '<tbody><tr><td>1</td><td><span>9:00</span>-<span>09:50</span><br/>（<span>50</span>分钟）</td>' +
      '<td><div>识<span>3</span>种鸟</div><div>天鹅湖</div></td><td width="15%">百鸟园</td><td>牛岛</td></tr></tbody></table>' +
      '<table><tr><th>其他表</th></tr><tr><td>豆腐坊</td></tr></table></body></html>'
    const result = parse(doc)
    assert.deepEqual(result.schedule, [{id:'P15', activityName:'识3种鸟', minutes:50}])
    assert.equal(result.title, '探究课')
    assert.doesNotMatch(JSON.stringify(result), /牛岛|天鹅湖|豆腐坊|example/)
    assert.throws(() => parse(doc + doc), /一场/)
  }
  const xls = '<html><table><tr><th>活动主题</th><th>流程日程安排</th></tr><tr><td>研学</td><td>' +
    flow.replace('\n', '<br/>') + '</td></tr></table></html>'
  assert.deepEqual(parse(xls).stops, ['S02'])
})
test('contact and credential fields never become destination text, activity names or prompts', () => {
  const secret = '13800000000'
  const result = parse({plan:{docTitle:secret, schedule:[
    {location:'天鹅湖', activityName:secret}, {location:'a@example.invalid'},
  ]}, demand:{prompt:'联系人' + secret, specialConstraints:'sk-' + 'x'.repeat(24), peopleCount:secret}})
  assert.deepEqual(result.schedule, [{id:'P08'}])
  assert.deepEqual(result.demand, {})
  assert.doesNotMatch(JSON.stringify(result), /13800000000|example|sk-/)
})
test('malformed, oversized, mixed and binary imports fail with actionable errors', () => {
  for (const bad of ['', null, '{}', '[]', '{', {plan_json:'{'}, {schedule:42}, [plan,plan],
    {durationHours: {toString:null}}, {startTime: {toString:null}}, {peopleCount: {toString:null}},
    {plans:[plan,plan]}, {plan,plan_json:'{}'}, {events:[{flow},{flow}]}]) {
    assert.throws(() => parse(bad), /[\u4e00-\u9fa5]/)
  }
  assert.throws(() => parse('大'.repeat(1500000)), /4 MB/)
  assert.throws(() => parse('PK\x03\x04'), /复制行程表/)
  assert.throws(() => parse('\ufffd\ufffd\0'), /复制行程表/)
})
