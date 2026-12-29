// Gate a blog draft against the house contract before it reaches the site.
//
// Two sets of rules. Drafts approved before the January 2027 change keep the old
// ones. Anything in queue/, or dated 2027-01-11 or later, is held to the new
// contract (STRICT below).
//
// The thresholds below are not invented: they were measured across the posts
// already published on this site, so a passing draft is one that looks like the
// rest of the blog. See CONTENT-CONTRACT.md for the reasoning.
//
//   node blog-agent/validate-post.mjs                 # every draft in drafts/
//   node blog-agent/validate-post.mjs <file.mjs>      # one draft (npm run blog:check <file>)
//   node blog-agent/validate-post.mjs --live          # audit the published posts
//
// Exits non-zero if any draft has an error. Warnings never block; they mark the
// places a human has to confirm something a script cannot.

import { readdir, readFile, access } from 'node:fs/promises'
import { resolve, basename, dirname } from 'node:path'
import { pathToFileURL } from 'node:url'
import { posts as livePosts } from '../src/data/generated/posts.js'
import { routes, staticPages } from '../src/routes.js'
import { contact, blogAuthor } from '../src/data/site.js'
import { blogTopics } from '../src/data/blogTopics.js'
import { namedTopic } from '../src/data/blogPostTopics.js'
import { britishWords } from '../scripts/american.mjs'
import { antiAiCheck, describe } from './anti-ai-check.mjs'

const root = resolve(import.meta.dirname, '..')
const draftsDir = resolve(import.meta.dirname, 'drafts')

/* --------------------------------------------------------------- measured */
// Ranges observed across the published posts, widened just enough that a good
// piece is not rejected for being forty words long or short.
const LIMITS = {
  words: [900, 1060],       // observed 923-1029
  excerpt: [110, 170],      // observed 114-158
  h2: [5, 10],              // observed 6-9, includes the CTA and Related headings
  relatedLinks: 3,          // every published post links exactly three
}

export const STRICT_FROM = '2027-01-11'
const STRICT = { words: [900, 1400] }
export const isStrict = (post, queued = false) => queued || String(post?.date) >= STRICT_FROM

