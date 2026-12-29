// What is next on the blog and what is missing. Run: npm run blog:next
import { existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { posts } from '../src/data/generated/posts.js'
import { newYorkDate, nextPublishDate, readFolder, START } from './draft-pr.mjs'

const here = import.meta.dirname
const [queue, drafts] = await Promise.all([readFolder(resolve(here, 'queue')), readFolder(resolve(here, 'drafts'))])
const published = new Set(posts.map((post) => post.slug))
const today = newYorkDate()

console.log('Approved and waiting for their date:')
const waiting = drafts.filter((draft) => !published.has(draft.slug))
for (const draft of waiting) console.log(`  ${draft.date}  ${draft.title}`)
if (!waiting.length) console.log('  none')

console.log('\nIn the queue, not approved yet (oldest first):')
for (const draft of queue) {
  const card = existsSync(resolve(here, '..', 'public', draft.image.slice(1)))
  console.log(`  ${draft.date}  ${draft.title}${card ? '' : '  (card drawn when its pull request opens)'}`)
}
if (!queue.length) console.log('  none: write the next batch (see blog-agent/README.md)')
else console.log(`\nNext pull request: "${queue[0].title}", publishing ${nextPublishDate(today, [...posts, ...drafts].map((p) => p.date))}${today < START ? ` (routine starts ${START})` : ''}`)

const have = new Set([...queue, ...drafts, ...posts].map((post) => post.slug))
const missing = []
for (const file of (await readdir(resolve(here, 'calendar')).catch(() => [])).filter((f) => f.endsWith('.json'))) {
  for (const item of JSON.parse(await readFile(resolve(here, 'calendar', file), 'utf8'))) {
    if (!have.has(item.slug)) missing.push(item)
  }
}
console.log('\nOn the calendar but not written yet:')
for (const item of missing) console.log(`  ${item.date}  ${item.title}`)
if (!missing.length) console.log('  nothing')
