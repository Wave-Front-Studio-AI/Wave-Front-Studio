// Flags the habits that make writing read as machine-made.
//
//   node blog-agent/anti-ai-check.mjs <draft.mjs> [more.mjs]
//
// "fail" lines must be rewritten (exit code 1). "look" lines are for a person to
// judge. Line numbers point into the draft file when the text can be found there.
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const BANNED = [
  'seamless', 'seamlessly', 'cutting-edge', 'cutting edge', 'unlock', 'unlocks', 'unlocking', 'elevate', 'elevates', 'world-class', 'transform',
  'transforms', 'transformative', 'game-changer', 'game changer', "in today's", 'supercharge', 'take your business to the next level', 'next level',
  'delve', 'tapestry', 'testament to', 'leverage', 'leveraging', 'look no further', 'in the digital age', 'ever-evolving', 'fast-paced',
]

const RULES = [
  [/\u2014/, 'em dash: use a full stop, comma, colon or parentheses'],
  [/\s[\u2013-]\s/, 'a dash used as punctuation'],
  [/\b(it|this|that)(('s| is) not|'s no| isn't) [^.?!;]{1,60}[.;,] (it|this|that)('s| is)\b/i, '"it\'s not X, it\'s Y" shape: say what it is'],
  [/\bnot (just|only|merely) [^.?!]{1,70}\bbut\b/i, '"not just X but Y" shape: say what it is'],
  [/\bwhether (you're|you are) [^.?!]{1,70}\bor\b/i, '"whether you\'re X or Y": name the one reader'],
  [/\b\d+[- ](person|people)\b.{0,30}\b(team|agency|studio|company)\b|\bteam of \d+/i, 'team size: the site does not state it'],
]

const GENERIC_HEADINGS = /^(introduction|overview|conclusion|final thoughts|key takeaways|in summary|summary|wrapping up|getting started|best practices|the basics|why (it|this) matters|the benefits|benefits|tips and tricks|the importance of .+|everything you need to know.*|the ultimate guide.*|common mistakes( to avoid)?|take action( today)?|next steps)$/i

const ENTITIES = { '&#8217;': "'", '&#8216;': "'", '&#8220;': '"', '&#8221;': '"', '&#8212;': '\u2014', '&mdash;': '\u2014', '&#8211;': '\u2013', '&ndash;': '\u2013', '&amp;': '&', '&nbsp;': ' ', '&quot;': '"' }
const clean = (html) =>
  html.replace(/<[^>]+>/g, '').replace(/&#?\w+;/g, (m) => ENTITIES[m] ?? ' ').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim()

// The post as a list of text blocks: each paragraph, heading, list item or cell.
export const blocksOf = (content) =>
  content
    .split(/(?=<(?:p|h2|h3|li|td|th|figcaption)\b)|<\/(?:p|h2|h3|li|td|th|figcaption)>/)
    .map((chunk) => ({ text: clean(chunk), heading: /^<h[23]\b/.test(chunk), related: /<aside|<ul|<ol/.test(chunk) && !/^<(p|li)/.test(chunk) }))
    .filter((block) => block.text)

const sentences = (text) => text.split(/(?<=[.?!])\s+/).filter(Boolean)
const TRIPLE = /\b[\w'-]+(?: [\w'-]+){0,2}, [\w'-]+(?: [\w'-]+){0,2},? (?:and|or) [\w'-]+/g

export function antiAiCheck(post, source = '') {
  const failures = []
  const notes = []
  const lineOf = (text) => {
    const probe = text.slice(0, 18).split(/['"&<\u2014]/)[0]
    const at = probe.length > 5 ? source.indexOf(probe) : -1
    return at < 0 ? null : source.slice(0, at).split('\n').length
  }
  const report = (list, text, reason) => list.push({ line: lineOf(text), reason, text: text.slice(0, 110) })

  const blocks = [
    { text: clean(post.title ?? '') },
    { text: clean(post.excerpt ?? '') },
    ...blocksOf(post.content ?? ''),
  ]
  let triples = 0
  for (const { text, heading } of blocks) {
    const lower = text.toLowerCase()
    for (const phrase of BANNED) {
      if (new RegExp(`(^|[^a-z])${phrase}($|[^a-z])`).test(lower)) report(failures, text, `banned phrase "${phrase}": say the specific thing`)
    }
    for (const [pattern, reason] of RULES) if (pattern.test(text)) report(failures, text, reason)
    if (heading && GENERIC_HEADINGS.test(text)) report(failures, text, 'a heading any agency could use: say what this section claims')
    triples += text.match(TRIPLE)?.length ?? 0

    let run = []
    for (const sentence of sentences(text)) {
      const length = sentence.split(' ').length
      run = run.length && Math.abs(length - run[0]) <= 1 ? [...run, length] : [length]
      if (run.length === 4 && length > 4) report(notes, sentence, 'four sentences of the same length in a row: vary the rhythm')
    }
  }
  // A script cannot tell a padded three from a real one, so this is only a note.
  if (triples >= 5) report(notes, '', `${triples} three-part lists in one post: keep the ones with three real items`)
  return { failures, notes }
}

export const describe = ({ line, reason, text }) => `${line ? `line ${line}: ` : ''}${reason}${text ? `  [${text}]` : ''}`

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let failed = 0
  for (const file of process.argv.slice(2)) {
    const module = await import(pathToFileURL(resolve(file)).href)
    const { failures, notes } = antiAiCheck(module.default ?? module.post, await readFile(file, 'utf8'))
    console.log(`${failures.length ? 'FAIL' : 'PASS'}  ${file}`)
    for (const item of failures) console.log(`   fail: ${describe(item)}`)
    for (const item of notes) console.log(`   look: ${describe(item)}`)
    failed += failures.length ? 1 : 0
  }
  process.exit(failed ? 1 : 0)
}
