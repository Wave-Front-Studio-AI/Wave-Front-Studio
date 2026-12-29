// Turns the next queued draft into a draft pull request for a person to approve.
// Run by .github/workflows/blog-draft-pr.yml every Monday, Wednesday and Friday.
//
//   node blog-agent/draft-pr.mjs --dry-run                 # say what it would do
//   node blog-agent/draft-pr.mjs --dry-run --today=2027-01-11
//
// It never pushes to main. Merging the pull request is the approval; the weekday
// publishing job then publishes the post on its date.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { topicFor } from '../src/data/blogPostTopics.js'
import { routes, staticPages } from '../src/routes.js'
import { validate } from './validate-post.mjs'

const root = resolve(import.meta.dirname, '..')
const queueDir = resolve(import.meta.dirname, 'queue')
const draftsDir = resolve(import.meta.dirname, 'drafts')

export const START = '2027-01-11'
export const BRANCH_PREFIX = 'blog/'
export const EMPTY_TITLE = 'Blog queue is empty'
const BLOCKED_TITLE = 'Blog drafts cannot be offered for approval'

const addDays = (iso, days) => new Date(Date.parse(`${iso}T12:00:00Z`) + days * 86400000).toISOString().slice(0, 10)

// The first Monday, Wednesday or Friday after today, on or after the start date,
// that no other post or approved draft has.
export function nextPublishDate(today, taken) {
  let date = addDays(today, 1)
  if (date < START) date = START
  const used = new Set(taken)
  while (![1, 3, 5].includes(new Date(`${date}T12:00:00Z`).getUTCDay()) || used.has(date)) date = addDays(date, 1)
  return date
}

// A fork can name its branch anything, so only this repository's own branches count.
export const ownPulls = (pulls) => pulls.filter((pull) => !pull.isCrossRepository)

// The first publishing day with nothing written for it, if `left` drafts follow
// the one dated `date`.
export function runsOutOn(date, left, taken) {
  const used = [...taken, date]
  let day = date
  for (let i = 0; i <= left; i += 1) used.push((day = nextPublishDate(day, used)))
  return day
}

export function waitingWarning(pull, today, queued) {
  const days = Math.max(0, Math.round((Date.parse(today) - Date.parse(pull.createdAt.slice(0, 10))) / 86400000))
  return `Blog pull request #${pull.number} has been open ${days} day${days === 1 ? '' : 's'}. No new post is offered until it is merged or closed. Drafts left in the queue: ${queued}.`
}

// What the checkers want a person to confirm, for the pull request text.
export async function reviewNotes(post, sourceText, existingSlugs) {
  const routePaths = new Set([...routes.map((route) => route.path), ...staticPages])
  const { warnings } = await validate(post, { existingSlugs, routePaths, source: post.slug, sourceText })
  return warnings
}

// The whole decision, with nothing read or written, so it can be tested.
export function plan({ today, queue, openBranches, takenDates }) {
  if (today < START) return { action: 'wait', reason: `the approval routine starts on ${START}` }
  if (openBranches.some((branch) => branch.startsWith(BRANCH_PREFIX))) {
    return { action: 'wait', reason: 'a blog pull request is already open: merge it or close it first' }
  }
  if (!queue.length) return { action: 'issue' }
  const [next] = [...queue].sort((a, b) => a.date.localeCompare(b.date) || a.file.localeCompare(b.file))
  return { action: 'draft', draft: next, date: nextPublishDate(today, takenDates) }
}

export async function readFolder(dir) {
  const items = []
  for (const file of (await readdir(dir).catch(() => [])).sort()) {
    if (!file.endsWith('.mjs') || file.startsWith('_')) continue
    const module = await import(pathToFileURL(resolve(dir, file)).href)
    items.push({ file, ...(module.default ?? module.post) })
  }
  return items
}

export const newYorkDate = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })

