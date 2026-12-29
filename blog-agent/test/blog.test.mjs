import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { posts } from '../../src/data/generated/posts.js'
import { namedTopic } from '../../src/data/blogPostTopics.js'
import { antiAiCheck } from '../anti-ai-check.mjs'
import { nextPublishDate, plan, readFolder, stamp } from '../draft-pr.mjs'
import { isStrict, validate } from '../validate-post.mjs'

const root = resolve(import.meta.dirname, '../..')
const drafts = await readFolder(resolve(root, 'blog-agent/drafts'))
const queue = await readFolder(resolve(root, 'blog-agent/queue'))
const published = new Set(posts.map((post) => post.slug))
const context = (extra) => ({ existingSlugs: published, routePaths: new Set(['/growth-audit/', '/free-website-audit/']), source: 'test', ...extra })

test('every published post and every draft has a topic', () => {
  const missing = [...posts, ...drafts, ...queue].filter((post) => !namedTopic(post)).map((post) => post.slug)
  assert.deepEqual(missing, [], 'add these to src/data/blogPostTopics.js or give the draft a topic')
})

test('the drafts approved before the change still pass', () => {
  const waiting = drafts.filter((draft) => !published.has(draft.slug) && !isStrict(draft))
  for (const draft of waiting) {
    // The command line resolves links against the real routes; so must this run.
    const run = spawnSync(process.execPath, ['blog-agent/validate-post.mjs', `blog-agent/drafts/${draft.file}`], { cwd: root, encoding: 'utf8' })
    assert.equal(run.status, 0, run.stdout)
  }
})

test('every queued draft passes the new gates', () => {
  for (const draft of queue) {
    const run = spawnSync(process.execPath, ['blog-agent/validate-post.mjs', `blog-agent/queue/${draft.file}`], { cwd: root, encoding: 'utf8' })
    assert.equal(run.status, 0, run.stdout)
  }
})

test('the new rules refuse British spelling, missing sources and the old offer', async () => {
  const bad = {
    slug: 'bad-draft', title: 'A test title', date: '2027-02-01', topic: 'websites',
    excerpt: 'x'.repeat(120), image: '/images/blog/bad-draft.webp',
    content: '<div class="lf-article"><p class="lf-standfirst">We organise enquiries. 40% of them vanish.</p><div class="lf-cta"><a href="/free-setup/">waiving setup fees</a></div></div>',
  }
  const { errors } = await validate(bad, context({ queued: true }))
  for (const expected of [/British spelling/, /sources are required/, /lf-cta must link/, /old offer/]) {
    assert.ok(errors.some((error) => expected.test(error)), `expected an error matching ${expected}`)
  }
})

test('the anti-AI check flags what it should and leaves plain writing alone', () => {
  const fails = (text) => antiAiCheck({ content: `<p>${text}</p>` }).failures.length
  assert.ok(fails('It is not a website, it is a growth partner.'))
  assert.ok(fails('Whether you\u2019re a roofer or a paver, we help.'))
  assert.ok(fails('Unlock more leads.'))
  assert.ok(fails('Fast pages \u2014 more calls.'))
  assert.ok(antiAiCheck({ content: '<h2>Why it matters</h2>' }).failures.length)
  assert.equal(fails('It is a crude sum. It is still better than guessing.'), 0)
  assert.equal(fails('Call the number on your own site from your phone.'), 0)
})

test('publishing refuses anything in the queue', () => {
  if (!queue.length) return
  const run = spawnSync(process.execPath, ['blog-agent/publish-post.mjs', `blog-agent/queue/${queue[0].file}`, '--dry-run'], { cwd: root, encoding: 'utf8' })
  assert.equal(run.status, 1)
  assert.match(run.stdout, /waiting for approval/)
})

test('the next date is a free Monday, Wednesday or Friday from the start date', () => {
  assert.equal(nextPublishDate('2026-12-28', []), '2027-01-11')
  assert.equal(nextPublishDate('2027-01-11', []), '2027-01-13')
  assert.equal(nextPublishDate('2027-01-11', ['2027-01-13', '2027-01-15']), '2027-01-18')
})

test('one pull request at a time, an issue when empty, nothing before the start', () => {
  const draft = { file: 'a.mjs', date: '2027-01-11', slug: 'a' }
  const base = { today: '2027-01-11', queue: [draft], openBranches: [], takenDates: [] }
  assert.equal(plan(base).action, 'draft')
  assert.equal(plan({ ...base, today: '2027-01-08' }).action, 'wait')
  assert.equal(plan({ ...base, openBranches: ['blog/other'] }).action, 'wait')
  assert.equal(plan({ ...base, openBranches: ['fix/nav'] }).action, 'draft')
  assert.equal(plan({ ...base, queue: [] }).action, 'issue')
})

test('approving a draft gives it its real date and keeps the rest', async () => {
  const source = "// Queued draft. Not published. Scheduled for 2027-01-11.\nexport default {\n  date: '2027-01-11',\n  title: 'x',\n}\n"
  const stamped = stamp(source, '2027-01-20')
  assert.match(stamped, /date: '2027-01-20'/)
  assert.match(stamped, /Approved when this pull request is merged/)
  assert.ok((await readFile(resolve(root, 'blog-agent/publish-post.mjs'), 'utf8')).includes("'topic'"))
})
