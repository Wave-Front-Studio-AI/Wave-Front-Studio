// Checks the /website-upgrade/ page. Run after `npm run build`:  node scripts/verify-website-upgrade.mjs
import { readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { resinRockPro, packageVideos, seoPlans, basicDemo, customDesignExample, standardIncludes, upgradeGroups, upgradeServices, upgradeVideos } from '../src/data/websiteUpgrade.js'
import { videoTranscripts } from '../src/data/videoTranscripts.js'
import { SERVICES } from '../src/data/generated/packages.js'
import { money } from '../src/packageQuote.js'

const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')
let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}
const decode = (t) => t.replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

const html = await readFile(resolve(dist, 'website-upgrade/index.html'), 'utf8').catch(() => '')
check('page is built', html.length > 0)
const text = decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '))

check('noindex on the page', /<meta name="robots" content="[^"]*noindex/i.test(html))
const sitemap = await readFile(resolve(dist, 'sitemap.xml'), 'utf8')
check('page is not in the sitemap', !sitemap.includes('/website-upgrade/'))

// Prices come from the package data: every one shown must match, and none may be hand-typed elsewhere.
const web = SERVICES.find((s) => s.id === 'web')
const seo = SERVICES.find((s) => s.id === 'seo')
const expected = [
  ...['Grow', 'Scale'].map((n) => ['web ' + n, money(web.tiers.find((t) => t.n === n).s)]),
  ['extra page', money(web.addons.find((a) => a.l === 'Extra page').p)],
  ...['Launch', 'Grow', 'Scale'].map((n) => ['seo ' + n, money(seo.tiers.find((t) => t.n === n).m)]),
]
// The cards under "More upgrades for your site": each price is worked out here from SERVICES on its own.
const lowest = (id) => SERVICES.find((x) => x.id === id).tiers.filter((t) => !t.custom && (t.s > 0 || t.m > 0)).sort((a, b) => a.s + a.m - (b.s + b.m))[0]
const gridPrice = (id) => {
  const t = lowest(id)
  return t.s > 0 && t.m > 0 ? `From ${money(t.s)} setup + ${money(t.m)} a month` : t.m > 0 ? `From ${money(t.m)} a month` : `From ${money(t.s)}`
}
const GRID = { landing: 'Landing pages', logo: 'Logo and favicon', logoanim: '3D and animated logo', bot: 'AI chatbot', viz: 'Live visualizer', calc: 'Custom calculators', lead: 'Lead generation system' }
expected.push(...Object.keys(GRID).map((id) => ['grid ' + id, gridPrice(id)]))
for (const [name, price] of expected) check(`price from data: ${name} ${price}`, text.includes(price))
for (const [id, name] of Object.entries(GRID)) check(`card on the page: ${name}`, text.includes(name) && text.includes(gridPrice(id)))
check('no Website care plan anywhere on the page or in the pick list', !text.includes('care plan') && !upgradeServices.some((x) => /care/i.test(x.id + x.name)))
const shown = new Set(text.match(/\$[\d,]+/g) ?? [])
const allowed = new Set([...expected.flatMap(([, p]) => p.match(/\$[\d,]+/g)), '$99', '$179', '$299'])
const stray = [...shown].filter((p) => !allowed.has(p))
check('no other dollar amounts on the page', stray.length === 0, stray.join(', '))
check('hosting note present', text.includes('$99 a month hosting, first month free, 6-month minimum, already part of your package site'))
check('no strike-through or countdown', !/<(s|del|strike)[\s>]/i.test(html) && !/countdown/i.test(html))
check('no dashes in visible text', !/[–—]/.test(text))

