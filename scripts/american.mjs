// British to American spelling for text a visitor can see. The published posts
// were written in British spelling and posts.js is never edited, so the split
// step (split-posts.mjs) converts them, and validate-post.mjs uses the same list
// to hold new drafts to American spelling.
//
// Left alone on purpose: tags and attributes, addresses, <code>, <pre>,
// quoted passages, and <blockquote> (except the lf-callout box, which is the
// post's own aside rather than somebody else's words).

const words = new Map()
const add = (british, american) => words.set(british, american)
const forms = (british, american, endings) => {
  for (const [b, a] of endings) add(british + b, american + a)
}
const same = (list) => list.map((ending) => [ending, ending])

// -ise and -isation. A list of stems, not a suffix rule: advertise, revise,
// promise, precise, surprise and exercise are spelled the same in both.
const ISE = [
  'agon', 'apolog', 'author', 'diar', 'capital', 'categor', 'central', 'character', 'critic', 'custom', 'digital', 'emphas',
  'familiar', 'final', 'general', 'internal', 'item', 'local', 'maxim', 'memor', 'minim', 'mobil', 'modern', 'monet',
  'normal', 'optim', 'organ', 'penal', 'personal', 'prior', 'real', 'recogn', 'special', 'stabil', 'standard',
  'summar', 'synchron', 'util', 'visual',
]
const ISE_ENDINGS = ['e', 'ed', 'es', 'er', 'ers', 'ing', 'ation', 'ations', 'able', 'ably']
for (const stem of ISE) {
  for (const prefix of ['', 'un', 'dis', 're', 'over', 'mis']) {
    for (const ending of ISE_ENDINGS) {
      // "emphasis" and "emphases" are the noun in both spellings.
      if (stem === 'emphas' && ending === 'es') continue
      add(`${prefix}${stem}is${ending}`, `${prefix}${stem}iz${ending}`)
    }
  }
}
for (const stem of ['analys', 'paralys', 'catalys']) {
  // "analyses" is also the plural of analysis, so it is not in this list.
  forms(stem, `${stem.slice(0, -1)}z`, same(['e', 'ed', 'er', 'ers', 'ing']))
}

for (const stem of ['colour', 'favour', 'behaviour', 'neighbour', 'honour', 'humour', 'rumour', 'labour', 'flavour', 'harbour', 'odour', 'vapour', 'armour', 'savour']) {
  const plain = stem.replace(/our$/, 'or')
  forms(stem, plain, same(['', 's', 'ed', 'ing', 'ful', 'fully', 'al', 'ally', 'ite', 'ites', 'able', 'ably', 'hood', 'hoods', 'ly', 'less', 'er', 'ers']))
  add(`un${stem}able`, `un${plain}able`)
  add(`dis${stem}`, `dis${plain}`)
}

for (const [british, american] of [['centre', 'center'], ['metre', 'meter'], ['millimetre', 'millimeter'], ['centimetre', 'centimeter'], ['kilometre', 'kilometer'], ['litre', 'liter'], ['fibre', 'fiber'], ['theatre', 'theater'], ['calibre', 'caliber']]) {
  add(british, american)
  add(`${british}s`, `${american}s`)
}
add('centred', 'centered')
add('centring', 'centering')

for (const stem of ['label', 'cancel', 'travel', 'model', 'remodel', 'signal', 'fuel', 'dial', 'autodial', 'total', 'channel', 'level', 'panel', 'tunnel', 'counsel', 'relabel']) {
  forms(`${stem}l`, stem, same(['ed', 'ing', 'er', 'ers']))
}

for (const [british, american] of Object.entries({
  enquiry: 'inquiry', enquiries: 'inquiries', enquire: 'inquire', enquires: 'inquires', enquired: 'inquired', enquiring: 'inquiring', enquirer: 'inquirer', enquirers: 'inquirers',
  licence: 'license', licences: 'licenses', practise: 'practice', practised: 'practiced', practising: 'practicing', defence: 'defense', offence: 'offense', pretence: 'pretense',
  grey: 'gray', greyed: 'grayed', storey: 'story', storeys: 'stories', whilst: 'while', amongst: 'among', towards: 'toward', afterwards: 'afterward', learnt: 'learned',
  programme: 'program', programmes: 'programs', cheque: 'check', cheques: 'checks', tyre: 'tire', tyres: 'tires', kerb: 'curb', kerbs: 'curbs', kerbside: 'curbside',
  aluminium: 'aluminum', cosy: 'cozy', sceptic: 'skeptic', sceptics: 'skeptics', sceptical: 'skeptical', artefact: 'artifact', artefacts: 'artifacts',
  draught: 'draft', plough: 'plow', mould: 'mold', moulds: 'molds', judgement: 'judgment', judgements: 'judgments', ageing: 'aging', manoeuvre: 'maneuver',
  enrol: 'enroll', enrols: 'enrolls', enrolment: 'enrollment', fulfil: 'fulfill', fulfils: 'fulfills', fulfilment: 'fulfillment', instalment: 'installment', instalments: 'installments',
  skilful: 'skillful', jewellery: 'jewelry', marvellous: 'marvelous', grovelling: 'groveling', queueing: 'queuing', visualiser: 'visualizer', visualisers: 'visualizers', maths: 'math',
})) add(british, american)

