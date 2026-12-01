// Checks the /website-upgrade/ page. Run after `npm run build`:  node scripts/verify-website-upgrade.mjs
import { readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { upgradeServices, upgradeVideos } from '../src/data/websiteUpgrade.js'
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
for (const [name, price] of expected) check(`price from data: ${name} ${price}`, text.includes(price))
const shown = new Set(text.match(/\$[\d,]+/g) ?? [])
const allowed = new Set([...expected.map(([, p]) => p), '$99'])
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
check('services are tick boxes (any number), with Not sure yet', /type="checkbox"/.test(picker) && upgradeServices.map((x) => x.name).join('|') === 'Custom design|More pages|Monthly SEO|Not sure yet')
check('each service has What\u2019s this? with its clip, one at a time', /What’s this\?/.test(picker) && /shown === item\.id \? <ServiceVideo/.test(picker) && upgradeServices.filter((x) => x.video).length === 3)
check('at least one service is required', /Tick at least one/.test(picker) && (picker.match(/!picked\.length/g) ?? []).length >= 2)
check('all chosen services go in the request', /name="wants"/.test(picker) && /name="message"/.test(picker) && /\['Wants', 'wants'\]/.test(picker))
check('success only after deliverLead resolves', /await deliverLead[\s\S]*setDone\(true\)/.test(picker) && /catch \{\s*setStatus\(`We could not send/.test(picker))
// What the lead service stores: every chosen service reaches the CRM notes.
const { normalizeLead } = await import('../server/lib/normalizeLead.mjs')
const picked = upgradeServices.slice(0, 3).map((x) => x.name).join(', ')
const stored = normalizeLead({ name: 'Test', company: 'Test Co', email: 'a@b.co', phone: '5555555', source: 'Package website upgrade', page: '/website-upgrade/', message: `Package website upgrade: ${picked}`, wants: picked, labelled: { Wants: picked } })
check('every chosen service lands in the lead notes', upgradeServices.slice(0, 3).every((x) => stored.notes.includes(x.name)) && stored.source === 'Package website upgrade')
check('old bottom form is gone', !/id="upgrade-form"/.test(html) && !/<form/.test(html) && !/UpgradeForm/.test(page) && !html.includes('Send my request'))
check('hero and each section open the pop-up', (page.match(/ask\(\[?'?/g) ?? []).length >= 4 && /ask\(\['design'\]\)/.test(page) && /ask\(\['pages'\]\)/.test(page) && /ask\(\['seo'\]\)/.test(page) && /<AskButton onClick=\{\(\) => ask\(\)\}>Ask about an upgrade/.test(page))
check('three Ask about this buttons in the sections', (html.match(/Ask about this/g) ?? []).length === 3)
check('package builder and contact links', html.includes('href="/package-builder/"') && html.includes('href="/contact/"') && html.includes('tel:'))


// One explainer clip per service, each inside its own block next to that service's prices.
const blocks = html.split('class="wu-block"').slice(1)
check('three service blocks on the page', blocks.length === 3, `${blocks.length}`)
const order = [['design', 'A custom design'], ['pages', 'More pages'], ['seo', 'Monthly SEO']]
const component = await readFile(resolve(root, 'src/components/ServiceVideo.jsx'), 'utf8')
check('clip player has sound button, reduced-motion check and preload none', component.includes('Tap for sound') && component.includes('prefers-reduced-motion') && component.includes('preload="none"') && component.includes('IntersectionObserver'))
for (const [key, heading] of order) {
  const v = upgradeVideos[key]
  const file = v.src.replace(/^\//, 'public/')
  const poster = v.poster.replace(/^\//, 'public/')
  const mp4 = await stat(resolve(root, file)).catch(() => null)
  check(`${key}: video exists and is under 4 MB`, !!mp4 && mp4.size > 100 * 1024 && mp4.size < 4 * 1024 * 1024, mp4 ? `${(mp4.size / 1048576).toFixed(2)} MB` : 'missing')
  const jpg = await stat(resolve(root, poster)).catch(() => null)
  check(`${key}: poster exists and is under 200 KB`, !!jpg && jpg.size < 200 * 1024, jpg ? `${Math.round(jpg.size / 1024)} KB` : 'missing')
  check(`${key}: video and poster are in the build`, !!(await stat(resolve(dist, v.src.slice(1))).catch(() => null)) && !!(await stat(resolve(dist, v.poster.slice(1))).catch(() => null)))
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,width,height:format=duration', '-of', 'json', resolve(root, file)]).toString()
    const info = JSON.parse(out)
    const codecs = info.streams.map((x) => x.codec_name)
    const dur = Number(info.format.duration)
    const vs = info.streams.find((x) => x.codec_name === 'h264')
    check(`${key}: H.264 1920x1080 with AAC audio, 15 to 25 seconds`, !!vs && vs.width === 1920 && vs.height === 1080 && codecs.includes('aac') && dur >= 15 && dur <= 25, `${dur.toFixed(1)} s`)
  } catch {
    console.log(`SKIP  ${key}: ffprobe not available`)
  }
  const chunk = blocks.find((b) => b.includes(v.src)) ?? ''
  check(`${key}: clip is inside the "${heading}" block`, chunk.includes(heading) && chunk.includes(v.poster) && chunk.split('</section>')[0].includes('wu-plan'))
  check(`${key}: preload none and starts muted`, /<video[^>]*preload="none"[^>]*>/.test(chunk) && /<video[^>]*\bmuted\b[^>]*>|<video[^>]*muted=""/.test(chunk))
  const words = (videoTranscripts[v.src] ?? []).map((line) => line[1]).join(' ')
  check(`${key}: transcript present, no prices or dashes`, words.length > 200 && !/[$\d–—]/.test(words))
  check(`${key}: Want this nudge in the narration`, words.includes('Send the form below'))
}

// Screenshots the Wavefront email uses.
for (const file of ['standard-site-desktop.jpg', 'standard-site-phone.jpg']) {
  const info = await stat(resolve(root, 'public/images/package-website', file)).catch(() => null)
  check(`${file} exists and is under 200 KB`, !!info && info.size < 200 * 1024, info ? `${Math.round(info.size / 1024)} KB` : 'missing')
  check(`${file} is in the build`, !!(await stat(resolve(dist, 'images/package-website', file)).catch(() => null)))
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
