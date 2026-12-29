// The $1 Website: $1 to set up, $99 a month hosting, and it stays out of every
// discount. The offer ended on December 1, 2026, and data/oneDollarSite.js reads
// the date once, when it loads. So this file sets the clock first and imports
// second; it is separate from packageQuote.test.mjs for that reason.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import test, { mock } from 'node:test'

mock.timers.enable({ apis: ['Date'], now: new Date('2026-11-20T12:00:00-05:00') })
const { calculateQuote: quoteAt } = await import('./packageQuote.js')
const calculateQuote = (state, now = new Date('2026-06-01T12:00:00Z')) => quoteAt(state, now)

test('the $1 website is $1 setup and $99 a month, with no bundle count or deals', () => {
  const alone = calculateQuote({ site1: { tiers: [0], addons: [], opts: {} } })
  assert.equal(alone.one, 1)
  assert.equal(alone.monthly, 99)
  assert.equal(alone.count, 0)
  assert.equal(alone.pct, 0)
  assert.equal(alone.firstMonthsFree, 0)
  assert.equal(alone.oneAfter, 1)
  assert.equal(alone.rows[0].label, '$1 Website — Template site')
  assert.match(alone.rows[0].amount, /\$1/)
  assert.match(alone.rows[0].amount, /\$99/)
  assert.match(alone.rows[0].description, /12 month minimum/)
})

test('the $1 website does not count toward the bundle or take its discount', () => {
  const web = { tiers: [0], addons: [], opts: {} }
  const without = calculateQuote({ web })
  const withSite = calculateQuote({ web, site1: { tiers: [0], addons: [], opts: {} } })
  assert.equal(withSite.count, 1)
  assert.equal(withSite.pct, 0)
  assert.equal(withSite.oneAfter, without.oneAfter + 1)
  const two = calculateQuote({ web, calc: { tiers: [0], addons: [], opts: {} }, site1: { tiers: [0], addons: [], opts: {} } })
  assert.equal(two.count, 2)
  assert.equal(two.pct, 5)
  assert.equal(two.bundleAmount, (1800 + 1200) * 0.05)
  assert.equal(two.firstMonthsFree, 0)
})

test('the $1 website gets no Black Friday deal lines', () => {
  const quote = calculateQuote({ site1: { tiers: [0], addons: [], opts: {} } }, new Date('2026-11-27T12:00:00-05:00'))
  assert.equal(quote.deals.length, 0)
  assert.equal(quote.oneAfter, 1)
})

test('after the offer ends the builder ignores a saved $1 website', () => {
  const code = `
    import { mock } from 'node:test'
    mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-02T12:00:00-05:00') })
    const { calculateQuote } = await import('./src/packageQuote.js')
    const quote = calculateQuote({ site1: { tiers: [0], addons: [], opts: {} } })
    process.stdout.write(JSON.stringify([quote.one, quote.monthly, quote.rows.length]))`
  const out = execFileSync(process.execPath, ['--input-type=module', '-e', code], { cwd: new URL('..', import.meta.url), encoding: 'utf8' })
  assert.deepEqual(JSON.parse(out), [0, 0, 0])
})
