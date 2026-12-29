import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import test from 'node:test'
import { americanize, britishWords } from './american.mjs'
import { showDraftsFor, splitDir, splitPosts } from './split-posts.mjs'
import { posts } from '../src/data/generated/posts.js'

test('visible British spelling becomes American, keeping capitals', () => {
  assert.equal(americanize('<p>Organise your enquiries. Colour matters.</p>'), '<p>Organize your inquiries. Color matters.</p>')
  assert.equal(americanize('ENQUIRY behaviour, labelled, travelling, licence'), 'INQUIRY behavior, labeled, traveling, license')
  assert.equal(americanize('the centre of the page'), 'the center of the page')
})

test('names and words that only look British are left alone', () => {
  for (const text of ['The Riverside Centre', 'advertise, surprise, promise, exercise, precise', 'our four hour tour', 'a catalogue', 'the analyses']) {
    assert.equal(americanize(text), text)
  }
})

test('tags, attributes, addresses, code and quoted words are not touched', () => {
  for (const text of [
    '<a href="/your-contact-form-is-losing-enquiries/" data-colour="grey">x</a>',
    'see /redesign-starts-with-your-enquiries/ or https://example.com/colour',
    '<code>colour: grey</code>',
    '<pre>organise()</pre>',
    '<blockquote class="lf-quote"><p>Organise the colours.</p></blockquote>',
    'They wrote \u201cplease organise my enquiry\u201d yesterday',
    'They wrote &#8220;advanced optimisation&#8221; to us',
    'the button said "Enquire" in small type',
    'the label &#8216;Enquiry&#8217; on the form',
  ]) assert.equal(americanize(text), text, text)
})

test('the callout box is the post speaking, so it is converted', () => {
  assert.match(americanize('<blockquote class="lf-callout"><p>Colour</p></blockquote>'), /Color/)
})

test('an unclosed quote does not switch conversion off for the next paragraph', () => {
  assert.equal(americanize('<p>a 6" colour swatch</p><p>colour</p>'), '<p>a 6" colour swatch</p><p>color</p>')
})

test('britishWords lists what a draft still has to change', () => {
  assert.deepEqual(britishWords('We organise the colour.'), ['organise', 'colour'])
  assert.deepEqual(britishWords('We organize the color.'), [])
})

test('drafts show on previews only, never on production', () => {
  assert.equal(showDraftsFor({ VERCEL_ENV: 'preview' }), true)
  assert.equal(showDraftsFor({ SHOW_DRAFTS: '1' }), true)
  assert.equal(showDraftsFor({}), false)
  assert.equal(showDraftsFor({ VERCEL_ENV: 'production', SHOW_DRAFTS: '1' }), false)
})

test('a production split carries no trace of drafts', async () => {
  const withDrafts = await splitPosts({ showDrafts: true })
  assert.ok(withDrafts.draftSlugs.length > 0)
  const clean = await splitPosts({ showDrafts: false })
  assert.deepEqual(clean.draftSlugs, [])
  const files = await readdir(resolve(splitDir, 'posts'))
  assert.equal(files.length, posts.length)
  const everything = (await Promise.all(files.map((file) => readFile(resolve(splitDir, 'posts', file), 'utf8')))).join('') +
    (await readFile(resolve(splitDir, 'index.js'), 'utf8'))
  for (const slug of withDrafts.draftSlugs) assert.ok(!everything.includes(slug), `${slug} leaked into a production split`)
})
