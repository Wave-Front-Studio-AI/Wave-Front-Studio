// Checks the Basic package website demo at public/demos/package-basic/ and its screenshots.
//   node scripts/verify-package-demo.mjs            checks public/
//   node scripts/verify-package-demo.mjs --dist     also checks the built dist/ (run after `npm run build`)
// Prints PASS or FAIL for each check and exits 1 on any FAIL.
import { readFile, stat } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const bases = [resolve(root, 'public')]
if (process.argv.includes('--dist')) bases.push(resolve(root, 'dist'))

let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`)
}
const size = async (p) => (await stat(p).catch(() => null))?.size ?? null

const PAGES = ['index.html', 'services/index.html', 'projects/index.html', 'faq/index.html', 'contact/index.html', 'privacy/index.html']
const TOWNS = ['tampa', 'clearwater', 'st-petersburg'].map((t) => `service-area/${t}/index.html`)
const IMAGES = [
  ['images/package-website/basic-site-desktop.jpg', 200_000],
  ['images/package-website/basic-site-phone.jpg', 200_000],
  ['images/package-website/premium-site-desktop.jpg', 200_000],
]

for (const base of bases) {
  const label = base.endsWith('dist') ? 'dist' : 'public'
  for (const [img, max] of IMAGES) {
    const s = await size(resolve(base, img))
    check(`${label}: ${img} exists and is under ${max / 1000} KB`, s !== null && s > 0 && s < max, s === null ? 'missing' : `${s} bytes`)
  }
  const demo = resolve(base, 'demos/package-basic')
  for (const page of [...PAGES, ...TOWNS]) {
    const file = resolve(demo, page)
    const html = await readFile(file, 'utf8').catch(() => null)
    if (html === null) { check(`${label}: demo page ${page} exists`, false, 'missing'); continue }
    check(`${label}: ${page} is noindex`, /<meta name="robots" content="noindex/.test(html))
    check(`${label}: ${page} has no external script file and no rooted links`, !/<script[^>]+src=/.test(html) && !/(?:href|src)="\/(?!\/)/.test(html))
    check(`${label}: ${page} does not mention the reference site`, !/titan/i.test(html))
    if (page === 'contact/index.html') check(`${label}: quote form is off with a demo note`, /This is a demo/.test(html) && /disabled/.test(html))
    // every local file the page points to is there
    const refs = [...html.matchAll(/(?:href|src)="([^":#?]+\.[a-z0-9]+|[^":#?]*\/|\.\.?)(?:[?#][^"]*)?"/gi)].map((m) => m[1]).filter((r) => !r.startsWith('tel') && !r.startsWith('mailto'))
    const missing = []
    for (const r of refs) {
      const target = resolve(dirname(file), r.endsWith('/') ? `${r}index.html` : r)
      if ((await size(target)) === null) missing.push(r)
    }
    check(`${label}: ${page} links and files all exist`, missing.length === 0, missing.slice(0, 3).join(', '))
  }
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
