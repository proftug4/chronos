import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { units, events, scale } from '../data.js'
import ages from '../ages.js'
import { frame } from '../globe.js'
for (const [i, rows] of scale.entries())
  for (const [j, [age, name]] of rows.entries()) {
    assert.equal(units(age)[i].name, name)
    if (j) assert(age < rows[j - 1][0])
  }
assert.equal(units(0)[3].name, 'Holocénico|Holocene')
assert.equal(units(4540)[0].start, 4540)
for (const t of ages) assert.equal(frame(t), t)
for (const [i, e] of events.entries()) {
  if (i) assert(e.age < events[i - 1].age)
  assert(e.body.split('|')[1])
}
for (const path of JSON.parse(readFileSync('assets.json'))) assert(existsSync(path), path)
const rows = JSON.parse(readFileSync('climate.json'))
assert.deepEqual(rows.at(-1), [2024, 1.28, 424.6, 102.9])
assert.equal(rows.length, 145)
console.log(
  ages.length,
  'map dates,',
  events.length,
  'events,',
  scale.flat().length,
  'units,',
  rows.length,
  'climate rows OK',
)
const paleo = JSON.parse(readFileSync('phanda.json'))
assert.equal(paleo.length, 85)
for (const [a, b, m, l, n, h, c, v, d] of paleo) {
  assert(a < m && m < b)
  assert(l <= n && n <= h && c <= v && v <= d)
}
