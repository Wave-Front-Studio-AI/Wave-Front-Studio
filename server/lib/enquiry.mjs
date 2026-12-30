// Says, in plain words, which form a lead filled in, what they asked about, what they wrote and how they
// found the site. The Wavefront Core app shows exactly these lines when the lead comes in.
import { interestsFor } from './repReferral.mjs'

const text = (value) => (typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim())

// Every form's source id (what the page sends) and the name the team sees.
const FORM_NAMES = {
  website: 'Website form',
  contact: 'Contact form',
  chat: 'Website chat',
  booking: 'Booked a call',
  'audit-popup': 'Free website audit pop-up',
  'free-audit': 'Free website audit',
  'growth-audit': 'Growth audit',
  'lost-leads': 'Lost lead analysis',
  'lost-lead-calculator': 'Lost lead calculator',
  'package-builder': 'Package builder',
  'package website upgrade': 'Website upgrade picker',
  'website-plan': 'Monthly website plan',
  'one-dollar-website': '$1 website form',
  'free-setup': 'Free setup offer',
  'fifteen-off': '15% off offer',
  'new year 20%': 'New Year 20% off offer',
  'rep-referral': 'Marketing help page',
  'free-ads': '90 days of free ad management',
}

// Forms whose message box is filled in by the page, so it is not the person's own words.
const PAGE_WRITES_MESSAGE = /^(package-builder|lp-|lost-leads$)/

const AD_OFFERS = {
  'ai-readiness-check': 'AI readiness check',
  'ai-business-automation-audit': 'Free AI business automation audit',
  'website-scorecard': 'Free website scorecard',
}

// The CRM's own names for what a page is about. It only ever stores names from this list.
const INTERESTS_BY_SOURCE = {
  'web-development': ['Website Development'],
  'website-plan': ['Website Development'],
  'one-dollar-website': ['Website Development'],
  'seo-service': ['Website SEO'],
  'mobile-app-development': ['Mobile App Development'],
  'social-media-strategy': ['Social Media Management'],
  'graphic-design': ['Graphic Design & Branding'],
  'digital-marketing': ['Digital Marketing & Paid Ads'],
  'free-ads': ['Digital Marketing & Paid Ads'],
  'live-visualizer': ['Live Visualizer Tool'],
  'custom-calculators': ['Custom Calculators'],
  'ai-chatbot': ['AI Chatbot Integration'],
}
const INTERESTS_BY_CHOICE = {
  'ai chatbot & automation': ['AI Chatbot Integration', 'AI Agents & Automation'],
  'web development': ['Website Development'],
  'website seo': ['Website SEO'],
}

// Answers that already have their own line, or that only say where the visit came from.
const NOT_AN_ANSWER = /^(utm_\w+|fbclid|gclid|name|company|business|email|phone|message|subject|newsletter)$/i

const words = (slug) => text(slug).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()
const sentence = (value) => (value ? value[0].toUpperCase() + value.slice(1) : '')

export function formNameFor(source) {
  const key = text(source).toLowerCase()
  if (Object.hasOwn(FORM_NAMES, key)) return FORM_NAMES[key]
  if (key.startsWith('lp-')) return `Ad landing page: ${sentence(words(key.slice(3)))}`
  // Service, trade and town pages send their own page name as the source.
  return `${sentence(words(key)).replace(/\b(seo|ai|crm)\b/gi, (match) => match.toUpperCase())} page form`
}

function askedAbout({ source, subject, labelled, offer }) {
  const picked = text(labelled.Needs) || text(labelled.Wants) || text(labelled['Interested in']) || text(labelled['What they need help with'])
  if (picked) return picked
  if (source === 'package-builder') {
    const once = text(labelled['One-time total'] || labelled['Fixed one-time fees'])
    const monthly = text(labelled.Monthly)
    return ['A package they built', once && `${once} one time`, monthly && `${monthly.replace(/\/mo$/, '')} a month`].filter(Boolean).join(', ')
  }
  if (source.startsWith('lp-')) return AD_OFFERS[offer] || sentence(words(offer))
  const plan = text(labelled.Plan)
  // "SEO services enquiry" reads better as "SEO services".
  const topic = text(subject).replace(/\s+(enquiry|inquiry|request)$/i, '')
  return [/^(website|contact)$/i.test(topic) ? 'General enquiry' : topic, plan].filter(Boolean).join(', ')
}

