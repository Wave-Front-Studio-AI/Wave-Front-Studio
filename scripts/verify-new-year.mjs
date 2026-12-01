// Checks the New Year 20% off offer. Run after `npm run build`:
//   node scripts/verify-new-year.mjs
//   BUILD_TIME=2027-01-01T05:01:00Z npm run build && node scripts/verify-new-year.mjs --ended
// Prints PASS or FAIL for each check and exits 1 on any FAIL.
import { readFile, stat } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { SERVICES } from '../src/data/generated/packages.js'
import { videoTranscripts } from '../src/data/videoTranscripts.js'
import { NEW_YEAR_CLIPS, NEW_YEAR_GROUPS, NEW_YEAR_MONTHS, NEW_YEAR_COVERS, NEW_YEAR_SOURCE, NEW_YEAR_FAQ, dealPrice } from '../src/data/newYearPage.js'
import { HOLIDAY_WINDOW, holidayDealActive } from '../src/holidayWindow.js'
import { NEW_YEAR_WINDOW, NEW_YEAR_PCT, newYearActive, newYearMsLeft, newYearPopupActive } from '../src/newYearWindow.js'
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
let setups = 0
let monthlies = 0
const monthlyServices = new Set()
for (const group of NEW_YEAR_GROUPS) {
  const service = SERVICES.find((item) => item.id === group.id)
  for (const row of group.rows) {
    const tier = service.tiers.find((item) => item.n === row.tier)
    if (!tier) { priceOk = false; continue }
    // A line exists exactly when the package data has that price.
    if ((tier.s > 0) !== Boolean(row.setup) || (tier.m > 0) !== Boolean(row.monthly)) priceOk = false
    for (const [line, regular] of [[row.setup, tier.s], [row.monthly, tier.m]]) {
      if (!line) continue
      if (line.regular !== regular) priceOk = false
      if (line.deal !== Math.round(regular * 80) / 100 || line.deal !== dealPrice(regular) || line.deal > regular) mathsOk = false
    }
    if (row.setup) setups++
    if (row.monthly) { monthlies++; monthlyServices.add(group.id) }
  }
}
check('every price equals the package data', priceOk && setups > 10 && monthlies > 10, `${setups} setup lines, ${monthlies} monthly lines`)
check('every New Year price is exactly 80% of regular, monthly included', mathsOk)
check('monthly-only services are covered', ['seo', 'social', 'mkt'].every((id) => monthlyServices.has(id)))
check('every monthly service in the data with a listed group is covered', SERVICES.filter((item) => item.billing === 'monthly').every((item) => monthlyServices.has(item.id)))
check('monthly discount runs 3 months', NEW_YEAR_MONTHS === 3)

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
check('pop-up uses the New Year window and links to /new-year/', popup.includes('newYearPopupActive') && popup.includes('/new-year/?'))
check('Black Friday pop-up and banner are still there until their deadline', /Last day/.test(popup) && popup.includes('holidayDealActive()') && popup.includes('wf-bf'))
check('New Year pop-up starts the second Black Friday ends', Date.parse(NEW_YEAR_WINDOW.popupStart) === Date.parse(HOLIDAY_WINDOW.endExclusive) && Date.parse(HOLIDAY_WINDOW.endExclusive) === Date.parse('2026-12-02T00:00:00-05:00'))
check('at 2026-12-01 23:59:59 ET only Black Friday shows', holidayDealActive('2026-12-01T23:59:59-05:00') && !newYearPopupActive('2026-12-01T23:59:59-05:00'))
check('at 2026-12-02 00:00:00 ET only the New Year pop-up shows', !holidayDealActive('2026-12-02T00:00:00-05:00') && newYearPopupActive('2026-12-02T00:00:00-05:00'))
check('the page is live before the pop-up starts', newYearActive('2026-12-01T12:00:00-05:00') && !newYearPopupActive('2026-12-01T12:00:00-05:00'))
check('pop-up decides by the browser clock', popup.includes('newYearPopupActive()') && popup.includes('setInterval(check'))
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
  check('ended build shows regular prices, no struck price', !html.includes('deal-was') && visible.includes(money(NEW_YEAR_GROUPS[0].rows[0].setup.regular)))
} else {
  const offers = ofType('Offer')
  check('Offer JSON-LD has validThrough 2026-12-31T23:59:59-05:00', offers.length > 0 && offers.every((offer) => offer.validThrough === '2026-12-31T23:59:59-05:00'))
  check('FAQPage count equals visible FAQ items', ofType('FAQPage').length === 1 && NEW_YEAR_FAQ.every(([question]) => visible.includes(decode(question))))
  check('headline and countdown are in the page', /take\s*20\s*%\s*off/.test(visible) && html.includes('role="timer"'))
  const struck = (html.match(/class="deal-was"/g) ?? []).length
  check('every price line shows a struck regular price', struck === setups + monthlies, `${struck} of ${setups + monthlies}`)
  const lines = NEW_YEAR_GROUPS.flatMap((group) => group.rows.flatMap((row) => [row.setup, row.monthly].filter(Boolean)))
  check('every New Year price is shown', lines.every((line) => visible.includes(money(line.deal)) && visible.includes(money(line.regular))))
  check('monthly lines say "for the first 3 months, then ..."', /for the first 3 months, then/.test(visible))
  const stale = visible.match(/monthly fees? stay(?:s)? as listed/i)
  check('no line says monthly fees stay as listed', !stale && !NEW_YEAR_FAQ.flat().some((text) => /stay as listed/i.test(text)))
  check('page and FAQ state the full cover', visible.includes(decode(NEW_YEAR_COVERS)))
}