// One pop-up form: pick any number of services, then send them all through deliverLead to /api/lead.
const page = await readFile(resolve(root, 'src/pages/WebsiteUpgrade.jsx'), 'utf8')
const picker = await readFile(resolve(root, 'src/components/UpgradePicker.jsx'), 'utf8')
const sender = await readFile(resolve(root, 'src/formSubmission.js'), 'utf8')
check('picker uses deliverLead with the source', /deliverLead\(/.test(picker) && /source: 'Package website upgrade'/.test(picker))
check('deliverLead posts to /api/lead', /'\/api\/lead\/'/.test(sender))
check('picker has honeypot and consent', /<Honeypot \/>/.test(picker) && /<SmsConsentField/.test(picker))
check('picker has the contact fields', ['name', 'company', 'email', 'phone'].every((n) => picker.includes(`name="${n}"`)))
check('picker is a modal dialog with Esc, focus trap and scroll lock', /role="dialog"/.test(picker) && /aria-modal="true"/.test(picker) && /'Escape'/.test(picker) && /trapFocus/.test(picker) && /modal-open/.test(picker) && /opener\?\.focus/.test(picker))
check('services are tick boxes (any number), with Not sure yet', /type="checkbox"/.test(picker) && ['web', 'pages', 'seo', 'landing', 'logo', 'logoanim', 'bot', 'viz', 'calc', 'lead', 'unsure'].every((id) => upgradeServices.some((x) => x.id === id)) && upgradeServices.length === 11)
check('each service has What\u2019s this? with its clip, one at a time', /What’s this\?/.test(picker) && /shown === item\.id \? <ServiceVideo/.test(picker) && upgradeServices.filter((x) => x.video).length === 10)
check('at least one service is required', /Tick at least one/.test(picker) && (picker.match(/!picked\.length/g) ?? []).length >= 2)
check('all chosen services go in the request', /name="wants"/.test(picker) && /name="message"/.test(picker) && /\['Wants', 'wants'\]/.test(picker))
check('success only after deliverLead resolves', /await deliverLead[\s\S]*setDone\(snapshot\)/.test(picker) && /catch \{\s*setStatus\(`We could not send/.test(picker))
// What the lead service stores: every chosen service reaches the CRM notes.
const { normalizeLead } = await import('../server/lib/normalizeLead.mjs')
const everyPick = upgradeServices.filter((x) => x.id !== 'unsure')
const picked = everyPick.map((x) => x.name).join(', ')
const stored = normalizeLead({ name: 'Test', company: 'Test Co', email: 'a@b.co', phone: '5555555', source: 'Package website upgrade', page: '/website-upgrade/', message: `Package website upgrade: ${picked}`, wants: picked, labelled: { Wants: picked } })
check('every chosen service lands in the lead notes', everyPick.every((x) => stored.notes.includes(x.name)) && stored.source === 'Package website upgrade')
check('old bottom form is gone', !/id="upgrade-form"/.test(html) && !/<form/.test(html) && !/UpgradeForm/.test(page) && !html.includes('Send my request'))
check('hero and each section open the pop-up', (page.match(/ask\(\[?'?/g) ?? []).length >= 4 && /ask\(\['web'\]\)/.test(page) && /ask\(\['pages'\]\)/.test(page) && /ask\(\['seo'\]\)/.test(page) && /<AskButton onClick=\{\(\) => ask\(\)\}>Ask about an upgrade/.test(page))
check('Ask about this on the 3 sections and the 7 cards', (html.match(/Ask about this/g) ?? []).length === 10)
check('pick list is grouped, first group open, with a picked counter', /upgradeGroups\.map/.test(picker) && /\['look'/.test(picker) && /\} picked/.test(picker) && upgradeGroups.map((g) => g.ids.length).join() === '5,1,4')
check('package builder and contact links', html.includes('href="/package-builder/"') && html.includes('href="/contact/"') && html.includes('tel:'))


// One explainer clip per service, each inside its own block next to that service's prices.
const blocks = html.split('class="wu-block"').slice(1)
check('three service blocks on the page', blocks.length === 3, `${blocks.length}`)
const order = [['design', 'A custom design'], ['pages', 'More pages'], ['seo', 'Monthly SEO']]
const sectionKeys = order.map(([k]) => k)
check('every clip in upgradeVideos belongs to a service in the pick list', Object.keys(upgradeVideos).every((k) => upgradeServices.some((x) => x.video === upgradeVideos[k])))
const component = await readFile(resolve(root, 'src/components/ServiceVideo.jsx'), 'utf8')
check('clip player has sound button, reduced-motion check and preload none', component.includes('Tap for sound') && component.includes('prefers-reduced-motion') && component.includes('preload="none"') && component.includes('IntersectionObserver'))
for (const key of Object.keys(upgradeVideos)) {
  const heading = order.find(([k]) => k === key)?.[1]
  const v = upgradeVideos[key]
  const file = v.src.replace(/^\//, 'public/')
  const poster = v.poster.replace(/^\//, 'public/')
  const mp4 = await stat(resolve(root, file)).catch(() => null)
  check(`${key}: video exists and is under ${heading ? 4 : 1.5} MB`, !!mp4 && mp4.size > 100 * 1024 && mp4.size < (heading ? 4 : 1.5) * 1024 * 1024, mp4 ? `${(mp4.size / 1048576).toFixed(2)} MB` : 'missing')
  const jpg = await stat(resolve(root, poster)).catch(() => null)
  check(`${key}: poster exists and is under 200 KB`, !!jpg && jpg.size < 200 * 1024, jpg ? `${Math.round(jpg.size / 1024)} KB` : 'missing')
  check(`${key}: video and poster are in the build`, !!(await stat(resolve(dist, v.src.slice(1))).catch(() => null)) && !!(await stat(resolve(dist, v.poster.slice(1))).catch(() => null)))
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height:format=duration', '-of', 'json', resolve(root, file)]).toString()
    const info = JSON.parse(out)
    const codecs = info.streams.map((x) => x.codec_name)
    const dur = Number(info.format.duration)
    const vs = info.streams.find((x) => x.codec_name === 'h264')
    check(`${key}: H.264 1920x1080 with AAC audio, 13 to 25 seconds`, !!vs && vs.width === 1920 && vs.height === 1080 && codecs.includes('aac') && dur >= 13 && dur <= 25, `${dur.toFixed(1)} s`)
  } catch {
    console.log(`SKIP  ${key}: ffprobe not available`)
  }
  if (heading) {
    const chunk = blocks.find((b) => b.includes(v.src)) ?? ''
    check(`${key}: clip is inside the "${heading}" block`, chunk.includes(heading) && chunk.includes(v.poster) && chunk.split('</section>')[0].includes('wu-plan'))
    check(`${key}: preload none and starts muted`, /<video[^>]*preload="none"[^>]*>/.test(chunk) && /<video[^>]*\bmuted\b[^>]*>|<video[^>]*muted=""/.test(chunk))
  } else {
    // Lazy: a card's clip and poster are not in the page until What's this? is pressed.
    check(`${key}: no clip or poster bytes until the card is opened`, !html.includes(v.src) && !html.includes(v.poster))
  }
  const words = (videoTranscripts[v.src] ?? []).map((line) => line[1]).join(' ')
  check(`${key}: transcript present, no prices or dashes`, words.length > 150 && !/[$\d–—]/.test(words))
  check(`${key}: ends with the line Upgrade your site today.`, (videoTranscripts[v.src] ?? [])[0]?.[1].endsWith('Upgrade your site today.') && !words.includes('Want this'))
}


// The 25% page deal: maths, wording, who still gets it, and what a request carries.
const { DEAL, DEAL_KEYS, DEAL_LABEL, HOT_MS, clockText, dealAmount, dealPriceText, savingsText, startDeal } = await import('../src/lib/pageDeal.js')
const provider = await readFile(resolve(root, 'src/components/DealProvider.jsx'), 'utf8')
const styles = await readFile(resolve(root, 'src/styles.css'), 'utf8')
check('deal is 25% for 6 months, 15 minutes', DEAL.pct === 25 && DEAL.months === 6 && DEAL.minutes === 15 && HOT_MS === 120000)
check('25% maths rounds to whole dollars', dealAmount(4500) === 3375 && dealAmount(150) === 113 && dealAmount(99) === 74 && dealAmount(1500) === 1125)
check('one-time: 25% off the price', dealPriceText({ s: 4500, from: true }) === 'From $3,375' && dealPriceText({ s: 150, unit: 'per extra page' }) === '$113 per extra page')
check('monthly: 25% off for the first 6 months, then normal', dealPriceText({ m: 500, from: true }) === 'From $375 a month for the first 6 months, then $500 a month')
check('hybrid: 25% off setup and the first 6 months', dealPriceText({ s: 1500, m: 99, from: true }) === 'From $1,125 setup + $74 a month for the first 6 months, then $99 a month')
check('every service in the pick list has a deal price from its own data', upgradeServices.filter((x) => x.amounts).every((x) => dealPriceText(x.amounts).includes('$') && (x.amounts.s > 0 || x.amounts.m > 0)))
check('you-save total from the same numbers', savingsText([{ s: 4500, m: 0 }, { s: 0, m: 500 }]) === 'You save $1,125 now + $125 a month for 6 months')
check('clock shows minutes and seconds', clockText(14 * 60000 + 32000) === '14:32' && clockText(0) === '00:00')
const t0 = 1_800_000_000_000
const fresh = startDeal({ now: t0 })
check('first visit starts a 15 minute deadline', fresh.state === 'live' && fresh.deadline === t0 + 900000)
check('a reload inside the 15 minutes keeps the same deadline', startDeal({ now: t0 + 60000, deadline: fresh.deadline, left: String(t0 + 59000), navType: 'reload' }).deadline === fresh.deadline)
check('leaving the page ends it (a new visit after leaving gets no deal)', startDeal({ now: t0 + 60000, deadline: fresh.deadline, left: String(t0 + 59000), navType: 'navigate' }).state === 'over')
check('after zero it is over', startDeal({ now: t0 + 900000, deadline: fresh.deadline }).state === 'over')
check('a browser with the ended flag (for example from the email link) sees normal prices', startDeal({ now: t0, over: true }).state === 'over')
check('provider stores the deadline, ends on pagehide and unmount, and survives blocked storage', /DEAL_KEYS\.deadline/.test(provider) && /'pagehide'/.test(provider) && /try \{[\s\S]*localStorage[\s\S]*catch/.test(provider) && /DEAL_KEYS\.over, '1'/.test(provider))
check('server-rendered page has no deal: normal prices, no slash, no timer', !html.includes('deal-was') && !html.includes('deal-bar') && !html.includes('25% off'))
check('red slash is a thick diagonal line, 3px on cards and 5px on the big prices', /\.deal-was::after[^}]*border-top: 3px solid #d32f2f[^}]*rotate\(-12deg\)/.test(styles) && /\.wu-price \.deal-was::after \{ border-top-width: 5px/.test(styles))
check('25% price is the hero: larger than the old price, dark ink, with a 25% OFF tag and the 6 month line on its own', /\.deal-now \{[^}]*color: #0d1b2a[^}]*font-size: 1\.5rem/.test(styles) && /deal-pill/.test(provider) && /25% OFF/.test(provider) && /deal-sub/.test(provider))
check('timer turns red in the last 2 minutes, no flashing', /is-hot/.test(provider) && /\.deal-bar\.is-hot \{ background: #b42318/.test(styles) && !/animation|transition/.test(styles.slice(styles.indexOf('/* 25% page deal'), styles.indexOf('/* End-of-page strip'))))
check('bar copy and ended note', provider.includes('25% off if you upgrade in this visit. Ends in') && provider.includes('or when you leave this page.') && provider.includes('The 25% deal has ended. Prices are back to normal.'))
check('leave note: desktop only, once, no browser dialog', provider.includes('Your 25% ends when you leave this page.') && /hover: hover/.test(provider) && /noteShown/.test(provider) && !/beforeunload/.test(provider))
check('deal bar on the page top and in the picker', /<DealBar \/>/.test(page) && (picker.match(/<DealBar compact \/>/g) ?? []).length === 2 && /savingsText/.test(picker))
check('request locks the deal only when live', /deal\.lockedAt\(\)/.test(picker) && /lockedAt \? DEAL_LABEL : ''/.test(picker) && /25% PAGE DEAL LOCKED at/.test(picker) && /\['Deal locked at', 'deal_locked_at'\]/.test(picker))
const dealPicks = upgradeServices.filter((x) => x.amounts).slice(0, 2)
const lockedAt = '2026-12-02T15:00:00.000Z'
const lockedBody = { name: 'Test', company: 'Test Co', email: 'a@b.co', phone: '5555555', source: 'Package website upgrade', page: '/website-upgrade/', message: `25% PAGE DEAL LOCKED at ${lockedAt}. Package website upgrade: ${dealPicks.map((x) => x.name).join(', ')}`, labelled: { Wants: dealPicks.map((x) => x.name).join(', '), Deal: DEAL_LABEL, 'Deal locked at': lockedAt, Prices: dealPicks.map((x) => `${x.name}: regular ${x.price}; 25% price ${dealPriceText(x.amounts)}`).join(' | ') } }
const lockedLead = normalizeLead(lockedBody)
check('a live-deal request shows the lock, the label and each pick\u2019s regular and 25% price in the lead notes', lockedLead.notes.split('\n')[0].startsWith('25% PAGE DEAL LOCKED at') && lockedLead.notes.includes(DEAL_LABEL) && lockedLead.notes.includes(lockedAt) && dealPicks.every((x) => lockedLead.notes.includes(`regular ${x.price}`) && lockedLead.notes.includes(dealPriceText(x.amounts))))
const plainLead = normalizeLead({ ...lockedBody, message: `Package website upgrade: ${dealPicks.map((x) => x.name).join(', ')}`, labelled: { Wants: lockedBody.labelled.Wants } })
check('a request after expiry carries no deal fields', !/PAGE DEAL|25%|Deal/.test(plainLead.notes))
check('thank-you says the quote holds 7 days only with the deal', picker.includes('It holds for 7 days from the quote.') && /done\.lockedAt \?/.test(picker))


// The basic package site as Daniel described it, and the custom design shown as its end result.
check('basic site list is exactly five pages, up to 12 town pages and the quote form', standardIncludes.join('|') === 'Five pages: Home, Services, Projects, FAQ and Contact|Up to 12 town pages, one for each town you serve|A quote form that sends leads to you')
check('old basic-site claims are gone from the page', !/About, |Three service pages|What is resin bound|Colors and patterns|Color visualizer|Care and maintenance|Service area page/.test(text) && !/Michigan/i.test(text.replace(/resinboundofnorthernmichigan\.com/g, '')))
check('basic demo phone screenshot is used and linked to the demo', html.includes(basicDemo.phone) && html.includes(`href="${basicDemo.href}"`) && basicDemo.phone.endsWith('basic-site-phone.jpg') && html.includes('A demo of the basic package site. Yours has your own logo, photos, words and towns.'))
for (const [label, rel] of [['phone', basicDemo.phone], ['desktop', basicDemo.desktop]]) {
  const info = await stat(resolve(root, 'public' + rel)).catch(() => null)
  if (!info) console.log(`WAIT  basic demo ${label} screenshot ${rel} is not in this branch yet (it comes with the demo PR)`)
  else check(`basic demo ${label} screenshot exists and is under 200 KB`, info.size < 200 * 1024, `${Math.round(info.size / 1024)} KB`)
}
check('See a custom design links to the Northern Michigan site in the section and the pick list', customDesignExample.href === 'https://resinboundofnorthernmichigan.com' && html.includes('See a custom design') && html.includes(`href="${customDesignExample.href}"`) && upgradeServices.find((x) => x.id === 'web').link === customDesignExample && /item\.link/.test(picker))


// "What your package includes": a Rock and a Rubber video under the hero, chosen by ?brand=, with a switch.
const packageFacts = {
  resin_rock: ['Resin Rock passes homeowner leads on to certified installers near them', 'VideoWave login', 'branded videos with your logo', 'Five pages: Home, Services, Projects, FAQ and Contact', 'twelve town pages', '$99 a month', 'first month is free from launch', 'six month minimum', 'Wavefront Studio bills it'],
  resin_rubber: ['Homeowner leads get passed on to approved installers near them', 'VideoWave login', 'branded videos with your logo', 'Five pages, plus up to twelve town pages', '$99 a month', 'first month is free from launch', 'six month minimum', 'billed by Wavefront Studio'],
}
const sectionStart = html.indexOf('id="your-package"')
const heroEnd = html.indexOf('wu-basic')
check('package video is in the hero (right column, under the hero text on phones), id your-package kept, above the upgrades', sectionStart > 0 && sectionStart < heroEnd && heroEnd < html.indexOf('What an upgrade adds') && html.includes('What your package includes') && html.indexOf('wu-hero-intro') < sectionStart && sectionStart < html.indexOf('wu-hero-details'))
check('basic site phone demo moved to its own compact block below the hero, with the caption and See the demo link', html.indexOf('Your basic site') > heroEnd - 40 && html.indexOf(basicDemo.phone) > sectionStart && html.includes('A demo of the basic package site. Yours has your own logo, photos, words and towns.') && html.includes('See the demo'))
check('package switch and ?brand= param (Rock by default)', /aria-pressed/.test(html) && /get\('brand'\)/.test(page) && /useState\('resin_rock'\)/.test(page) && html.includes('Resin Rock') && html.includes('Resin Rubber'))
for (const [brand, v] of Object.entries(packageVideos)) {
  const mp4 = await stat(resolve(root, 'public' + v.src)).catch(() => null)
  check(`${brand}: package video exists and is under 2.5 MB`, !!mp4 && mp4.size < 2.5 * 1024 * 1024, mp4 ? `${(mp4.size / 1048576).toFixed(2)} MB` : 'missing')
  const jpg = await stat(resolve(root, 'public' + v.poster)).catch(() => null)
  check(`${brand}: poster exists and is under 200 KB`, !!jpg && jpg.size < 200 * 1024, jpg ? `${Math.round(jpg.size / 1024)} KB` : 'missing')
  check(`${brand}: video and poster are in the build`, !!(await stat(resolve(dist, v.src.slice(1))).catch(() => null)) && !!(await stat(resolve(dist, v.poster.slice(1))).catch(() => null)))
  try {
    const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height:format=duration', '-of', 'json', resolve(root, 'public' + v.src)]).toString())
    const dur = Number(info.format.duration)
    const vs = info.streams.find((x) => x.codec_name === 'h264')
    check(`${brand}: H.264 1920x1080 with AAC audio, 28 to 46 seconds`, !!vs && vs.width === 1920 && vs.height === 1080 && info.streams.some((x) => x.codec_name === 'aac') && dur >= 28 && dur <= 46, `${dur.toFixed(1)} s`)
    const pj = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'json', resolve(root, 'public' + v.poster)]).toString())
    check(`${brand}: poster is 1200x675`, pj.streams[0].width === 1200 && pj.streams[0].height === 675)
  } catch {
    console.log(`SKIP  ${brand}: ffprobe not available`)
  }
  const words = (videoTranscripts[v.src] ?? []).map((line) => line[1]).join(' ')
  check(`${brand}: transcript has every listed fact and nothing else priced`, packageFacts[brand].every((f) => words.includes(f)) && (words.match(/\$[\d,]+/g) ?? []).every((p) => p === '$99'))
  check(`${brand}: voice is about the website and marketing, with only one silent line about training and tools`, !/training|tool ?kit|mixer|trowel|account manager|lutes|booklets/i.test((videoTranscripts[v.src] ?? [])[0]?.[1] ?? '') && (videoTranscripts[v.src] ?? [])[1]?.[1].includes('Plus training and the full tool kit'))
  check(`${brand}: voice opens on the website, then hosting, then leads, then VideoWave, then the upgrades`, (() => { const t = (videoTranscripts[v.src] ?? [])[0]?.[1] ?? ''; const lower = t.toLowerCase(); const at = (x) => lower.indexOf(x.toLowerCase()); return (t.startsWith('Your website.') || t.startsWith('Here\u2019s what comes with your Resin Rock package. Your website.')) && at('Your website.') >= 0 && at('Your website.') < at('Hosting is') && at('Hosting is') > 0 && at('Hosting is') < at('homeowner leads') && at('homeowner leads') < at('VideoWave login') && at('VideoWave login') < at('Want more from your site') })() && /title card, What your Resin (Rock package|Rubber starter kit) includes/.test((videoTranscripts[v.src] ?? [])[1]?.[1] ?? ''))
  check(`${brand}: no warranty or lead counts, ends with Upgrade your site today.`, !/warrant|guarantee|years?\b|\d+ leads/i.test(words) && (videoTranscripts[v.src] ?? [])[0]?.[1].endsWith('Upgrade your site today.'))
}


// Recommended badge, hash anchors and the pop-up when the package video ends.
check('Grow (the middle SEO plan) is marked Recommended on the SEO card, the section and the pick list, with a plain badge', seoPlans[1].name === 'Grow' && seoPlans.filter((p) => p.recommended).length === 1 && seoPlans[1].recommended && (html.match(/class="wu-badge"[^>]*>Recommended</g) ?? []).length === 1 && upgradeServices.find((x) => x.id === 'seo').badge === 'Recommended: Grow plan' && /item\.badge/.test(picker) && !/most popular|best value|best seller/i.test(text + picker))
check('SEO, AI chatbot and More pages have stable anchors that open the picker with that service ticked and its clip expanded', html.includes('id="upgrade-seo"') && html.includes('id="upgrade-more-pages"') && html.includes('id="upgrade-chatbot"') && /'#upgrade-seo': 'seo'/.test(page) && /'#upgrade-chatbot': 'bot'/.test(page) && /'#upgrade-more-pages': 'pages'/.test(page) && /ask\(\[id\], \{ expand: id \}\)/.test(page) && /hashchange/.test(page) && /setShown\(expand\)/.test(picker))
check('pop-up when the package video ends: once, only for the package video, never after the picker was opened, heading Upgrade your site', /onEnded=\{packageEnded\}/.test(page) && /everOpened\.current \|\| endShown\.current/.test(page) && /heading: 'Upgrade your site'/.test(page) && /heading \|\| 'What would you like to add\?'/.test(picker) && !/onEnded/.test(picker) && /onEnded=\{onEnded\}/.test(component) && /prefers-reduced-motion: reduce\) \{ \.up-scrim, \.up-panel \{ animation: none/.test(styles))

check('page clips pause and do not autoplay while the picker is open; only a clip inside the dialog plays', /closest\('\.up-panel'\)/.test(component) && /classList\.contains\('modal-open'\)/.test(component) && /MutationObserver/.test(component) && /entry\.isIntersecting && !blocked\(\)/.test(component))


// ResinRock Pro is a separate paid plan: a card with its own prices, not in the pick list, never discounted, and no video says leads go into it.
const proHtml = html.slice(html.indexOf('id="resinrock-pro"'), html.indexOf('</article>', html.indexOf('id="resinrock-pro"')))
const proCard = proHtml.replace(/<!--.*?-->/g, '')
check('ResinRock Pro card has the Starter $99, Pro $179 and Business $299 plans, the 6-month minimum and a new-tab link to resinrockpro.app', ['Starter', '$99 a month', '1 login', 'Pro', '$179 a month', '3 logins', 'Business', '$299 a month', '10 logins', '6-month minimum', 'Leads, quotes, invoices and job scheduling in one app for your crew.'].every((t) => proCard.includes(t)) && /href="https:\/\/resinrockpro\.app\/"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/.test(proCard) && proCard.includes('See ResinRock Pro plans') && resinRockPro.plans.map((p) => p.price).join() === '$99,$179,$299')
check('ResinRock Pro is not in the pick list, the picker or the deal, and gets no slash or 25% price', !upgradeServices.some((x) => /pro/i.test(x.id) || /resinrock/i.test(x.name)) && !/ResinRock Pro|resinRockPro/.test(picker) && !/deal|DealPrice/.test(proCard) && !/resinRockPro/.test(provider))
check('nothing on the page says ResinRock Pro is part of the package', !/(includes?|included|comes with|part of your (package|site))[^.]{0,60}ResinRock Pro/i.test(text) && text.split('ResinRock Pro').length - 1 === 2)
for (const v of Object.values(packageVideos)) {
  const t = (videoTranscripts[v.src] ?? [])[0]?.[1] ?? ''
  check(`${v.label}: voice does not say leads go into ResinRock Pro`, !/ResinRock Pro|Resin Rock Pro/.test(t) && !/ResinRock Pro/.test((videoTranscripts[v.src] ?? []).map((l) => l[1]).join(' ')))
}
check('clips and posters carry a ?v= cache-busting query (version 5)', /VIDEO_VERSION = 5/.test(component) && /versioned\(src\)/.test(component) && /versioned\(poster\)/.test(component))
check('hero no longer repeats the included list: it appears once, in the Your basic site card', (html.match(/<li>Five pages: Home, Services, Projects, FAQ and Contact<\/li>/g) ?? []).length === 1 && !html.includes('Already part of your site') && html.includes('wu-basic-card') && html.includes('wu-outline-button') && html.includes('See the demo'))

// Screenshots the Wavefront email uses.
for (const file of ['standard-site-desktop.jpg', 'standard-site-phone.jpg']) {
  const info = await stat(resolve(root, 'public/images/package-website', file)).catch(() => null)
  check(`${file} exists and is under 200 KB`, !!info && info.size < 200 * 1024, info ? `${Math.round(info.size / 1024)} KB` : 'missing')
  check(`${file} is in the build`, !!(await stat(resolve(dist, 'images/package-website', file)).catch(() => null)))
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
