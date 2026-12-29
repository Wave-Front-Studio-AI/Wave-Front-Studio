// Generates one 1200x630 card per blog post into public/images/blog/<slug>.webp.
// Used both as the thumbnail on /blog/ and as the banner at the top of the post.
//   node scripts/make-post-cards.mjs            # only missing cards
//   node scripts/make-post-cards.mjs --force    # redraw everything
//
// Drawn rather than photographed, for the same reasons as make-og-card.mjs: the
// palette below is copied from :root in styles.css so the set stays in step with
// the site, and text is deliberately absent because the brand fonts ship as
// woff2, which the SVG rasteriser cannot load. The title sits in HTML next to
// the image anyway, so a card carrying words would only repeat it.
//
// Every card shares a flat background and the rotated square that sweeps across
// .kinetic-button, so the row on /blog/ reads as one family. What changes
// is the motif: a plain geometric figure standing for the subject. Adding a post
// means adding one entry to MOTIFS below.

import { mkdir, access, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { posts } from '../src/data/generated/posts.js'

const root = resolve(import.meta.dirname, '..')
const outDir = resolve(root, 'public/images/blog')
const force = process.argv.includes('--force')

// Authored in a 1200x630 coordinate space, rasterised larger. The banner on a
// post page renders about 1220 CSS px wide, so a 1200px source is already under
// 1x there and visibly soft on a retina screen. Everything below stays in the
// authoring space; only the output resolution changes.
const WIDTH = 1200
const HEIGHT = 630
const RENDER_SCALE = 2

// Copied from :root in src/styles.css.
const ink = '#0d1b2a'
const ink2 = '#143a5c'
const brand = '#3578c1'
const cyan = '#2bb3c8'

// Motifs are drawn inside a 400x400 box centred on the canvas; the helpers keep
// each one to plain shapes so they stay legible at thumbnail size.
const C = 200 // centre of the motif box
const MOTIF_SCALE = 1.3

const stroke = (d, { w = 10, color = cyan, opacity = 1, cap = 'round' } = {}) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`
const circle = (cx, cy, r, { color = cyan, opacity = 1, fill = true, w = 8 } = {}) =>
  fill
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" fill-opacity="${opacity}"/>`
    : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${w}"/>`
const rect = (x, y, w, h, { r = 10, color = cyan, opacity = 1, fill = true, sw = 8 } = {}) =>
  fill
    ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" fill-opacity="${opacity}"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${sw}"/>`

const MOTIFS = {
  // One page splitting into separate pages, one per service.
  'one-page-per-service': () => [
    rect(C - 150, C - 130, 140, 260, { r: 14, opacity: 0.25, color: brand, fill: false, sw: 8 }),
    stroke(`M ${C - 20} ${C} H ${C + 40}`, { w: 10 }),
    rect(C + 50, C - 150, 120, 80, { r: 12, fill: false, sw: 10 }),
    rect(C + 50, C - 40, 120, 80, { r: 12, fill: false, sw: 10 }),
    rect(C + 50, C + 70, 120, 80, { r: 12, fill: false, sw: 10 }),
  ],

  // A chart with a magnifier over its rising line.
  'search-console-in-fifteen-minutes': () => [
    stroke(`M ${C - 160} ${C + 120} V ${C - 120} M ${C - 160} ${C + 120} H ${C + 150}`, { w: 10, opacity: 0.3, color: brand }),
    stroke(`M ${C - 130} ${C + 70} l 70 -50 l 60 30 l 90 -110`, { w: 14 }),
    circle(C + 60, C + 20, 55, { fill: false, w: 12, color: brand, opacity: 1 }),
    stroke(`M ${C + 100} ${C + 60} l 50 50`, { w: 14, color: brand, opacity: 1 }),
  ],

  // A map pin over concentric rings: the local search radius.
  'google-business-profile-does-more-than-your-website': () => [
    circle(C, C + 40, 150, { fill: false, opacity: 0.18, w: 6, color: brand }),
    circle(C, C + 40, 100, { fill: false, opacity: 0.3, w: 6, color: brand }),
    stroke(`M ${C} ${C - 130} a 78 78 0 0 1 78 78 c 0 58 -78 148 -78 148 s -78 -90 -78 -148 a 78 78 0 0 1 78 -78 z`, { w: 12 }),
    circle(C, C - 50, 30, { color: ink, opacity: 1 }),
  ],

  // Motion lines resolving into a single fast mark.
  'nobody-waits-for-a-slow-website': () => [
    stroke(`M 20 ${C - 90} H 250`, { w: 12, opacity: 0.2, color: brand }),
    stroke(`M 60 ${C - 30} H 300`, { w: 12, opacity: 0.35, color: brand }),
    stroke(`M 30 ${C + 30} H 340`, { w: 14, opacity: 0.65 }),
    stroke(`M 90 ${C + 90} H 260`, { w: 12, opacity: 0.3, color: brand }),
    stroke(`M 300 ${C - 70} l 70 100 l -70 100`, { w: 16 }),
  ],

  // Two arrows either side of a divider: the site is doing one or the other,
  // never nothing. Falling side dimmed, rising side lit.
  'website-making-or-costing-you-money': () => [
    stroke(`M ${C} 30 V 370`, { w: 4, opacity: 0.22, color: brand }),
    // Falling
    stroke(`M 40 ${C - 90} L 150 ${C + 80}`, { w: 14, opacity: 0.45, color: brand }),
    stroke(`M 150 ${C + 80} H 100 M 150 ${C + 80} V ${C + 30}`, { w: 14, opacity: 0.45, color: brand }),
    // Rising
    stroke(`M 250 ${C + 80} L 360 ${C - 90}`, { w: 16, opacity: 1 }),
    stroke(`M 360 ${C - 90} H 310 M 360 ${C - 90} V ${C - 40}`, { w: 16, opacity: 1 }),
  ],

  // A phone outline with a single decisive tick inside it.
  'do-you-need-a-mobile-app': () => [
    rect(C - 90, C - 160, 180, 320, { r: 28, fill: false, sw: 12, opacity: 0.9 }),
    rect(C - 30, C - 148, 60, 10, { r: 5, color: brand, opacity: 0.8 }),
    stroke(`M ${C - 45} ${C + 10} l 35 40 l 65 -85`, { w: 16 }),
  ],

  // A clock face where the swept arc is the reply window.
  'why-ai-follow-up-beats-working-harder': () => [
    circle(C, C, 140, { fill: false, w: 12, opacity: 0.25, color: brand }),
    stroke(`M ${C} ${C - 140} A 140 140 0 0 1 ${C + 140} ${C}`, { w: 16 }),
    stroke(`M ${C} ${C} V ${C - 90}`, { w: 12, opacity: 0.9 }),
    stroke(`M ${C} ${C} L ${C + 70} ${C + 40}`, { w: 12, opacity: 0.6, color: brand }),
    circle(C, C, 14),
  ],

  // A funnel: many enquiries in, a countable number out.
  'what-does-a-lead-actually-cost-you': () => [
    stroke(`M 40 ${C - 130} H 360 L 230 ${C + 10} V ${C + 140} L 170 ${C + 175} V ${C + 10} Z`, { w: 12 }),
    circle(120, C - 80, 12, { color: brand, opacity: 0.7 }),
    circle(200, C - 60, 12, { color: brand, opacity: 0.5 }),
    circle(275, C - 85, 12, { color: brand, opacity: 0.7 }),
  ],

  // A keypad grid with one key lit: the calculator that answers "how much?".
  'build-a-calculator-that-sells-for-you': () => {
    const out = [rect(C - 110, C - 150, 220, 300, { r: 24, fill: false, sw: 12, opacity: 0.85 })]
    out.push(rect(C - 80, C - 120, 160, 50, { r: 10, color: brand, opacity: 0.4 }))
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        const lit = r === 2 && c === 2
        out.push(rect(C - 80 + c * 58, C - 50 + r * 58, 44, 44, {
          r: 10, opacity: lit ? 1 : 0.3, color: lit ? cyan : brand,
        }))
      }
    }
    return out
  },

  // A compounding curve that keeps climbing past the last payment.
  'seo-keeps-working-after-you-stop-paying': () => [
    stroke(`M 40 ${C + 150} H 360`, { w: 8, opacity: 0.25, color: brand }),
    stroke(`M 40 ${C + 150} C 150 ${C + 140} 230 ${C + 60} 360 ${C - 150}`, { w: 16 }),
    circle(230, C + 20, 16, { color: brand }),
    stroke(`M 230 ${C + 20} V ${C + 150}`, { w: 6, opacity: 0.45, color: brand }),
  ],

  // Scattered marks on the left, an ordered sequence on the right.
  'posting-is-not-a-social-media-strategy': () => [
    circle(70, C - 110, 14, { color: brand, opacity: 0.55 }),
    circle(130, C - 40, 14, { color: brand, opacity: 0.4 }),
    circle(60, C + 40, 14, { color: brand, opacity: 0.5 }),
    circle(140, C + 130, 14, { color: brand, opacity: 0.35 }),
    stroke(`M 240 ${C - 110} H 360`, { w: 14, opacity: 0.9 }),
    stroke(`M 240 ${C - 30} H 360`, { w: 14, opacity: 0.75 }),
    stroke(`M 240 ${C + 50} H 360`, { w: 14, opacity: 0.6 }),
    stroke(`M 240 ${C + 130} H 360`, { w: 14, opacity: 0.45 }),
  ],

  // A frame split down the middle: the same thing, imagined then seen.
  'let-them-see-it-before-they-buy-it': () => [
    rect(C - 150, C - 110, 300, 220, { r: 20, fill: false, sw: 12, opacity: 0.85 }),
    `<path d="M ${C - 150} ${C - 110} h 150 v 220 h -150 z" fill="${brand}" fill-opacity="0.16"/>`,
    stroke(`M ${C} ${C - 130} V ${C + 130}`, { w: 10, opacity: 0.9 }),
    circle(C - 75, C, 26, { color: brand, opacity: 0.45 }),
    circle(C + 75, C, 26, { color: cyan, opacity: 0.95 }),
  ],

  // A padlock: the account you hold the keys to.
  'who-owns-your-website': () => [
    rect(C - 100, C - 10, 200, 160, { r: 24, fill: false, sw: 12, opacity: 0.9 }),
    stroke(`M ${C - 60} ${C - 10} V ${C - 70} a 60 60 0 0 1 120 0 V ${C - 10}`, { w: 14 }),
    circle(C, C + 60, 18),
    stroke(`M ${C} ${C + 70} V ${C + 105}`, { w: 12 }),
  ],

  // A short list of enquiries read down the page, one picked out.
  'redesign-starts-with-your-enquiries': () => [
    rect(C - 150, C - 140, 300, 56, { r: 12, color: brand, opacity: 0.3 }),
    rect(C - 150, C - 60, 300, 56, { r: 12, opacity: 1 }),
    rect(C - 150, C + 20, 300, 56, { r: 12, color: brand, opacity: 0.3 }),
    rect(C - 150, C + 100, 300, 56, { r: 12, color: brand, opacity: 0.2 }),
    stroke(`M ${C - 120} ${C - 32} H ${C + 20}`, { w: 10, color: ink, opacity: 0.9 }),
  ],

  // A form field with an arrow that stops short of the edge.
  'your-contact-form-is-losing-enquiries': () => [
    rect(C - 140, C - 120, 280, 70, { r: 14, fill: false, sw: 10, opacity: 0.6, color: brand }),
    rect(C - 140, C - 30, 280, 70, { r: 14, fill: false, sw: 10, opacity: 0.6, color: brand }),
    stroke(`M ${C - 140} ${C + 130} H ${C + 20}`, { w: 14, opacity: 0.4, color: brand }),
    stroke(`M ${C + 40} ${C + 130} H ${C + 150} m -30 -30 l 30 30 l -30 30`, { w: 14 }),
  ],

  // A ladder of results with a promise sitting above the top rung.
  'seo-company-that-guarantees-page-one': () => [
    rect(C - 120, C + 100, 240, 36, { r: 10, color: brand, opacity: 0.3 }),
    rect(C - 120, C + 40, 240, 36, { r: 10, color: brand, opacity: 0.45 }),
    rect(C - 120, C - 20, 240, 36, { r: 10, color: brand, opacity: 0.6 }),
    rect(C - 120, C - 80, 240, 36, { r: 10, opacity: 1 }),
    circle(C, C - 135, 18, { fill: false, w: 8, opacity: 0.6 }),
  ],

  // Bars that climb, with one line above them marking what counts.
  'what-a-monthly-marketing-report-should-show': () => [
    rect(C - 130, C + 20, 50, 130, { r: 8, color: brand, opacity: 0.35 }),
    rect(C - 55, C - 40, 50, 190, { r: 8, color: brand, opacity: 0.5 }),
    rect(C + 20, C - 100, 50, 250, { r: 8, color: brand, opacity: 0.35 }),
    rect(C + 95, C - 20, 50, 170, { r: 8, opacity: 1 }),
    stroke(`M ${C - 140} ${C - 120} H ${C + 150}`, { w: 8, opacity: 0.5, color: brand }),
  ],

  // A speech bubble with a line under it ending in a stop mark.
  'a-chatbot-that-guesses-is-worse-than-none': () => [
    rect(C - 130, C - 120, 260, 160, { r: 30, fill: false, sw: 12, opacity: 0.9 }),
    stroke(`M ${C - 60} ${C + 40} l -20 50 l 70 -50`, { w: 12, opacity: 0.9 }),
    stroke(`M ${C - 70} ${C - 60} H ${C + 70}`, { w: 12, opacity: 0.4, color: brand }),
    stroke(`M ${C - 70} ${C - 10} H ${C + 10}`, { w: 12, opacity: 0.4, color: brand }),
    circle(C + 90, C + 100, 36, { fill: false, w: 12 }),
    stroke(`M ${C + 70} ${C + 100} H ${C + 110}`, { w: 12 }),
  ],

  // A magnifier over three stacked answer lines, one of them lit: is the
  // business named or not.
  'check-whether-chatgpt-or-google-ai-names-your-business': () => [
    stroke(`M ${C - 140} ${C - 110} H ${C + 20}`, { w: 12, opacity: 0.3, color: brand }),
    stroke(`M ${C - 140} ${C - 50} H ${C - 20}`, { w: 14, opacity: 1 }),
    stroke(`M ${C - 140} ${C + 10} H ${C + 40}`, { w: 12, opacity: 0.3, color: brand }),
    circle(C + 50, C + 40, 70, { fill: false, w: 14, opacity: 0.9 }),
    stroke(`M ${C + 100} ${C + 90} L ${C + 150} ${C + 140}`, { w: 16 }),
  ],

  // A gate with two doors: one open, one shut.
  'which-ai-bots-to-allow-in-robots-txt': () => [
    stroke(`M ${C - 150} ${C + 130} V ${C - 110} H ${C + 150} V ${C + 130}`, { w: 12, opacity: 0.5, color: brand }),
    stroke(`M ${C - 90} ${C + 130} V ${C - 40} H ${C - 10} V ${C + 130}`, { w: 14, opacity: 1 }),
    rect(C + 30, C - 40, 80, 170, { r: 10, fill: false, sw: 12, opacity: 0.45, color: brand }),
    stroke(`M ${C + 50} ${C + 10} L ${C + 90} ${C + 80} M ${C + 90} ${C + 10} L ${C + 50} ${C + 80}`, { w: 12, opacity: 0.45, color: brand }),
  ],

  // A short document with a small label tag: the file, and how light it is.
  'do-you-need-an-llms-txt-file': () => [
    rect(C - 100, C - 130, 200, 260, { r: 16, fill: false, sw: 12, opacity: 0.9 }),
    stroke(`M ${C - 60} ${C - 70} H ${C + 20}`, { w: 14, opacity: 1 }),
    stroke(`M ${C - 60} ${C - 20} H ${C + 60}`, { w: 12, opacity: 0.35, color: brand }),
    stroke(`M ${C - 60} ${C + 30} H ${C + 40}`, { w: 12, opacity: 0.35, color: brand }),
    stroke(`M ${C - 60} ${C + 80} H ${C + 60}`, { w: 12, opacity: 0.35, color: brand }),
  ],

  // Layers that do not line up, then one that does.
  'why-cheap-design-costs-more': () => [
    rect(C - 130, C - 120, 200, 60, { r: 12, color: brand, opacity: 0.3 }),
    rect(C - 95, C - 40, 200, 60, { r: 12, color: brand, opacity: 0.45 }),
    rect(C - 150, C + 40, 200, 60, { r: 12, color: brand, opacity: 0.35 }),
    rect(C - 110, C + 120, 240, 60, { r: 12, opacity: 1 }),
  ],
}

// Extra motifs for drafts live in blog-agent/drafts/_motifs/*.mjs, each exporting
// a function that takes the drawing helpers and returns { slug: () => [shapes] }.
// Keeps batches of new posts from all editing this file at once.
const motifsDir = resolve(import.meta.dirname, '../blog-agent/drafts/_motifs')
for (const file of await readdir(motifsDir).catch(() => [])) {
  if (!file.endsWith('.mjs')) continue
  const factory = (await import(pathToFileURL(resolve(motifsDir, file)).href)).default
  Object.assign(MOTIFS, factory({ stroke, circle, rect, C, ink, ink2, brand, cyan }))
}

// Shared scaffolding: a flat ink ground and the off-canvas rotated square. No
// gradient and no glow, per DESIGN.md.
const card = (motif) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * RENDER_SCALE}" height="${HEIGHT * RENDER_SCALE}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="${ink}"/>
  <rect x="-300" y="${HEIGHT - 80}" width="520" height="520" rx="30"
        transform="rotate(-40 -40 ${HEIGHT + 120})" fill="${ink2}"/>

  <!-- Motifs are authored in a 400x400 box, then scaled up: at the 300px card
       width used on /blog/ the unscaled figure reads as too small to identify. -->
  <g transform="translate(${WIDTH / 2} ${HEIGHT / 2}) scale(${MOTIF_SCALE}) translate(-200 -200)">
    ${motif.join('\n    ')}
  </g>
</svg>`)

