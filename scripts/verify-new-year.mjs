// Checks the New Year 20% off offer. Run after `npm run build`:
//   node scripts/verify-new-year.mjs
//   BUILD_TIME=2027-01-01T05:01:00Z npm run build && node scripts/verify-new-year.mjs --ended
// Prints PASS or FAIL for each check and exits 1 on any FAIL.
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { SERVICES } from '../src/data/generated/packages.js'
import { NEW_YEAR_GROUPS, NEW_YEAR_SOURCE, NEW_YEAR_FAQ, dealPrice } from '../src/data/newYearPage.js'
import { NEW_YEAR_WINDOW, NEW_YEAR_PCT, newYearActive, newYearMsLeft } from '../src/newYearWindow.js'
import { noPopupPaths, noPopupPrefixes, popupSuppressed } from '../src/popupRules.js'
import { money } from '../src/packageQuote.js'
import { siteOrigin } from '../src/data/site.js'

const ended = process.argv.includes('--ended')
const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')
let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}
const decode = (t) => t.replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const plain = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
const read = (path) => readFile(resolve(root, path), 'utf8')

// The deadline.
check('deadline is Dec 31, 2026 11:59:59 PM Eastern', Date.parse(NEW_YEAR_WINDOW.validThrough) === Date.parse('2026-12-31T23:59:59-05:00'))
check('offer ends one second after validThrough', Date.parse(NEW_YEAR_WINDOW.endExclusive) === Date.parse(NEW_YEAR_WINDOW.validThrough) + 1000)
check('active at 2026-12-31 23:59:58 ET', newYearActive('2026-12-31T23:59:58-05:00'))
check('ended at 2027-01-01 00:00:00 ET', !newYearActive('2027-01-01T00:00:00-05:00'))
check('countdown reaches zero after the deadline', newYearMsLeft('2027-01-01T00:00:01-05:00') === 0 && newYearMsLeft('2026-12-31T23:59:00-05:00') === 60000)

// Prices come from the package data, and the 20% maths is right.
check('percentage is 20', NEW_YEAR_PCT === 20)
let priceOk = true
let mathsOk = true
let rows = 0
for (const group of NEW_YEAR_GROUPS) {
  const service = SERVICES.find((item) => item.id === group.id)
  for (const row of group.rows) {
    rows++
    const tier = service.tiers.find((item) => item.n === row.tier)
    if (!tier || tier.s !== row.regular) priceOk = false
    if (row.deal !== Math.round(row.regular * 80) / 100 || row.deal !== dealPrice(row.regular) || row.save !== row.regular - row.deal) mathsOk = false
  }
}
check('every price equals the package data', priceOk && rows > 10, `${rows} rows`)
check('every New Year price is exactly 80% of regular', mathsOk)

// The page source: form source, consent fields, runtime check of the clock.
const page = await read('src/pages/NewYear.jsx')
check('form source is "New Year 20%"', NEW_YEAR_SOURCE === 'New Year 20%' && page.includes('source: NEW_YEAR_SOURCE') && page.includes('deliverLead'))
check('form has name, company, email, phone, about', ['name="name"', 'name="company"', 'name="email"', 'name="phone"', 'name="about"'].every((field) => page.includes(field)))
check('form has the email and text consent fields', page.includes('email_marketing_consent_version') && page.includes('<SmsConsentField'))
const hook = await read('src/components/NewYearDeal.jsx')
check('ended state is decided by the browser clock', hook.includes('setEnded(!newYearActive())') && hook.includes('setInterval(check, 1000)'))
check('page renders an ended state with no countdown', /ended \?[\s\S]*<Ended \/>[\s\S]*:[\s\S]*<NewYearCountdown \/>/.test(page))

// Pop-up and banner.
const popup = await read('src/components/SitePopups.jsx')
check('pop-up uses the New Year window and links to /new-year/', popup.includes('newYearActive') && popup.includes('/new-year/?'))
check('no Black Friday pop-up or banner is left', !/Black Friday|Last day|holidayDay|bf2026|wf-bf-/.test(popup))
for (const path of ['/contact', '/free-website-audit', '/package-builder', '/website-upgrade', '/platform', '/data-deletion', '/free-setup', '/new-year']) {
  check(`pop-up is suppressed on ${path}/`, popupSuppressed(path) && noPopupPaths.has(path))
}
check('pop-up is suppressed under /1-dollar-website/', noPopupPrefixes.includes('/1-dollar-website') && popupSuppressed('/1-dollar-website/modern-roofing'))
check('pop-up is allowed on the home page and a service page', !popupSuppressed('/') && !popupSuppressed('/web-development'))

// Package builder note.
const builder = await read('src/pages/BuildYourPackage.jsx')
check('package builder links to /new-year/ and keeps its maths', builder.includes('/new-year/?') && builder.includes('useNewYearEnded'))

// Built page.
const html = await readFile(resolve(dist, 'new-year/index.html'), 'utf8').catch(() => '')
check('page is built', html.length > 0)
const sitemap = await readFile(resolve(dist, 'sitemap.xml'), 'utf8')
const robots = html.match(/<meta name="robots" content="([^"]*)"/i)?.[1] ?? ''
check('page is indexable', !/noindex/.test(robots), robots)
check('page is in sitemap.xml', sitemap.includes(`<loc>${siteOrigin}/new-year/</loc>`))
check('canonical is /new-year/', html.includes(`<link rel="canonical" href="${siteOrigin}/new-year/"`))
const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html
const visible = plain(body)
check('no em or en dashes in visible text', !/[–—]/.test(visible))
check('one h1', (html.match(/<h1[\s>]/g) ?? []).length === 1)
const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
const nodes = []
const walk = (value) => {
  if (Array.isArray(value)) return value.forEach(walk)
  if (value && typeof value === 'object') {
    if (value['@type']) nodes.push(value)
    Object.values(value).forEach(walk)
  }
}
blocks.forEach(walk)
const ofType = (type) => nodes.filter((node) => [].concat(node['@type']).includes(type))
if (ended) {
  check('ended build has no Offer or FAQPage', ofType('Offer').length === 0 && ofType('FAQPage').length === 0)
  check('ended build shows the ended message and no countdown', visible.includes('The New Year offer has ended') && !html.includes('ny-clock'))
  check('ended build shows regular prices, no struck price', !html.includes('deal-was') && visible.includes(money(NEW_YEAR_GROUPS[0].rows[0].regular)))
} else {
  const offers = ofType('Offer')
  check('Offer JSON-LD has validThrough 2026-12-31T23:59:59-05:00', offers.length > 0 && offers.every((offer) => offer.validThrough === '2026-12-31T23:59:59-05:00'))
  check('FAQPage count equals visible FAQ items', ofType('FAQPage').length === 1 && NEW_YEAR_FAQ.every(([question]) => visible.includes(decode(question))))
  check('headline and countdown are in the page', /take\s*20\s*%\s*off/.test(visible) && html.includes('role="timer"'))
  const struck = (html.match(/class="deal-was"/g) ?? []).length
  check('every price row shows a struck regular price', struck === rows, `${struck} of ${rows}`)
  check('every New Year price is shown', NEW_YEAR_GROUPS.every((group) => group.rows.every((row) => visible.includes(money(row.deal)) && visible.includes(money(row.regular)))))
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