const PAID = /^(cpc|ppc|paid|paidsocial|paid_social|paid-social|ad|ads|display|cpm)$/i
const META = /^(facebook|fb|instagram|ig|meta|messenger)$/i

export function foundUsText({ utmSource = '', utmMedium = '', utmCampaign = '', utmContent = '', fbclid = '', gclid = '' } = {}, { rep, ad } = {}) {
  const campaign = [utmCampaign && `campaign ${utmCampaign}`, utmContent && `ad ${utmContent}`].filter(Boolean).join(', ')
  const withCampaign = (where) => (campaign ? `${where} (${campaign})` : where)
  if (rep) return `${rep.name}, Resin Rock sales rep link`
  if (gclid || (/^google$/i.test(utmSource) && PAID.test(utmMedium))) return withCampaign('Google ad')
  if (META.test(utmSource) && PAID.test(utmMedium)) return withCampaign('Facebook or Instagram ad')
  const site = /^referral:(.+)$/i.exec(utmSource)?.[1].replace(/^(www|m|l|lm)\./i, '')
  if (site) return /^(google|bing|duckduckgo|yahoo|ecosia|brave|search\.brave|yandex|baidu)\./i.test(site) ? `Search on ${site}` : `Link on ${site}`
  if (/^(google|bing)$/i.test(utmSource) && /^organic$/i.test(utmMedium)) return withCampaign(`Search on ${utmSource.toLowerCase()}`)
  if (utmSource) return withCampaign(`Link tagged ${[utmSource, utmMedium].filter(Boolean).join(' / ')}`)
  if (fbclid) return withCampaign('Link on Facebook or Instagram')
  if (ad) return `Ad ${ad} landing page`
  return 'Came straight to the site'
}

export function describeEnquiry({ body = {}, source, page = '', labelled = {}, message = '', attribution = {}, rep = null, submittedAt = '' }) {
  const key = source.toLowerCase()
  const pageWrites = PAGE_WRITES_MESSAGE.test(key)
  const own = pageWrites ? [] : [message, text(body.about), text(body.services), text(body.notes)]
  const customerMessage = [...new Set(own.filter(Boolean))].join('\n')
  const offer = text(body.offer)
  const asked = askedAbout({ source: key, subject: body.subject, labelled, offer })

  // Package builder: the quote is the answer worth keeping. Everything else is what the form asked.
  const answers = Object.entries(labelled)
    .filter(([label, value]) => text(value) && !NOT_AN_ANSWER.test(label) && !own.includes(text(value)))
    .map(([label, value]) => `${label}: ${text(value)}`)
  if (pageWrites && key === 'package-builder' && message) answers.push('', 'Their quote:', message)

  const picked = asked.split(/,\s*/).flatMap((choice) => INTERESTS_BY_CHOICE[choice.toLowerCase()] || [])
  const interests = interestsFor(text(labelled.Needs)) || (picked.length ? picked : INTERESTS_BY_SOURCE[key])
  const enquiry = {
    formName: formNameFor(source),
    formPage: page || '/',
    askedAbout: asked,
    customerMessage,
    formDetails: answers.join('\n').trim(),
    // The chat and the booking page don't pass on where the visit came from, so nothing is claimed for them.
    foundUs: /^(chat|booking)$/.test(key) ? '' : foundUsText(attribution, { rep, ad: text(body.ad) }),
    interests,
  }
  // The same facts as one note, for the places that only show a lead's notes.
  enquiry.summary = [
    `From the Wavefront website: ${enquiry.formName} (${enquiry.formPage})`,
    enquiry.askedAbout ? `Asked about: ${enquiry.askedAbout}` : '',
    enquiry.customerMessage ? `Their message: ${enquiry.customerMessage}` : '',
    enquiry.formDetails ? `Their answers:\n${enquiry.formDetails}` : '',
    enquiry.foundUs ? `How they found us: ${enquiry.foundUs}` : '',
    submittedAt ? `Sent: ${submittedAt}` : '',
  ].filter(Boolean).join('\n')
  return enquiry
}