// Wording that means the post leans on something outside this site.
const OUTSIDE_FACT = /\d+(\.\d+)?\s?(%|percent)|\baccording to\b|\b(Google|Meta|Microsoft|Apple|Twilio|the FCC|the FTC|the IRS)(&#8217;s|'s|’s)? (says|publishes|requires|recommends|rates|reports|states|guidelines|help|documentation|rules)\b/i

const ENTITIES = {
  '&#8217;': "'", '&#8216;': "'", '&#8220;': '"', '&#8221;': '"',
  '&#8212;': '—', '&#8211;': '–', '&rarr;': '→', '&amp;': '&',
  '&nbsp;': ' ', '&quot;': '"', '&lt;': '<', '&gt;': '>',
}

const decode = (s) => s.replace(/&#?\w+;/g, (m) => ENTITIES[m] ?? ' ')
const stripTags = (s) => s.replace(/<[^>]+>/g, ' ')

// Fold typography so a quote still matches its source when one copy uses curly
// apostrophes and the other uses straight ones, or an em dash where the data
// file has a hyphen. Without this, byte-identical prose compares as different.
const foldTypography = (s) => s
  .replace(/[‘’ʼ]/g, "'")
  .replace(/[“”]/g, '"')
  .replace(/[‒-―−]/g, '-')
  .replace(/…/g, '...')

const normalise = (s) =>
  foldTypography(decode(stripTags(s))).replace(/\s+/g, ' ').trim().toLowerCase()
const countWords = (html) =>
  decode(stripTags(html)).split(/\s+/).filter((w) => /[a-z0-9]/i.test(w)).length
const count = (html, re) => (html.match(re) ?? []).length

/* ------------------------------------------------- claims to check by hand */
// Figures and client quotes are the two things a writer is most likely to make
// up. These only warn: a script cannot tell whether either one is real.
const NUMBER = '(?:\\d+(?:\\.\\d+)?|one|two|three|four|five|six|seven|eight|nine|ten)'
const PEOPLE = '(?:customers|clients|homeowners|buyers|people|consumers|visitors|searchers|searches|callers|leads|businesses)'
const STATISTIC = new RegExp(
  `\\d+(?:\\.\\d+)?\\s?(?:%|percent\\b)|\\b${NUMBER} (?:in|out of)(?: every)? (?:\\d+|ten|five)\\b(?: ${PEOPLE})?`
  + `|\\b${NUMBER}(?:x| times) (?:more|less|as) (?:likely|often)\\b|\\b(?:most|half|a third|two thirds|three quarters) of (?:all )?${PEOPLE}\\b`,
  'i',
)
// Words that say a figure or a quoted line is imagined rather than reported.
const WORKED_EXAMPLE = /^say\b|\bsay (a|an|you|your)\b|\b(let's say|suppose|imagine|picture|for example|for instance|invented|made[- ]up)\b/i
// An announced example covers its whole section, table included.
const EXAMPLE_SECTION = /\b(invented|made[- ]up|hypothetical) (example|figures|numbers)\b/i
const HYPOTHETICAL = /\b(think about|imagine|picture|suppose|the last time|the next time)\b/i
const CLIENT = '(?:client|customer|homeowner)s?'
const SAID = '(?:said|says|told|wrote|writes|put it|texted|emailed)'
const ATTRIBUTION = new RegExp(
  `\\b${CLIENT}\\b[^.?!"]{0,40}\\b${SAID}\\b|\\b${SAID}\\b[^.?!"]{0,25}\\b(?:a|one|our) ${CLIENT}\\b`
  + `|\\b(?:one of our|a client of ours|our) ${CLIENT}\\b|\\bas (?:a|one) [^."]{0,30}\\bput it\\b|"\\s*(?:said|says) (?!Google|Meta|Apple|Microsoft)(?-i:[A-Z])[a-z]+`,
  'i',
)
const QUOTED = /"[^"]*?\S+\s+\S+\s+\S+[^"]*?"/

export function unsupportedClaims(content) {
  const found = []
  const blocks = content.split(/<\/(?:p|li|tr|h2|h3|figcaption)>/)
  const linked = (block) => /href="https?:/.test(block ?? '')
  let exampleSection = false
  blocks.forEach((block, i) => {
    const text = foldTypography(decode(stripTags(block))).replace(/\s+/g, ' ').trim()
    if (/<h2/.test(block)) exampleSection = false
    if (EXAMPLE_SECTION.test(text)) exampleSection = true
    if (QUOTED.test(text) && ATTRIBUTION.test(text) && !HYPOTHETICAL.test(text)) {
      found.push(`quote attributed to a client, confirm a real person said it (client quotes are not used): "${text.slice(0, 100)}"`)
    }
    const figure = text.match(STATISTIC)?.[0]
    // A figure is covered by a source link in its own block or the one beside it.
    if (figure && !exampleSection && !WORKED_EXAMPLE.test(text) && ![blocks[i - 1], block, blocks[i + 1]].some(linked)) {
      found.push(`confirm the source for "${figure}", there is no source link near it: "${text.slice(0, 100)}"`)
    }
  })
  return found
}

/* ------------------------------------------------------------------ rules */
export async function validate(post, { existingSlugs, routePaths, source, alreadyPublished = false, queued = false, sourceText = '' }) {
  const errors = []
  const warnings = []
  const err = (m) => errors.push(m)
  const warn = (m) => warnings.push(m)

  for (const field of ['slug', 'title', 'date', 'excerpt', 'image', 'content']) {
    if (typeof post?.[field] !== 'string' || !post[field].trim()) err(`missing or empty field: ${field}`)
  }
  if (errors.length) return { errors, warnings }

  const { slug, title, date, excerpt, image, content } = post
  const strict = !alreadyPublished && isStrict(post, queued)

  // --- identity
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) err(`slug is not lowercase-kebab: ${slug}`)
  if (!alreadyPublished) {
    if (existingSlugs.has(slug)) err(`slug already published: ${slug}`)
    if (routePaths.has(`/${slug}/`)) err(`slug collides with an existing route: /${slug}/`)
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) err(`date is not YYYY-MM-DD: ${date}`)
  if (Number.isNaN(Date.parse(`${date}T00:00:00`))) err(`date is not a real date: ${date}`)
  // A published post must not claim a later date than the day it went live.
  if (alreadyPublished && date > new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })) {
    err(`published post is dated in the future: ${date}`)
  }

  // --- card image, used both as the /blog/ thumbnail and the banner on the post
  if (image !== `/images/blog/${slug}.webp`) {
    err(`image should be /images/blog/${slug}.webp, got ${image}`)
  } else {
    try {
      await access(resolve(root, 'public', image.slice(1)))
    } catch {
      // A queued draft has its card drawn when its pull request is opened.
      ;(queued ? warn : err)(`card not generated yet: add a motif for "${slug}" to scripts/make-post-cards.mjs, then run npm run cards`)
    }
  }

  // --- length
  const words = countWords(content)
  const [wMin, wMax] = strict ? STRICT.words : LIMITS.words
  if (words < wMin || words > wMax) err(`word count ${words} outside the house range ${wMin}-${wMax}`)
  const [eMin, eMax] = LIMITS.excerpt
  if (excerpt.length < eMin || excerpt.length > eMax) err(`excerpt ${excerpt.length} chars, house range is ${eMin}-${eMax}`)
  if (title.length > 95) warn(`title is ${title.length} chars; published titles stay under about 80`)

  // --- required shape
  if (!content.startsWith('<div class="lf-article">')) err('content must open with <div class="lf-article">')
  if (!content.endsWith('</div>')) err('content must close the lf-article wrapper')
  if (count(content, /class="lf-standfirst"/g) !== 1) err('exactly one lf-standfirst paragraph is required')
  if (count(content, /class="lf-cta"/g) !== 1) err('exactly one lf-cta block is required')
  if (count(content, /class="lf-related"/g) !== 1) err('exactly one lf-related aside is required')
  if (count(content, /<h1/g) > 0) err('no <h1>: the page template renders the title')

  const h2 = count(content, /<h2>/g)
  const [hMin, hMax] = LIMITS.h2
  if (h2 < hMin || h2 > hMax) err(`${h2} <h2> headings, house range is ${hMin}-${hMax}`)

  const related = content.match(/<aside class="lf-related">[\s\S]*?<\/aside>/)?.[0] ?? ''
  const relatedLinks = count(related, /href=/g)
  if (relatedLinks !== LIMITS.relatedLinks) err(`lf-related has ${relatedLinks} links, every published post has ${LIMITS.relatedLinks}`)

  // --- structural balance
  for (const [tag, open, close] of [['div', /<div\b/g, /<\/div>/g], ['aside', /<aside\b/g, /<\/aside>/g],
    ['figure', /<figure\b/g, /<\/figure>/g], ['table', /<table\b/g, /<\/table>/g],
    ['ul', /<ul\b/g, /<\/ul>/g], ['ol', /<ol\b/g, /<\/ol>/g], ['blockquote', /<blockquote\b/g, /<\/blockquote>/g]]) {
    const o = count(content, open); const c = count(content, close)
    if (o !== c) err(`unbalanced <${tag}>: ${o} open, ${c} close`)
  }

  // --- links
  const hrefs = [...content.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
  for (const href of new Set(hrefs)) {
    if (href.startsWith('tel:')) {
      // Accept any number the site actually publishes, not just the primary one.
      const published = new Set(
        [contact?.phone, contact?.phoneAlt, contact?.supportPhone]
          .filter(Boolean)
          .map((p) => p.replace(/\D/g, '')),
      )
      const digits = href.replace(/\D/g, '')
      if (published.size && !published.has(digits)) {
        err(`phone link ${href} is not a number published in src/data/site.js`)
      }
      continue
    }
    if (/^https?:/.test(href)) { warn(`external link, confirm it is live: ${href}`); continue }
    if (href.startsWith('#')) continue
    if (!routePaths.has(href) && href !== `/${slug}/`) err(`internal link does not resolve to a route: ${href}`)
  }

  // --- no client quotes in posts
  // Client reviews are the live Google ones on the site, and Google's terms do
  // not allow copying them into pages. lf-quote is still fine for the studio's
  // own pull quotes, which carry no attribution or Wavefront Studio's.
  for (const block of content.match(/<blockquote class="lf-quote">[\s\S]*?<\/blockquote>/g) ?? []) {
    const attribution = normalise([...block.matchAll(/<em>([\s\S]*?)<\/em>/g)].at(-1)?.[1] ?? '')
      .replace(/^[-–—]\s*/, '')
    const selfAttributed = attribution === '' || /^wavefront studio( llc)?$/.test(attribution)
    if (!selfAttributed) err(`lf-quote attributed to "${attribution}": client quotes are not used in posts; link to the Google reviews instead`)
  }

  // --- images are optional, but must exist and be described
  for (const img of content.match(/<img[^>]*>/g) ?? []) {
    const src = img.match(/src="([^"]+)"/)?.[1]
    if (!src) { err('an <img> has no src'); continue }
    if (!/alt="[^"]+"/.test(img)) err(`image has no alt text: ${src}`)
    if (!/loading="lazy"/.test(img)) warn(`image is not lazy-loaded: ${src}`)
    if (src.startsWith('/')) {
      try { await access(resolve(root, 'public', src.slice(1))) }
      catch { err(`image file not found in public/: ${src}`) }
    }
  }

  // --- things a script cannot verify, but a human must
  const plain = decode(stripTags(content))
  for (const claim of unsupportedClaims(content)) warn(claim)
  for (const m of plain.matchAll(/\b(?:studies|research|a study|survey|report)\s+(?:show|shows|found|finds|says)\b/gi)) warn(`vague sourcing: "${m[0]}" — name the source or cut it`)
  for (const m of plain.matchAll(/\b(guarantee[ds]?|guaranteed results|#1|number one|the best in|always works|never fails|risk-free)\b/gi)) warn(`promise-shaped wording: "${m[0]}" — the site does not make guarantees`)
  if (count(content, /class="lf-callout"/g) === 0) warn('no lf-callout; every published post has one')

  // --- the January 2027 contract
  if (strict) {
    const british = britishWords(`${title} <p>${excerpt}</p> ${content}`)
    if (british.length) err(`British spelling, use American: ${british.slice(0, 8).join(', ')}`)
    if (post.author && post.author !== blogAuthor.name) err(`author must be ${blogAuthor.name}`)
    if (post.topic && !blogTopics.some((t) => t.slug === post.topic)) err(`unknown topic "${post.topic}"`)
    if (!namedTopic(post)) err(`no topic: add topic: one of ${blogTopics.map((t) => t.slug).join(', ')}`)

    const sources = post.sources ?? []
    for (const s of sources) {
      if (!s?.title || !/^https:\/\//.test(s?.url ?? '')) err(`each source needs a title and an https url: ${JSON.stringify(s)}`)
    }
    const outside = `${title} ${excerpt} ${stripTags(content)}`.match(OUTSIDE_FACT)
    if (!sources.length && (outside || /href="https?:/.test(content))) {
      err(`sources are required: the post relies on an outside fact ("${outside?.[0] ?? 'external link'}")`)
    }

    const cta = content.match(/<div class="lf-cta">[\s\S]*?<\/div>/)?.[0] ?? ''
    if (!/href="\/(growth-audit|free-website-audit)\/"/.test(cta)) err('lf-cta must link to /growth-audit/ or /free-website-audit/')
    if (/waiving setup fees|free website audit|href="\/free-setup\/"/i.test(content)) err('old offer wording: use the Growth Audit or the free teardown')

    const tells = antiAiCheck(post, sourceText)
    for (const item of tells.failures) err(`writing: ${describe(item)}`)
    for (const item of tells.notes) warn(`writing: ${describe(item)}`)
  }

  // --- AI-writing tells (DESIGN.md, "Copy"). Em dashes are an error because no
  // published post uses them; the rest are prompts to rewrite the sentence.
  const dashes = count(`${title} ${excerpt} ${plain}`, /—/g)
  if (dashes) err(`${dashes} em dash${dashes === 1 ? '' : 'es'}: rewrite each as a full stop, comma, colon or parentheses`)
  for (const m of plain.matchAll(/\S\s[–-]\s(?!Wavefront Studio)\S/g)) warn(`dash used as punctuation: "${m[0]}"`)
  for (const m of plain.matchAll(/\b(delve|tapestry|testament to|seamless(?:ly)?|cutting-edge|game-changer|unlock|elevate|supercharge|leverage|in today's|not just|whether you're|world-class|next-level)\b/gi)) {
    warn(`AI-writing tell: "${m[0]}" — say the specific thing instead`)
  }

  return { errors, warnings, stats: { words, h2, excerpt: excerpt.length, source } }
}

/* ------------------------------------------------------------------- main */
// Only run the CLI when invoked directly, so publish-post.mjs can reuse validate().
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main()
}

async function main() {
const args = process.argv.slice(2)
const live = args.includes('--live')
const files = args.filter((a) => !a.startsWith('--'))

const routePaths = new Set([...routes.map((r) => r.path), ...staticPages])
const publishedSlugs = new Set(livePosts.map((p) => p.slug))

let targets = []
if (live) {
  targets = livePosts.map((p) => ({ post: p, source: `live:${p.slug}` }))
} else {
  const inFolder = async (dir) => (await readdir(dir).catch(() => []))
    .filter((f) => f.endsWith('.mjs') && !f.startsWith('_'))
    .map((f) => resolve(dir, f))
  const list = files.length ? files : [...await inFolder(draftsDir), ...await inFolder(resolve(import.meta.dirname, 'queue'))]
  for (const f of list) {
    const mod = await import(pathToFileURL(resolve(f)).href)
    targets.push({
      post: mod.default ?? mod.post,
      source: basename(f),
      queued: basename(dirname(resolve(f))) === 'queue',
      sourceText: await readFile(f, 'utf8'),
    })
  }
}

if (!targets.length) {
  console.log('No drafts found. Copy blog-agent/drafts/_template.mjs into blog-agent/queue/ to start one.')
  process.exit(0)
}

let failed = 0
for (const { post, source, queued, sourceText } of targets) {
  // A draft kept as a record of an already-published post is not a failure; its
  // slug is legitimately taken. Re-check everything else about it.
  const shipped = live || publishedSlugs.has(post?.slug)
  const { errors, warnings, stats } = await validate(post, {
    existingSlugs: publishedSlugs, routePaths, source, alreadyPublished: shipped, queued, sourceText,
  })

  const label = post?.slug ?? source
  if (errors.length) {
    failed += 1
    console.log(`\nFAIL  ${label}  (${source})`)
    for (const e of errors) console.log(`   error:   ${e}`)
  } else {
    const state = shipped && !live ? 'LIVE ' : 'PASS '
    console.log(`\n${state} ${label}  ${stats.words} words, ${stats.h2} h2, ${stats.excerpt}-char excerpt`)
  }
  for (const w of warnings) console.log(`   review: ${w}`)
}

console.log(`\n${targets.length} checked, ${failed} failing`)
process.exit(failed ? 1 : 0)
}