const applyCase = (original, american) => {
  if (original === original.toLowerCase()) return american
  if (original === original.toUpperCase()) return american.toUpperCase()
  return american[0].toUpperCase() + american.slice(1)
}

const swap = (word) => {
  const lower = word.toLowerCase()
  // Capitalized "Centre" is usually part of a place or business name.
  if (word !== lower && /^centre/.test(lower)) return word
  const american = words.get(lower)
  return american ? applyCase(word, american) : word
}

// One pass over a run of text: addresses, quote marks and words, in that order.
const TOKEN = new RegExp(
  [
    String.raw`(?<url>(?:https?:\/\/|www\.)[^\s<]+|[\w.+-]+@[\w-]+\.[\w.-]+|\b[\w-]+\.(?:com|co\.uk|org|net|ai)\b(?:\/[^\s<]*)?|(?<![\w])\/[a-z0-9][\w-]*(?:\/[\w-]*)*)`,
    String.raw`(?<open>“|&#8220;|&ldquo;)`,
    String.raw`(?<close>”|&#8221;|&rdquo;)`,
    String.raw`(?<straight>"|&quot;|&#34;)`,
    String.raw`(?<sopen>‘|&#8216;|&lsquo;)`,
    String.raw`(?<sclose>’|&#8217;|&rsquo;)`,
    String.raw`(?<apos>'|&#39;)`,
    String.raw`(?<entity>&#?\w+;)`,
    String.raw`(?<word>[A-Za-z]+)`,
  ].join('|'),
  'g',
)

const convertText = (text, quote) =>
  text.replace(TOKEN, (match, ...rest) => {
    const groups = rest.at(-1)
    const at = rest.at(-3)
    const before = text[at - 1] ?? ''
    const after = text[at + match.length] ?? ''
    const opening = (before === '' || /[\s([{>:]/.test(before)) && /\S/.test(after)
    const closing = !/[A-Za-z0-9]/.test(after)
    if (groups.open) quote.double += 1
    else if (groups.close) quote.double = Math.max(0, quote.double - 1)
    else if (groups.straight) quote.double = quote.double ? 0 : 1
    else if (groups.sopen) quote.single = 1
    else if (groups.sclose) { if (closing) quote.single = 0 }
    else if (groups.apos) {
      if (quote.single && closing) quote.single = 0
      else if (!quote.single && opening) quote.single = 1
    } else if (groups.word && !quote.double && !quote.single) return swap(match)
    return match
  })

// A quote never runs past the block it started in, so one stray mark cannot
// switch the conversion off for the rest of a post.
const BLOCK = /^<\/?(?:p|div|li|ul|ol|h[1-6]|table|thead|tbody|tr|td|th|figure|figcaption|aside|blockquote)\b/i

export function americanize(input) {
  const quote = { double: 0, single: 0 }
  const skipping = []
  return String(input)
    .split(/(<[^>]*>)/)
    .map((part) => {
      if (!part.startsWith('<')) return skipping.length ? part : convertText(part, quote)
      if (BLOCK.test(part)) { quote.double = 0; quote.single = 0 }
      const open = part.match(/^<(code|pre|blockquote|q|script|style)\b/i)?.[1]?.toLowerCase()
      const close = part.match(/^<\/(code|pre|blockquote|q|script|style)\s*>/i)?.[1]?.toLowerCase()
      if (open && !(open === 'blockquote' && /class="lf-callout"/.test(part))) skipping.push(open)
      else if (close && skipping.at(-1) === close) skipping.pop()
      return part
    })
    .join('')
}

// The British words still in a piece of text, for the draft gate.
export function britishWords(input) {
  const before = String(input).match(/[A-Za-z]+/g) ?? []
  const after = americanize(input).match(/[A-Za-z]+/g) ?? []
  return [...new Set(before.filter((word, index) => word !== after[index]))]
}
