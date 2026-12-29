// Publish a validated draft into the site.
//
//   node blog-agent/publish-post.mjs blog-agent/drafts/my-post.mjs
//   node blog-agent/publish-post.mjs --all          # every draft in drafts/
//   node blog-agent/publish-post.mjs --all --dry-run
//   node blog-agent/publish-post.mjs --all --merged-only   # what the daily job runs
//
// Two files change, and only these two:
//   src/data/generated/posts.js  – the post object, prepended (newest first,
//                                  because BlogIndex renders the array in order)
//   src/routes.js                – the slug, so the router and the prerenderer
//                                  both know the URL exists
//
// Merging a draft's pull request is the approval. Files in queue/ have not been
// approved by anybody and are refused. With --merged-only, a file in drafts/
// that did not arrive through a merged pull request is held too (approval.mjs).
//
// The draft is validated first and refused if it fails. The write is textual so
// the existing entries keep their formatting and the diff stays readable, and it
// is idempotent: a slug already present is skipped rather than duplicated.

import { readFile, writeFile, readdir } from 'node:fs/promises'
import { resolve, basename, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isApproved } from './approval.mjs'
import { validate } from './validate-post.mjs'
import { posts } from '../src/data/generated/posts.js'
import { routes, staticPages } from '../src/routes.js'

const root = resolve(import.meta.dirname, '..')
const POSTS_FILE = resolve(root, 'src/data/generated/posts.js')
const ROUTES_FILE = resolve(root, 'src/routes.js')
const draftsDir = resolve(import.meta.dirname, 'drafts')

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const all = args.includes('--all')
const mergedOnly = args.includes('--merged-only')
const files = args.filter((a) => !a.startsWith('--'))

/* ------------------------------------------------------------- load drafts */
let list = files
if (all || !list.length) {
  list = (await readdir(draftsDir).catch(() => []))
    .filter((f) => f.endsWith('.mjs') && !f.startsWith('_'))
    .map((f) => resolve(draftsDir, f))
}
if (!list.length) {
  console.log('Nothing to publish. New drafts go in blog-agent/queue/ and reach drafts/ when their pull request is merged.')
  process.exit(0)
}

const queueDir = resolve(import.meta.dirname, 'queue')
const unapproved = list.filter((f) => `${resolve(f)}${sep}`.toLowerCase().startsWith(`${queueDir}${sep}`.toLowerCase()))
if (unapproved.length) {
  console.log(`Refused: ${unapproved.map((f) => basename(f)).join(', ')} is waiting for approval in blog-agent/queue/.`)
  console.log('A draft is approved when its pull request is merged, which moves it to drafts/.')
  process.exit(1)
}

const drafts = []
for (const f of list) {
  const mod = await import(pathToFileURL(resolve(f)).href)
  drafts.push({ post: mod.default ?? mod.post, source: basename(f), file: resolve(f) })
}

/* ---------------------------------------------------------------- validate */
const publishedSlugs = new Set(posts.map((p) => p.slug))
const routePaths = new Set([...routes.map((r) => r.path), ...staticPages])

// A post goes out on its date, not before: a future date on a live page reads
// as wrong to readers and to Google. Drafts dated later are held, not refused,
// so --all can publish whatever is due and leave the rest for their week.
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })

const ready = []
let blocked = 0
for (const { post, source, file } of drafts) {
  if (publishedSlugs.has(post?.slug)) {
    console.log(`skip   ${post.slug} — already published`)
    continue
  }
  if (typeof post?.date === 'string' && post.date > today) {
    console.log(`hold   ${post.slug} — dated ${post.date}; publish on or after that day`)
    continue
  }
  if (mergedOnly && !isApproved(file)) {
    console.log(`::warning::Held ${source}: no merged pull request brought this version to main. Move it to blog-agent/queue/ so it is offered for approval.`)
    continue
  }
  const { errors, warnings } = await validate(post, { existingSlugs: publishedSlugs, routePaths, source })
  if (errors.length) {
    blocked += 1
    console.log(`\nREFUSED  ${post?.slug ?? source}`)
    for (const e of errors) console.log(`   error:  ${e}`)
    continue
  }
  for (const w of warnings) console.log(`   review: ${post.slug}: ${w}`)
  // A late merge or a missed run must not backdate a post: it carries the day it goes live.
  if (post.date < today) console.log(`   ${post.slug}: was dated ${post.date}, publishing as ${today}`)
  ready.push(post.date < today ? { ...post, date: today } : post)
}

if (blocked) {
  console.log(`\n${blocked} draft(s) failed validation. Nothing was written.`)
  process.exit(1)
}
if (!ready.length) {
  console.log('\nNothing new to publish.')
  process.exit(0)
}

/* ------------------------------------------------------------------- write */
// These files are CRLF in this repo. Preserve whatever each one already uses,
// so publishing never shows up as a whole-file line-ending change in the diff.
const eolOf = (src) => (src.includes('\r\n') ? '\r\n' : '\n')

// Match the two-space object style already in posts.js.
const asObjectLiteral = (post, eol) => {
  const keys = ['slug', 'title', 'date', 'updated', 'topic', 'excerpt', 'image', 'sources', 'content']
    .filter((key) => post[key] !== undefined)
  return [
    '  {',
    ...keys.map((key, i) =>
      `    ${JSON.stringify(key)}: ${JSON.stringify(post[key])}${i < keys.length - 1 ? ',' : ''}`),
    '  }',
  ].join(eol)
}

let postsSrc = await readFile(POSTS_FILE, 'utf8')
const postsEol = eolOf(postsSrc)
const opener = postsSrc.match(/export const posts = \[\r?\n/)
if (!opener) throw new Error('posts.js: could not find the posts array opener')
const block = ready.map((p) => asObjectLiteral(p, postsEol)).join(`,${postsEol}`) + `,${postsEol}`
postsSrc = postsSrc.slice(0, opener.index + opener[0].length)
  + block
  + postsSrc.slice(opener.index + opener[0].length)

let routesSrc = await readFile(ROUTES_FILE, 'utf8')
const routesEol = eolOf(routesSrc)
const slugBlock = routesSrc.match(/const postSlugs = \[([\s\S]*?)\]/)
if (!slugBlock) throw new Error('routes.js: could not find postSlugs')
const additions = ready
  .filter((p) => !slugBlock[1].includes(`'${p.slug}'`))
  .map((p) => `${routesEol}  '${p.slug}',`)
  .join('')
routesSrc = routesSrc.slice(0, slugBlock.index + 'const postSlugs = ['.length)
  + slugBlock[1].replace(/\s*$/, '') + additions + routesEol
  + routesSrc.slice(slugBlock.index + slugBlock[0].length - 1)

if (dryRun) {
  console.log(`\nDry run. Would publish ${ready.length}:`)
  for (const p of ready) console.log(`   ${p.date}  /${p.slug}/  ${p.title}`)
  process.exit(0)
}

await writeFile(POSTS_FILE, postsSrc, 'utf8')
await writeFile(ROUTES_FILE, routesSrc, 'utf8')

console.log(`\nPublished ${ready.length}:`)
for (const p of ready) console.log(`   ${p.date}  /${p.slug}/  ${p.title}`)
console.log('\nNext: npm run check && npm run build, then review the page before deploying.')
