import assert from 'node:assert/strict'
import test from 'node:test'
import { DEPTHS, MAX_AREA, WASTE, estimate } from './sampleCalculator.js'

test('a small patio adds up', () => {
  const { lines, total } = estimate({ area: 43, depth: 0.75, waste: 7 })
  assert.deepEqual(lines.map((line) => line.quantity), [8, 2, 1, 1])
  assert.equal(total, 8 * 27 + 2 * 159 + 89 + 274.5)
})

test('an empty, negative or silly area never breaks the total', () => {
  for (const area of ['', '-5', 'abc', undefined]) assert.equal(estimate({ area, depth: 0.5, waste: 5 }).total, 0)
  assert.deepEqual(estimate({ area: 1e9, depth: 0.5, waste: 5 }), estimate({ area: MAX_AREA, depth: 0.5, waste: 5 }))
})

test('more depth or more waste never costs less', () => {
  const at = (depth, waste) => estimate({ area: 400, depth, waste }).total
  DEPTHS.slice(1).forEach(([, depth], index) => assert.ok(at(depth, 5) >= at(DEPTHS[index][1], 5)))
  WASTE.slice(1).forEach((waste, index) => assert.ok(at(0.5, waste) >= at(0.5, WASTE[index])))
})