// The draft file with its real date and a header that no longer says "queued".
export const stamp = (source, date) =>
  source
    .replace(/^\/\/ Queued draft\. Not published\..*$/m, `// Approved when this pull request is merged. Publishes on ${date}.`)
    .replace(/^(\s*date:\s*)(['"])\d{4}-\d{2}-\d{2}\2/m, `$1$2${date}$2`)

const motifFor = (slug, topic) => {
  const shapes = {
    websites: 'rect(C - 140, C - 110, 280, 220, { r: 18, fill: false, sw: 10 }), rect(C - 110, C - 70, 220, 24, { r: 8, color: brand }), rect(C - 110, C + 40, 100, 40, { r: 20 })',
    'getting-found': 'circle(C - 30, C - 30, 100, { fill: false, w: 14 }), stroke(`M ${C + 45} ${C + 45} L ${C + 130} ${C + 130}`, { w: 18 }), circle(C - 30, C - 30, 20, { color: brand })',
    'answering-leads': 'rect(C - 140, C - 100, 240, 90, { r: 30, fill: false, sw: 10, color: brand }), rect(C - 80, C + 20, 220, 90, { r: 30 })',
    marketing: 'rect(C - 130, C + 20, 60, 90, { r: 8, color: brand }), rect(C - 30, C - 40, 60, 150, { r: 8, color: brand }), rect(C + 70, C - 110, 60, 220, { r: 8 })',
  }
  return `export default ({ stroke, circle, rect, C, brand }) => ({\n  '${slug}': () => [${shapes[topic]}],\n})\n`
}

export const checklist = ({ draft, date, notes = [], left, emptyFrom }) => `A new blog post is waiting for your approval. Nothing is published yet.

**${draft.title}**
It will publish on ${date}, after you approve it. If you merge later than that, it goes out the next weekday morning under that day's date.

No other post is offered until this pull request is merged or closed. Drafts left in the queue after this one: ${left}. The blog has nothing new to offer from ${emptyFrom} unless more are written (the prompt is in \`blog-agent/README.md\`).

**What the checks want you to confirm**
${notes.length ? notes.map((note) => `- [ ] ${note.replace(/@(?=\w)/g, '@\u200b')}`).join('\n') : 'The checks raised nothing. They cannot tell whether a fact is true.'}

**Before you merge**

- [ ] Wait for Vercel to post a preview link in a comment below, open it, and add \`/${draft.slug}/\` to the end of the address. The page says "Draft waiting for approval".
- [ ] Read it all the way through on your phone.
- [ ] Open every link under "Sources" and check the page says what the post says it says.
- [ ] Check prices, promises and anything about us. Cross out what is not true.
- [ ] Happy? Press **Ready for review**, then **Merge pull request**.
- [ ] Not happy? Ask for changes in a comment, or press **Close pull request**. To stop this draft being offered again, also delete its file from \`blog-agent/queue/\`.

Merging is the approval. The weekday publishing job puts the post live on its date.
`

async function main() {
  const dryRun = process.argv.includes('--dry-run')
  const today = process.argv.find((a) => a.startsWith('--today='))?.slice(8) ?? newYorkDate()
  const run = (command, args, options = {}) =>
    execFileSync(command, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], ...options })
  const step = (command, args, options) => {
    if (dryRun) return console.log(`would run: ${command} ${args.join(' ')}`)
    run(command, args, { stdio: 'inherit', ...options })
  }

  const [queue, drafts, { posts }] = await Promise.all([
    readFolder(queueDir),
    readFolder(draftsDir),
    import('../src/data/generated/posts.js'),
  ])
  // A dry run does not ask GitHub anything, so it needs no login.
  const pulls = dryRun
    ? []
    : ownPulls(JSON.parse(run('gh', ['pr', 'list', '--state', 'open', '--limit', '100', '--json', 'headRefName,isCrossRepository,number,createdAt'])))
  const takenDates = [...posts, ...drafts].map((post) => post.date)
  const result = plan({ today, queue, openBranches: pulls.map((pull) => pull.headRefName), takenDates })

  if (result.action === 'wait') {
    const forgotten = today >= START && pulls.find((pull) => pull.headRefName.startsWith(BRANCH_PREFIX))
    console.log(forgotten ? `::warning::${waitingWarning(forgotten, today, queue.length)}` : `::notice::Nothing to do: ${result.reason}.`)
    return
  }

  if (result.action === 'issue') {
    console.log('::warning::The blog queue is empty, so there is no post to offer. See blog-agent/README.md.')
    const body = 'There are no drafts waiting in blog-agent/queue/, so no blog post can be offered for approval. blog-agent/README.md has the prompt for writing the next batch.'
    const found = dryRun
      ? []
      : JSON.parse(run('gh', ['issue', 'list', '--state', 'open', '--search', `in:title "${EMPTY_TITLE}"`, '--json', 'number']))
    if (found.length) step('gh', ['issue', 'comment', String(found[0].number), '--body', `Still empty on ${today}.`])
    else step('gh', ['issue', 'create', '--title', EMPTY_TITLE, '--body', body])
    return
  }

  const { draft, date } = result
  // A closed pull request can leave its branch behind, so the name may be taken.
  const wanted = `${BRANCH_PREFIX}${draft.slug}-${date}`
  const taken = !dryRun && run('git', ['ls-remote', '--heads', 'origin', wanted]).trim()
  const branch = taken ? `${wanted}-${Date.now().toString(36)}` : wanted
  const from = `blog-agent/queue/${draft.file}`
  const to = `blog-agent/drafts/${date}-${draft.slug}.mjs`
  console.log(`Next draft: ${from}\nPublish date: ${date}\nBranch: ${branch}`)

  step('git', ['checkout', '-b', branch])
  if (!dryRun) {
    await writeFile(resolve(root, to), stamp(await readFile(resolve(root, from), 'utf8'), date), 'utf8')
    await rm(resolve(root, from))
  } else console.log(`would move: ${from} -> ${to}`)

  const card = `public/images/blog/${draft.slug}.webp`
  if (!existsSync(resolve(root, card))) {
    const motif = `blog-agent/drafts/_motifs/${draft.slug}.mjs`
    if (!dryRun) {
      await mkdir(resolve(root, 'blog-agent/drafts/_motifs'), { recursive: true })
      await writeFile(resolve(root, motif), motifFor(draft.slug, topicFor(draft)), 'utf8')
    } else console.log(`would write: ${motif}`)
    step('npm', ['run', 'cards'])
  }

  // Every gate has to pass before anybody is asked to read it.
  step('node', ['blog-agent/validate-post.mjs', to])
  step('node', ['blog-agent/anti-ai-check.mjs', to])
  step('npm', ['run', 'check'])
  step('npm', ['run', 'build'], { env: { ...process.env, SHOW_DRAFTS: '1' } })

  const source = await readFile(resolve(root, dryRun ? from : to), 'utf8')
  const notes = await reviewNotes({ ...draft, date }, source, new Set(posts.map((post) => post.slug)))
  const left = queue.length - 1
  const emptyFrom = runsOutOn(date, left, takenDates)
  if (left < 3) console.log(`::warning::The blog queue is nearly empty (${left} left after this one). Nothing new from ${emptyFrom} unless more are written.`)
  const body = checklist({ draft, date, notes, left, emptyFrom })

  step('git', ['add', '-A', 'blog-agent/queue', 'blog-agent/drafts', 'public/images/blog'])
  step('git', ['commit', '-m', `Blog draft for approval: ${draft.title}`])
  step('git', ['push', 'origin', branch])
  if (!dryRun) await writeFile(resolve(root, '.blog-pr.md'), body, 'utf8')
  else console.log(`\n--- pull request text ---\n${body}`)
  try {
    step('gh', ['pr', 'create', '--draft', '--base', 'main', '--head', branch, '--title', `Blog: ${draft.title}`, '--body-file', '.blog-pr.md'])
  } catch (error) {
    // Usually the repository setting below is off. Take back the branch pushed a
    // moment ago, so the next run starts clean, and say what to switch on.
    step('git', ['push', 'origin', '--delete', branch])
    const open = JSON.parse(run('gh', ['issue', 'list', '--state', 'open', '--search', `in:title "${BLOCKED_TITLE}"`, '--json', 'number']))
    if (!open.length) {
      step('gh', ['issue', 'create', '--title', BLOCKED_TITLE, '--body', 'GitHub refused to open the pull request for the next blog draft. In the repository, open Settings, Actions, General, and tick "Allow GitHub Actions to create and approve pull requests". The draft is still in the queue and will be offered on the next run.'])
    }
    throw error
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main()
