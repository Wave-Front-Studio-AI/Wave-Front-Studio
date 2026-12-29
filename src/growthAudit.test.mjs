import assert from 'node:assert/strict'
import test from 'node:test'
import {
  EMPTY_ANSWERS,
  EXAMPLE,
  auditFields,
  bottleneck,
  computeAudit,
  exampleSums,
  leakBand,
  parseAmount,
  percentWords,
  rateWords,
  roundMoney,
  routeFor,
  scenario,
  validateStep,
} from './growthAudit.js'

const base = {
  ...EMPTY_ANSWERS,
  trade: 'Roofing',
  inquiries: '40',
  customers: '8',
  value: '2,500',
  missed: '12',
  speed: 'hour',
  followUps: '2-3',
  source: 'google',
  capacity: 'yes',
  start: 'soon',
}
const run = (change) => computeAudit({ ...base, ...change })

test('the worked check: 40 inquiries, 8 customers, $2,500, 12 missed', () => {
  const r = run()
  assert.equal(r.ok, true)
  assert.equal((r.closeRate * 100).toFixed(1), '28.6')
  assert.equal(Math.round(r.ceiling), 102857)
  // Over $100,000 rounds down to a step of 5,000.
  assert.equal(roundMoney(r.ceiling), 100000)
  assert.equal(roundMoney(scenario(r.ceiling, 'quarter')), 25000)
  assert.equal(roundMoney(scenario(r.ceiling, 'half')), 51000)
  assert.equal(roundMoney(scenario(r.ceiling, 'most')), 77000)
  assert.equal(r.extraCustomerYear, 30000)
  assert.equal(r.costPerCustomer, null)
})

test('rounding steps', () => {
  assert.equal(roundMoney(0), 0)
  assert.equal(roundMoney(37.4), 37)
  assert.equal(roundMoney(524), 500)
  assert.equal(roundMoney(549), 500)
  assert.equal(roundMoney(29999.9999999), 29000 + 1000)
  assert.equal(roundMoney(9849), 9800)
  assert.equal(roundMoney(99400), 99000)
  assert.equal(roundMoney(102499), 100000)
  assert.equal(roundMoney(NaN), 0)
})

test('typed amounts', () => {
  assert.equal(parseAmount('$2,500'), 2500)
  assert.equal(parseAmount(' 40 '), 40)
  assert.equal(parseAmount(''), null)
  assert.equal(parseAmount('1,250.50'), 1250.5)
  assert.ok(Number.isNaN(parseAmount('1,5')), 'could be 1.5 or 15')
  assert.ok(Number.isNaN(parseAmount('about 40')))
  assert.ok(Number.isNaN(parseAmount('1e9')))
})

test('nonsense asks for a correction and names the field', () => {
  const cases = [
    [{ inquiries: '0' }, 1, 'inquiries'],
    [{ inquiries: '-4' }, 1, 'inquiries'],
    [{ inquiries: '2000000' }, 1, 'inquiries'],
    [{ customers: '41' }, 2, 'customers'],
    [{ customers: '0' }, 2, 'customers'],
    [{ value: '0' }, 3, 'value'],
    [{ value: '99999999' }, 3, 'value'],
    [{ missed: '40' }, 4, 'missed'],
    [{ missed: '-1' }, 4, 'missed'],
    [{ missed: '' }, 4, 'missed'],
    [{ speed: '' }, 5, 'speed'],
    [{ start: '' }, 6, 'start'],
    [{ spend: 'lots' }, 6, 'spend'],
    [{ trade: 'Something else' }, 0, 'tradeOther'],
  ]
  for (const [change, step, field] of cases) {
    const r = run(change)
    assert.equal(r.ok, false, JSON.stringify(change))
    assert.equal(r.step, step, JSON.stringify(change))
    assert.equal(r.field, field, JSON.stringify(change))
    assert.ok(r.message.length > 10)
  }
  assert.equal(validateStep(0, EMPTY_ANSWERS).field, 'trade')
})

test('customers and missed inquiries cannot add up to more than everyone who asked', () => {
  const tooMany = run({ inquiries: '40', customers: '30', missed: '20' })
  assert.equal(tooMany.ok, false)
  assert.equal(tooMany.field, 'missed')
  assert.match(tooMany.message, /no more than 10 /)
  assert.equal(run({ inquiries: '40', customers: '30', missed: '10' }).closeRate, 1)
})

test('the rate reads true at both ends', () => {
  assert.equal(rateWords(1), 'nearly all')
  assert.equal(rateWords(0.286), 'about 3 in 10')
  assert.equal(rateWords(0.1), 'about 1 in 10')
  assert.equal(rateWords(10 / 800), 'about 1 in 80')
})

