// The Growth Audit's arithmetic and rules. No React and no network in here, so
// every sum on the result page can be tested (src/growthAudit.test.mjs).
//
// Only the visitor's own numbers go in. There are no industry benchmarks and no
// hidden weights.

export const QUESTION_COUNT = 7

export const TRADES = [
  'Roofing',
  'Pavers and hardscaping',
  'Floor coating',
  'Concrete',
  'HVAC',
  'Plumbing',
  'Electrical',
  'Landscaping and lawn care',
  'Painting',
  'Pool service',
  'Cleaning',
  'Auto repair',
]
export const OTHER_TRADE = 'Something else'

export const SPEEDS = [
  ['hour', 'Within the hour'],
  ['same_day', 'Same day'],
  ['next_day', 'Next day'],
  ['longer', 'Longer than that'],
  ['depends', 'It depends'],
]
export const FOLLOW_UPS = [
  ['0-1', 'Once or not at all'],
  ['2-3', 'Two or three times'],
  ['4+', 'Four times or more'],
]
export const SOURCES = [
  ['word_of_mouth', 'Word of mouth'],
  ['google', 'Google'],
  ['ads', 'Ads'],
  ['social', 'Social media'],
  ['not_sure', 'Not sure'],
]
export const CAPACITY = [
  ['yes', 'Yes'],
  ['little', 'A little'],
  ['no', 'No, we are full'],
]
export const STARTS = [
  ['soon', 'Now to 3 months'],
  ['later', '3 to 6 months'],
  ['looking', 'Just looking'],
]
// The share of missed leads the visitor thinks they could win back.
export const SHARES = [
  ['quarter', 'One in four', 0.25],
  ['half', 'Half', 0.5],
  ['most', 'Three in four', 0.75],
]

export const EMPTY_ANSWERS = Object.freeze({
  trade: '',
  tradeOther: '',
  area: '',
  outsideUS: false,
  inquiries: '',
  customers: '',
  value: '',
  missed: '',
  missedUnknown: false,
  speed: '',
  followUps: '',
  source: '',
  capacity: '',
  start: '',
  spend: '',
})

const LIMIT = { people: 100000, value: 10000000, spend: 10000000 }

export const labelFor = (options, key) => options.find(([value]) => value === key)?.[1] || ''

// "2,500", "$2,500" and " 40 " all count. Blank is null, anything else NaN. A
// comma only counts between thousands: "1,5" could mean 1.5 or 15.
export function parseAmount(input) {
  if (typeof input === 'number') return Number.isFinite(input) ? input : NaN
  const typed = String(input ?? '').replace(/[$\s]/g, '')
  if (typed.includes(',') && !/^-?\d{1,3}(,\d{3})+(\.\d*)?$/.test(typed)) return NaN
  const text = typed.replaceAll(',', '')
  if (!text) return null
  return /^-?(\d+(\.\d*)?|\.\d+)$/.test(text) ? Number(text) : NaN
}

const problem = (field, message) => ({ field, message })
const WHOLE = 'We count whole people here. Type a whole number.'
const count = (n) => n.toLocaleString('en-US')