await mkdir(outDir, { recursive: true })

let written = 0
let skipped = 0
const missing = []

// Drafts need their card before the validator will let them publish, and they
// are not in posts.js yet, so read them from blog-agent/drafts as well.
const draftsDir = resolve(root, 'blog-agent/drafts')
const drafts = []
for (const file of await readdir(draftsDir)) {
  if (!file.endsWith('.mjs') || file.startsWith('_')) continue
  drafts.push((await import(pathToFileURL(resolve(draftsDir, file)).href)).default)
}
const everyPost = [...posts, ...drafts.filter((d) => !posts.some((p) => p.slug === d.slug))]

for (const post of everyPost) {
  const out = resolve(outDir, `${post.slug}.webp`)
  const motif = MOTIFS[post.slug]
  // Some newer posts use a hand-made card and have no motif: a card that is
  // already there is always enough, and --force leaves those alone.
  if (!force || !motif) {
    try { await access(out); skipped += 1; continue } catch { /* not there yet */ }
  }
  if (!motif) { missing.push(post.slug); continue }

  await sharp(card(motif()))
    .webp({ quality: 90, effort: 6 })
    .toFile(out)
  written += 1
  console.log(`  ${post.slug}.webp`)
}

console.log(`\n${written} written, ${skipped} already present, ${posts.length} posts total`)
if (missing.length) {
  console.log(`\nNo motif defined for ${missing.length} post(s). Add one to MOTIFS in this file:`)
  for (const slug of missing) console.log(`  ${slug}`)
  process.exit(1)
}