test('"I don\'t know" means no missed-lead estimate', () => {
  const r = run({ missed: '', missedUnknown: true })
  assert.equal(r.ok, true)
  assert.equal(r.missed, null)
  assert.equal(r.ceiling, null)
  assert.equal(r.leakBand, 'unknown')
  assert.equal(r.closeRate, 0.2)
  assert.equal(r.bottleneck.key, 'website')
})

test('nothing missed means no leak figure', () => {
  const r = run({ missed: '0' })
  assert.equal(r.ceiling, 0)
  assert.equal(r.leakBand, 'none')
})

test('bottleneck takes the first rule that applies', () => {
  const key = (change) => bottleneck({ ...base, missed: '1', ...change }).key
  assert.equal(key({ missed: '4', speed: 'longer' }), 'unanswered') // exactly 10%
  assert.equal(key({ missed: '3', value: '500', speed: 'next_day' }), 'slow')
  assert.equal(key({ missed: '3', customers: '10', value: '10,000', speed: 'next_day' }), 'unanswered') // few, but worth $97,000 a year
  assert.equal(key({ speed: 'longer', followUps: '0-1' }), 'slow')
  assert.equal(key({ speed: 'same_day', followUps: '0-1' }), 'follow_up')
  assert.equal(key({ speed: 'depends', source: 'word_of_mouth' }), 'hard_to_find')
  assert.equal(key({ source: 'not_sure' }), 'hard_to_find')
  assert.equal(key({ source: 'ads' }), 'website')
  assert.deepEqual(bottleneck({ ...base, capacity: 'no' }), { key: 'capacity', leak: 'unanswered' })
})

test('route is a call only for a ready US business', () => {
  assert.equal(routeFor(base), 'call')
  assert.equal(routeFor({ ...base, capacity: 'little' }), 'call')
  assert.equal(routeFor({ ...base, capacity: 'no' }), 'teardown')
  assert.equal(routeFor({ ...base, start: 'later' }), 'teardown')
  assert.equal(routeFor({ ...base, outsideUS: true }), 'teardown')
})

test('analytics bands never carry the number', () => {
  assert.equal(leakBand(9999), 'under_10k')
  assert.equal(leakBand(10000), '10k_50k')
  assert.equal(leakBand(50000), '50k_plus')
})

test('lead fields read like the result page', () => {
  const fields = Object.fromEntries(auditFields({ ...base, spend: '1,000' }, run({ spend: '1,000' }), 'half'))
  assert.equal(fields.Trade, 'Roofing')
  assert.equal(fields['Close rate'], '29%')
  assert.equal(fields['Missed leads, yearly ceiling'], '$100,000')
  assert.equal(fields['Visitor win back choice'], 'Half: $51,000')
  assert.equal(fields['Marketing spend a month'], '$1,000')
  assert.equal(run({ spend: '1,000' }).costPerCustomer, 125)
})

test('only whole people and at least a dollar', () => {
  assert.equal(validateStep(1, { ...base, inquiries: '2.5' })?.field, 'inquiries')
  assert.equal(validateStep(2, { ...base, customers: '0.5' })?.field, 'customers')
  assert.equal(validateStep(4, { ...base, missed: '0.3' })?.field, 'missed')
  assert.equal(validateStep(3, { ...base, value: '0.4' })?.field, 'value')
  assert.equal(validateStep(3, { ...base, value: '1' }), null)
  assert.equal(validateStep(3, { ...base, value: '149.50' }), null)
})

test('"up to" never says more than the sum gives', () => {
  for (const n of [7, 49.6, 333, 999, 4321, 28571.43, 102857, 987654]) assert.ok(roundMoney(n) <= n, String(n))
})

test('a rate never reads 0% or 100% unless it is', () => {
  assert.equal(percentWords(1 / 900), '0.1%')
  assert.equal(percentWords(1 / 99999), 'under 0.1%')
  assert.equal(percentWords(998 / 1000), 'over 99%')
  assert.equal(percentWords(1), '100%')
  assert.equal(percentWords(10 / 28), '36%')
})

test('the worked example on the page is what the tool answers', () => {
  assert.equal(computeAudit(EXAMPLE).ok, true)
  assert.deepEqual(exampleSums().map(([, , sum]) => sum), [
    '8 ÷ (40 − 12) = 29%',
    '12 × 29% × $2,500 × 12 = about $100,000',
    'One in four is about $25,000',
    '$2,500 × 12 = $30,000',
  ])
})
