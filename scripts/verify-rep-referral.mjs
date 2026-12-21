// Checks the built rep referral page in dist/. Run after `npm run build`.
//   node scripts/verify-rep-referral.mjs
// Prints PASS or FAIL for each check and exits 1 on any FAIL.
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { REP_FAQ, REP_KEYS, REP_SERVICES } from '../src/data/repReferral.js'
import { REPS } from '../server/lib/repReferral.mjs'
import { siteOrigin } from '../src/data/site.js'

const dist = resolve(import.meta.dirname, '../dist')
let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}
const decode = (text) => text.replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const plainText = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())

const page = await readFile(resolve(dist, 'marketing-help/index.html'), 'utf8')
const sitemap = await readFile(resolve(dist, 'sitemap.xml'), 'utf8')
const visible = plainText(page.match(/<body[\s\S]*<\/body>/i)?.[0] ?? page)

check('one h1', (page.match(/<h1[\s>]/g) ?? []).length === 1)
check('noindex, follow', /<meta name="robots" content="noindex, follow"/.test(page))
check('out of sitemap.xml', !sitemap.includes('/marketing-help/'))
check('no em or en dashes in visible text', !/[–—]/.test(visible), (visible.match(/.{0,25}[–—].{0,25}/) ?? [''])[0])
check('no price or dollar amounts', !/\$\d/.test(visible))
check('no digits that look like invented numbers (days, percents, years of experience)', !/\b\d+\s*(%|percent|days?|hours?|years?)\b/i.test(visible), (visible.match(/.{0,20}\b\d+\s*(%|percent|days?|hours?|years?)\b.{0,20}/i) ?? [''])[0])
check('every service is on the page', REP_SERVICES.every((item) => visible.includes(item.title)))
check('every service line comes from services.js (none undefined)', REP_SERVICES.every((item) => item.covers.length > 0 && item.covers.every(Boolean)))
check('every FAQ question is on the page', REP_FAQ.every(([question]) => visible.includes(decode(question))))
check('form has the request fields', ['name="need"', 'name="name"', 'name="company"', 'name="email"', 'name="phone"', 'name="about"'].every((field) => page.includes(field)))
check('submit button text', visible.includes('Send my request'))
check('page does not name a rep before the visitor has a link (no tag in prerender)', !/sent you here/.test(visible))
check('page tags and server tags match', JSON.stringify(Object.keys(REP_KEYS)) === JSON.stringify(Object.keys(REPS)) && Object.keys(REPS).every((key) => REPS[key].first === REP_KEYS[key]))
console.log(`Links to give out: ${Object.keys(REP_KEYS).map((key) => `${siteOrigin}/marketing-help/?ref=${key}`).join('  ')}`)
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
