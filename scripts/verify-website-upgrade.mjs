// Checks the /website-upgrade/ page. Run after `npm run build`:  node scripts/verify-website-upgrade.mjs
import { readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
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

// Screenshots the Wavefront email uses.
for (const file of ['standard-site-desktop.jpg', 'standard-site-phone.jpg']) {
  const info = await stat(resolve(root, 'public/images/package-website', file)).catch(() => null)
  check(`${file} exists and is under 200 KB`, !!info && info.size < 200 * 1024, info ? `${Math.round(info.size / 1024)} KB` : 'missing')
  check(`${file} is in the build`, !!(await stat(resolve(dist, 'images/package-website', file)).catch(() => null)))
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