// The first thing wrong with one question (0 to 6), or null. The messages ask
// for a correction instead of letting a silly number through.
export function validateStep(step, a) {
  const E = parseAmount(a.inquiries)
  const C = parseAmount(a.customers)

  if (step === 0) {
    if (!a.trade) return problem('trade', 'Pick the closest trade, or choose Something else.')
    if (a.trade === OTHER_TRADE && !a.tradeOther.trim()) return problem('tradeOther', 'Tell us what you do in a few words.')
  }
  if (step === 1) {
    if (E === null || Number.isNaN(E)) return problem('inquiries', 'Type a number. A good guess is fine.')
    if (E < 0) return problem('inquiries', 'This cannot be below zero.')
    if (E === 0) return problem('inquiries', 'The sums need at least one. If nobody contacts you yet, skip the audit and ask us for a teardown.')
    if (!Number.isInteger(E)) return problem('inquiries', WHOLE)
    if (E > LIMIT.people) return problem('inquiries', 'That is more than 100,000 a month. Check the number.')
  }
  if (step === 2) {
    if (C === null || Number.isNaN(C)) return problem('customers', 'Type a number. A good guess is fine.')
    if (C < 0) return problem('customers', 'This cannot be below zero.')
    if (C === 0) return problem('customers', 'We need at least one to work out your rate. Use a month when somebody did buy.')
    if (!Number.isInteger(C)) return problem('customers', WHOLE)
    if (C > E) return problem('customers', `That is more customers than the ${count(E)} who contacted you. Check both numbers.`)
  }
  if (step === 3) {
    const V = parseAmount(a.value)
    if (V === null || Number.isNaN(V)) return problem('value', 'Type a dollar amount, such as the price of an ordinary job.')
    if (V < 1) return problem('value', 'This needs to be at least $1.')
    if (V > LIMIT.value) return problem('value', 'That is more than $10,000,000 a job. Check the number.')
  }
  if (step === 4 && !a.missedUnknown) {
    const M = parseAmount(a.missed)
    if (M === null || Number.isNaN(M)) return problem('missed', 'Type a number, or choose “I don’t know”.')
    if (M < 0) return problem('missed', 'This cannot be below zero.')
    if (!Number.isInteger(M)) return problem('missed', WHOLE)
    // The people who bought did get an answer, so only the rest can be missed.
    if (M > E - C) {
      return problem('missed', `You won ${count(C)} of those ${count(E)}, so no more than ${count(E - C)} can have gone unanswered. Check the number.`)
    }
  }
  if (step === 5) {
    if (!a.speed) return problem('speed', 'Choose how soon someone replies.')
    if (!a.followUps) return problem('followUps', 'Choose how many times you follow up.')
  }
  if (step === 6) {
    if (!a.source) return problem('source', 'Choose where most customers come from.')
    if (!a.capacity) return problem('capacity', 'Choose whether you could take on more work.')
    if (!a.start) return problem('start', 'Choose when you would want to start.')
    const S = parseAmount(a.spend)
    if (S !== null && (Number.isNaN(S) || S < 0 || S > LIMIT.spend)) {
      return problem('spend', 'Type a dollar amount, or leave this empty.')
    }
  }
  return null
}

// Rounds for people: the bigger the number, the bigger the step. Always down,
// because the page says "up to" and must never promise more than the sum gives.
// The tiny addition keeps 29999.9999999 (floating point) from losing a step.
export function roundMoney(n) {
  if (!Number.isFinite(n) || n <= 0) return 0
  if (n < 50) return Math.floor(n + 1e-6)
  const step = n < 1000 ? 50 : n < 10000 ? 100 : n < 100000 ? 1000 : 5000
  return Math.floor(n / step + 1e-6) * step
}

