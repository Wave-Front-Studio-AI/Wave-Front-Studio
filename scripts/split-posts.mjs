// Turns the one big posts.js into a light index and one module per post, in
// src/data/generated/split/ (ignored by git). posts.js stays the source: the
// weekday publishing job writes to it, so it is read here and never changed.
//
//   node scripts/split-posts.mjs
//
// Runs before every build (build.mjs) and when Vite starts (vite.config.js).
// On preview builds, and locally with SHOW_DRAFTS=1, the unpublished drafts in
// blog-agent/drafts/ and blog-agent/queue/ are included too, marked as drafts.
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, stat, unlink, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { americanize } from './american.mjs'
import { topicFor } from '../src/data/blogPostTopics.js'
import { postSeoDescriptions, postSeoTitles, withBrand } from '../src/data/seo.js'

const root = resolve(import.meta.dirname, '..')
export const splitDir = resolve(root, 'src/data/generated/split')

// Production never shows a draft, whatever else is set.
export const showDraftsFor = (env) =>
  env.VERCEL_ENV !== 'production' && (env.VERCEL_ENV === 'preview' || env.SHOW_DRAFTS === '1')

const load = async (file) => import(`${pathToFileURL(file).href}?v=${(await stat(file)).mtimeMs}`)

export async function readDrafts(folders = ['drafts', 'queue']) {
  const drafts = []
  for (const folder of folders) {
    const dir = resolve(root, 'blog-agent', folder)
    for (const name of (await readdir(dir).catch(() => [])).sort()) {
      if (!name.endsWith('.mjs') || name.startsWith('_')) continue
      // A half-written draft must not stop the site from starting.
      try {
        const module = await load(resolve(dir, name))
        const post = module.default ?? module.post
        if (post?.slug && post.content) drafts.push({ post, folder, name })
      } catch (error) {
        console.warn(`split-posts: skipped blog-agent/${folder}/${name}: ${error.message}`)
      }
    }
  }
  return drafts
}

// Older posts end by pointing at the lost lead calculator, which the Growth
// Audit replaced. The old address still forwards; this saves readers the hop.
// Their teardown link also takes the one name the site uses for it.
const currentLinks = (html) =>
  html
    .replace(
      /<a href="\/lost-lead-calculator\/">[^<]*<\/a>: it takes under a minute, no signup\./g,
      '<a href="/growth-audit/">Run the Growth Audit</a>, our free calculator: seven short questions, and you see the result before any sign-up.',
    )
    .replaceAll('Request the free website audit', 'Get a free teardown')

// Sentences added to one post here, because posts.js is not edited by hand.
const additions = {
  'missed-call-text-back': [
    'and the job is still alive when she dries her hands.',
    ' Our other site covers <a href="https://www.wavefrontstudio.ai/ai-lead-follow-up/">AI lead follow-up</a> for what can happen after that first text.',
  ],
}
const withAdditions = (slug, html) => {
  const [after, extra] = additions[slug] ?? []
  return after ? html.replace(after, after + extra) : html
}

const textOf = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&#?\w+;/g, ' ')
export const readingMinutes = (html) => Math.max(1, Math.round(textOf(html).split(/\s+/).filter(Boolean).length / 225))

const ENTITIES = { '&#8217;': '’', '&#8216;': '‘', '&#8220;': '“', '&#8221;': '”', '&#8212;': ',', '&amp;': '&', '&quot;': '"', '&#215;': '×', '&nbsp;': ' ' }
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&#?\w+;/g, (m) => ENTITIES[m] ?? ' ').trim()

// Ids on the section headings, and the list the post page shows as its contents.
// The closing call to action and "Related reading" are not sections.
function sections(html) {
  const toc = []
  const stop = html.search(/<div class="lf-cta"|<aside class="lf-related"/)
  const seen = new Set()
  const content = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (match, inner, at) => {
    if (stop >= 0 && at > stop) return match
    const base = plain(inner).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
    let id = base
    for (let n = 2; seen.has(id); n += 1) id = `${base}-${n}`
    seen.add(id)
    toc.push([id, plain(inner)])
    return `<h2 id="${id}">${inner}</h2>`
  })
  return { content, toc }
}

