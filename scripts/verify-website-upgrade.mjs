// Checks the /website-upgrade/ page. Run after `npm run build`:  node scripts/verify-website-upgrade.mjs
import { readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { upgradeVideos } from '../src/data/websiteUpgrade.js'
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

// The form posts through deliverLead (src/formSubmission.js), which posts to /api/lead, with this source.
const page = await readFile(resolve(root, 'src/pages/WebsiteUpgrade.jsx'), 'utf8')
const sender = await readFile(resolve(root, 'src/formSubmission.js'), 'utf8')
check('form uses deliverLead with the source', /deliverLead\(/.test(page) && /source: 'Package website upgrade'/.test(page))
check('deliverLead posts to /api/lead', /'\/api\/lead\/'/.test(sender))
check('form has honeypot and consent', /<Honeypot \/>/.test(page) && /<SmsConsentField/.test(page))
check('form has the five fields', ['name', 'company', 'email', 'phone', 'want'].every((n) => page.includes(`name="${n}"`)))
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