export const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`
export const roughMoney = (n) => money(roundMoney(n))

// "about 2 in 10", or "about 1 in 80" when the rate is low.
export function rateWords(rate) {
  if (rate >= 0.95) return 'nearly all'
  return rate >= 0.1 ? `about ${Math.round(rate * 10)} in 10` : `about 1 in ${Math.round(1 / rate).toLocaleString('en-US')}`
}

// A rate as a percentage that never rounds a real one away to 0% or 100%.
export function percentWords(rate) {
  const percent = rate * 100
  if (percent > 0 && percent < 0.1) return 'under 0.1%'
  if (percent > 0 && percent < 1) return `${percent.toFixed(1)}%`
  if (percent < 100 && Math.round(percent) === 100) return 'over 99%'
  return `${Math.round(percent)}%`
}

// An upper bound: every missed lead closing at the rate of the ones who got an
// answer, for a year.
const yearlyCeiling = (inquiries, customers, missed, value) => missed * (customers / (inquiries - missed)) * value * 12

export function leakBand(ceiling) {
  if (ceiling === null) return 'unknown'
  if (ceiling <= 0) return 'none'
  if (ceiling < 10000) return 'under_10k'
  return ceiling < 50000 ? '10k_50k' : '50k_plus'
}

// The first rule that applies. A full schedule outranks them all, and keeps
// what it found underneath.
export function bottleneck(a) {
  const E = parseAmount(a.inquiries)
  const M = a.missedUnknown ? null : parseAmount(a.missed)
  // A few missed leads are still the weak spot when each one is worth a lot.
  const yearly = M > 0 ? yearlyCeiling(E, parseAmount(a.customers), M, parseAmount(a.value)) : 0
  let leak = 'website'
  if (M !== null && E > 0 && (M / E >= 0.1 || yearly >= 10000)) leak = 'unanswered'
  else if (a.speed === 'next_day' || a.speed === 'longer') leak = 'slow'
  else if (a.followUps === '0-1') leak = 'follow_up'
  else if (a.source === 'word_of_mouth' || a.source === 'not_sure') leak = 'hard_to_find'
  return { key: a.capacity === 'no' ? 'capacity' : leak, leak }
}

export function routeFor(a) {
  const ready =
    !a.outsideUS &&
    parseAmount(a.inquiries) > 0 &&
    (a.capacity === 'yes' || a.capacity === 'little') &&
    a.start === 'soon'
  return ready ? 'call' : 'teardown'
}

export function computeAudit(a) {
  for (let step = 0; step < QUESTION_COUNT; step += 1) {
    const found = validateStep(step, a)
    if (found) return { ok: false, step, ...found }
  }
  const inquiries = parseAmount(a.inquiries)
  const customers = parseAmount(a.customers)
  const value = parseAmount(a.value)
  const missed = a.missedUnknown ? null : parseAmount(a.missed)
  const spend = parseAmount(a.spend)
  // The rate is measured on the people who did get an answer.
  const answered = inquiries - (missed ?? 0)
  const closeRate = customers / answered
  const ceiling = missed === null ? null : yearlyCeiling(inquiries, customers, missed, value)
  return {
    ok: true,
    inquiries,
    customers,
    value,
    missed,
    answered,
    closeRate,
    ceiling,
    extraCustomerYear: value * 12,
    spend,
    costPerCustomer: spend !== null && spend > 0 ? spend / customers : null,
    bottleneck: bottleneck(a),
    route: routeFor(a),
    leakBand: leakBand(ceiling),
  }
}

export const scenario = (ceiling, share) => ceiling * (SHARES.find(([key]) => key === share)?.[2] ?? 0.25)

// The answers and the result as labelled fields, so the person who reads the
// lead sees what the visitor saw.
export function auditFields(a, result, share = 'quarter') {
  const trade = a.trade === OTHER_TRADE ? a.tradeOther.trim() : a.trade
  const known = result.missed !== null
  return [
    ['Trade', trade],
    ['City or area', a.area.trim()],
    ['Country', a.outsideUS ? 'Outside the US' : 'United States'],
    ['Inquiries a month', String(result.inquiries)],
    ['Customers a month', String(result.customers)],
    ['Typical job value', money(result.value)],
    ['Missed a month', known ? String(result.missed) : 'Does not know'],
    ['First reply', labelFor(SPEEDS, a.speed)],
    ['Follow ups', labelFor(FOLLOW_UPS, a.followUps)],
    ['Most customers come from', labelFor(SOURCES, a.source)],
    ['Room for more work', labelFor(CAPACITY, a.capacity)],
    ['Wants to start', labelFor(STARTS, a.start)],
    ['Marketing spend a month', result.spend === null ? '' : money(result.spend)],
    ['Close rate', percentWords(result.closeRate)],
    ['Missed leads, yearly ceiling', known ? roughMoney(result.ceiling) : ''],
    ['Visitor win back choice', known && result.ceiling > 0 ? `${labelFor(SHARES, share)}: ${roughMoney(scenario(result.ceiling, share))}` : ''],
    ['Likely bottleneck', result.bottleneck.key.replace(/_/g, ' ')],
    ['Route', result.route],
  ].filter(([, value]) => value)
}

// The worked example under the tool ("How the sums work"). The numbers are made
// up, but the answers come from the same sums a visitor gets, so typing these in
// always gives what the page says.
export const EXAMPLE = Object.freeze({
  ...EMPTY_ANSWERS,
  trade: 'Roofing',
  inquiries: '40',
  customers: '8',
  value: '2500',
  missed: '12',
  speed: 'same_day',
  followUps: '2-3',
  source: 'google',
  capacity: 'yes',
  start: 'soon',
})

export function exampleSums() {
  const { inquiries, customers, missed, value, closeRate, ceiling, extraCustomerYear } = computeAudit(EXAMPLE)
  const rate = percentWords(closeRate)
  return [
    ['Your close rate', 'Customers ÷ the inquiries that got an answer', `${customers} ÷ (${inquiries} − ${missed}) = ${rate}`],
    ['The most missed leads could cost a year', 'Missed × close rate × job value × 12, rounded down', `${missed} × ${rate} × ${money(value)} × 12 = about ${roughMoney(ceiling)}`],
    ['If you win some back', 'That ceiling × the share you choose', `One in four is about ${roughMoney(scenario(ceiling, 'quarter'))}`],
    ['One more customer a month', 'Job value × 12', `${money(value)} × 12 = ${money(extraCustomerYear)}`],
  ]
}