// What the post says it rests on: the draft's sources, or the outside links in it.
function sourcesOf(post) {
  if (post.sources?.length) return post.sources.map(({ title, url }) => ({ title, url }))
  const links = [...post.content.matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .filter(([, url]) => !url.includes('wavefrontstudiollc.com'))
    .map(([, url, label]) => ({ title: plain(label), url }))
  return [...new Map(links.map((link) => [link.url, link])).values()]
}

// Three posts from the same topic that the post does not already link to,
// starting after this one so that every post is linked from a few others.
function relatedTo(entry, content, all) {
  const linked = content.match(/<aside class="lf-related">[\s\S]*?<\/aside>/)?.[0] ?? ''
  const wanted = (item) => item.slug !== entry.slug && !item.draft && !linked.includes(`href="/${item.slug}/"`)
  const rotate = (list) => {
    const at = list.findIndex((item) => item.slug === entry.slug)
    return [...list.slice(at + 1), ...list.slice(0, at + 1)]
  }
  const sameTopic = rotate(all.filter((item) => item.topic === entry.topic)).filter(wanted)
  const others = rotate(all).filter((item) => item.topic !== entry.topic && wanted(item))
  return [...sameTopic, ...others].slice(0, 3)
}

async function writeIfChanged(file, text) {
  if ((await readFile(file, 'utf8').catch(() => null)) === text) return
  await writeFile(file, text, 'utf8')
}

export async function splitPosts({ showDrafts = showDraftsFor(process.env) } = {}) {
  const { posts } = await load(resolve(root, 'src/data/generated/posts.js'))
  const published = new Set(posts.map((post) => post.slug))
  const drafts = showDrafts
    ? (await readDrafts()).filter(({ post }) => !published.has(post.slug) && /^[a-z0-9-]+$/.test(post.slug))
    : []

  const all = [...posts.map((post) => ({ post })), ...new Map(drafts.map(({ post }) => [post.slug, { post, draft: true }])).values()]
    .map(({ post, draft }) => {
      const content = americanize(withAdditions(post.slug, currentLinks(post.content)))
      const entry = {
        slug: post.slug,
        title: americanize(post.title),
        date: post.date,
        ...(post.updated ? { updated: post.updated } : {}),
        excerpt: americanize(post.excerpt),
        image: post.image && existsSync(resolve(root, 'public', post.image.slice(1))) ? post.image : null,
        topic: topicFor(post),
        minutes: readingMinutes(content),
        ...(draft ? { draft: true } : {}),
      }
      return { entry, content, post }
    })
    // Newest first; posts of the same day keep the order posts.js has them in.
    .sort((a, b) => b.entry.date.localeCompare(a.entry.date))

  const entries = all.map((item) => item.entry)
  const postsDir = resolve(splitDir, 'posts')
  await mkdir(postsDir, { recursive: true })

  for (const { entry, content, post } of all) {
    const seoTitle = postSeoTitles[entry.slug]
    const data = {
      ...entry,
      ...sections(content),
      sources: sourcesOf(post),
      seoTitle: withBrand(seoTitle ? americanize(seoTitle) : entry.title),
      seoDescription: americanize(postSeoDescriptions[entry.slug] || post.excerpt),
      related: relatedTo(entry, content, entries),
    }
    await writeIfChanged(resolve(postsDir, `${entry.slug}.js`), `export default ${JSON.stringify(data)}\n`)
  }

  // A module left over from an earlier run (a draft, say) must not be bundled.
  const current = new Set(entries.map((entry) => `${entry.slug}.js`))
  for (const name of await readdir(postsDir)) {
    if (name.endsWith('.js') && !current.has(basename(name))) await unlink(resolve(postsDir, name)).catch(() => {})
  }

  const draftSlugs = entries.filter((entry) => entry.draft).map((entry) => entry.slug)
  await writeIfChanged(resolve(splitDir, 'drafts.json'), JSON.stringify(draftSlugs))
  await writeIfChanged(
    resolve(splitDir, 'index.js'),
    `// Written by scripts/split-posts.mjs from posts.js. Do not edit.\nexport const postIndex = ${JSON.stringify(entries.filter((e) => !e.draft))}\nexport const draftIndex = ${JSON.stringify(entries.filter((e) => e.draft))}\n`,
  )
  return { count: entries.length, draftSlugs }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { count, draftSlugs } = await splitPosts()
  console.log(`split-posts: ${count} posts, ${draftSlugs.length} drafts included`)
}
