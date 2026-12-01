// The 25% deal on /website-upgrade/. Only the maths and the rules for who still gets it live here, so they can be
// tested without a browser. The page (src/components/DealProvider.jsx) keeps the clock and the storage.
import { money } from '../packageQuote.js'

export const DEAL = { pct: 25, months: 6, minutes: 15 }
export const HOT_MS = 2 * 60 * 1000
export const DEAL_LABEL = '25% off (page deal)'
export const DEAL_KEYS = { deadline: 'wf-upgrade-deal-deadline', over: 'wf-upgrade-deal-over', left: 'wf-upgrade-deal-left' }

// Whole dollars: 25% off, rounded to the nearest dollar.
export const dealAmount = (n) => Math.round((n * (100 - DEAL.pct)) / 100)

// What a visitor gets on arrival. `over` is the flag left when the deal ended on this browser; `left` is written when the
// page is closed or navigated away from, so a visit that did not start with a reload of the same page is a new visit.
export function startDeal({ over, left, deadline, now, navType }) {
  if (over) return { state: 'over', reason: 'The deal already ended on this browser.' }
  if (left && navType !== 'reload') return { state: 'over', reason: 'The visitor left the page.' }
  const dl = Number(deadline) > 0 ? Number(deadline) : now + DEAL.minutes * 60 * 1000
  if (dl <= now) return { state: 'over', reason: 'The 15 minutes ran out.' }
  return { state: 'live', deadline: dl }
}

export const clockText = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

const monthsText = `for the first ${DEAL.months} months, then`

// The 25% price as plain text (the page shows the same numbers with the regular price slashed).
export function dealPriceText({ s = 0, m = 0, from = false, unit = '' }) {
  const lead = from ? 'From ' : ''
  if (s > 0 && m > 0) return `${lead}${money(dealAmount(s))} setup + ${money(dealAmount(m))} a month ${monthsText} ${money(m)} a month`
  if (m > 0) return `${lead}${money(dealAmount(m))} a month ${monthsText} ${money(m)} a month`
  return `${lead}${money(dealAmount(s))}${unit ? ` ${unit}` : ''}`
}

// What a set of picks saves: once on setup or one-time prices, and each month for the first 6 months.
export function dealSavings(list) {
  return list.reduce((sum, a) => ({ now: sum.now + (a.s - dealAmount(a.s)), monthly: sum.monthly + (a.m - dealAmount(a.m)) }), { now: 0, monthly: 0 })
}

export function savingsText(list) {
  const { now, monthly } = dealSavings(list)
  const parts = []
  if (now > 0) parts.push(`${money(now)} now`)
  if (monthly > 0) parts.push(`${money(monthly)} a month for ${DEAL.months} months`)
  return parts.length ? `You save ${parts.join(' + ')}` : ''
}
