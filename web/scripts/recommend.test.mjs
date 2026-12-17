import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/vr/site.json' with { type: 'json' }
import { PurePark, ARCH, DOORS } from '../src/pure/park.mjs'
import { recommend, profiles, interests, gates, modes } from '../src/pure/recommend.mjs'
import { validateTrip } from '../src/pure/trails.mjs'

test('native visitor and shorter options transfer to the 3DGS route and timeline', () => {
  const park = new PurePark(data)
  let count = 0
  for (const profile in profiles) for (const key in interests) {
    for (const gate in gates) for (const mode in modes) {
      const main = recommend(park, { profile, interests: [key], gate, mode, minutes: 120 })
      count++
      for (const trip of [main, main.alternative].filter(Boolean)) {
        assert.equal(trip.mode, mode)
        assert.equal(trip.gate, gate)
        const clean = validateTrip(park, trip)
        assert.deepEqual(clean.stops, trip.stops)
        assert.deepEqual(clean.rows, trip.rows.map(({ id, arrive, until }) => ({ id, arrive, until })))
        const route = park.itinerary(gate, clean.stops, mode)
        assert.deepEqual(route.stops, trip.stops)
        assert.equal(route.meters, trip.meters)
        assert.deepEqual(trip.missed, [])
        assert.ok(trip.elapsed <= 120)
        assert.equal(trip.elapsed, trip.rows.reduce((n, row) => n + row.stay + row.wait + row.walk, 0))
        if (mode === 'stroller') assert.ok(route.edges.every(e => e.stroller_ok))
      }
      if (main.alternative) assert.ok(main.alternative.meters < main.meters)
    }
  }
  assert.equal(count, 480)
})

test('spoken gate, route and duration override form defaults and end at outdoor workshop doors', () => {
  const park = new PurePark(data)
  const trip = recommend(park, { minutes: 240, gate: 'GATE_NORTH', text: '从西门出发，两个小时，只去豆腐坊和酒坊' })
  assert.equal(trip.gate, 'GATE_WEST')
  assert.equal(trip.minutes, 120)
  assert.deepEqual(trip.stops, ['S01', 'S02'])
  const route = park.itinerary(trip.gate, trip.stops, trip.mode)
  assert.ok(route.nodes.includes(DOORS.S01))
  assert.equal(route.nodes.at(-1), DOORS.S02)
})

test('closure updates take effect immediately and a named stop is never silently swapped', () => {
  const park = new PurePark(data)
  const prefs = { interests: ['craft'], pins: ['S01'] }
  assert.equal(recommend(park, prefs).stops[0], 'S01')
  park.facility('S01', true)
  assert.throws(() => recommend(park, prefs), /暂停接待/)
  assert.ok(!recommend(park, { interests: ['craft'] }).stops.includes('S01'))
  park.facility('S01', false)
  assert.equal(recommend(park, prefs).stops[0], 'S01')
  park.facility(ARCH, true)
  assert.throws(() => recommend(park, { pins: ['F03'] }), /牛岛.*无法到达/)
  assert.ok(!recommend(park, { interests: ['photo'] }).stops.includes('F03'))
})

test('the time budget covers mandatory stops, walking, visits and breaks', () => {
  const park = new PurePark(data)
  assert.throws(() => recommend(park, { minutes: 15, pins: ['S01', 'S02'] }), /多留/)
  assert.throws(() => recommend(park, { pins: ['P20'] }), /公开景点/)
  assert.throws(() => recommend(park, { interests: [] }), /主题/)
  assert.throws(() => recommend(park, { gate: 'GATE_MISSING' }), /入口/)
  assert.throws(() => recommend(park, { minutes: 0 }), /时长/)
  const trip = recommend(park, '带长辈从北门出发，两个小时，想看手艺')
  assert.equal(trip.profile, 'elderly_leisure')
  assert.equal(trip.mode, 'stroller')
  assert.ok(trip.rows.every(row => row.walk >= Math.ceil(row.meters / 48)))
})