// What's this? clips on the price cards: six cards have one (cuts of the website upgrade clips with a silent Book by December 31 card),
// the others have none, and nothing about them shows once the offer has ended.
const CLIP_MAP = { seo: 'ny-seo', landing: 'ny-landing', calc: 'ny-calc', lead: 'ny-lead', bot: 'ny-bot', design: 'ny-logo' }
check('six cards map to their clips (SEO, landing pages, calculators, lead generation, chatbot, design to the logo clip)', Object.entries(CLIP_MAP).every(([id, file]) => NEW_YEAR_GROUPS.find((g) => g.id === id)?.video?.src === `/videos/${file}.mp4` && NEW_YEAR_GROUPS.find((g) => g.id === id)?.video?.poster === `/videos/${file}-poster.jpg`))
check('websites, social media, paid ads, email marketing, AI agents and podcast editing have no clip', ['web', 'social', 'mkt', 'email', 'agent', 'podcast'].every((id) => NEW_YEAR_GROUPS.find((g) => g.id === id) && !NEW_YEAR_GROUPS.find((g) => g.id === id).video))
check('the custom design and more pages clips are not used here', !Object.values(NEW_YEAR_CLIPS).some((c) => /custom-design|more-pages/.test(c.src)))
for (const [id, file] of Object.entries(CLIP_MAP)) {
  const mp4 = await stat(resolve(root, `public/videos/${file}.mp4`)).catch(() => null)
  const jpg = await stat(resolve(root, `public/videos/${file}-poster.jpg`)).catch(() => null)
  check(`${id}: clip and poster exist, clip under 1.5 MB, poster under 200 KB`, !!mp4 && mp4.size < 1.5 * 1024 * 1024 && !!jpg && jpg.size < 200 * 1024, mp4 ? `${(mp4.size / 1048576).toFixed(2)} MB` : 'missing')
  try {
    const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height:format=duration', '-of', 'json', resolve(root, `public/videos/${file}.mp4`)]).toString())
    const vs = info.streams.find((x) => x.codec_name === 'h264')
    const dur = Number(info.format.duration)
    check(`${id}: H.264 1920x1080 with AAC, 13 to 22 seconds`, !!vs && vs.width === 1920 && vs.height === 1080 && info.streams.some((x) => x.codec_name === 'aac') && dur >= 13 && dur <= 22, `${dur.toFixed(1)} s`)
  } catch {
    console.log(`SKIP  ${id}: ffprobe not available`)
  }
  const lines = videoTranscripts[`/videos/${file}.mp4`] ?? []
  check(`${id}: transcript has no Upgrade your site today and the card line is on screen`, lines.length === 2 && !/Upgrade your site today/.test(lines[0][1]) && lines[1][1].includes('Book by December 31 for 20% off'))
}
const buttons = (html.match(/class="up-what ny-what"/g) ?? []).length
if (ended) check('ended build has no What\u2019s this? buttons and no New Year clips', buttons === 0 && !html.includes('/videos/ny-'))
else check('live build has a What\u2019s this? button on exactly the six cards', buttons === 6)
check('clips are hidden once the offer has ended (runtime), one open at a time, lazy', /!ended && group\.video/.test(page) && /setOpenId\(\(now\) => \(now === group\.id \? '' : group\.id\)\)/.test(page) && !html.includes('<video'))

console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
