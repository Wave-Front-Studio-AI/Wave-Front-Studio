import { contact } from './data/site.js'
import { track } from './lib/track.js'

// Where enquiries are delivered.
//
// VITE_LEAD_ENDPOINT — a JSON endpoint that accepts the whole submission.
// Local development uses Vite's /api proxy. In production, either proxy this
// same path to the lead service or set VITE_LEAD_ENDPOINT to its HTTPS URL.
// (The long check lets the tests import this file in plain Node.)
const LEAD_ENDPOINT = (import.meta.env && import.meta.env.VITE_LEAD_ENDPOINT) || '/api/lead/'
// After this long with no answer the form says so and offers another way. It is
// longer than the server can take on its worst day (server/lib/config.mjs), so
// nobody is told a lead failed when we have it.
export const LEAD_TIMEOUT_MS = 35000

// The second home of a teardown request: a Google Apps Script web app that
// writes the sheet row and emails both the customer and the studio. It needs
// script.google.com and script.googleusercontent.com in the page's connect-src
// (scripts/prerender.mjs).
export const SHEET_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbz0eq3J-pQlg9lSTQrw-sIKVWxEtfpdoDGy0V7Wd0qW0YFnyZgGNz0JfJ-e9ewjlpzi/exec'
const SHEET_TIMEOUT_MS = 20000

// Matches the server (server/lib/normalizeLead.mjs): http and https only.
function normalizeWebsite(value) {
  const website = typeof value === 'string' ? value.trim() : ''
  if (!website) return ''
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(website) ? website : `https://${website}`
  try {
    const url = new URL(candidate)
    return url.protocol === 'http:' || url.protocol === 'https:' ? candidate : ''
  } catch {
    return ''
  }
}

// Where the visitor came from: the ad's utm_ tags, or the site that linked
// here. Kept for the visit, so an enquiry sent three pages later still says
// which ad or search brought them. The key and names are the ones the old ads
// landing page used, and the sheet script still reads them, so keep them.
const ATTRIBUTION_KEY = 'wfs_utm'
// fbclid and gclid are the click ids Meta and Google add to ad links, so a lead can be tied to the exact ad.
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid']

export function rememberAttribution() {
  try {
    const store = JSON.parse(window.sessionStorage.getItem(ATTRIBUTION_KEY) || '{}')
    const params = new URLSearchParams(window.location.search)
    let changed = false
    for (const key of UTM_KEYS) {
      const value = params.get(key)
      if (value) {
        store[key] = value.slice(0, 120)
        changed = true
      }
    }
    if (!store.utm_source && document.referrer) {
      const host = new URL(document.referrer).hostname
      if (host && host !== window.location.hostname) {
        store.utm_source = `referral:${host}`
        changed = true
      }
    }
    if (changed) window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(store))
  } catch {
    /* storage blocked or an odd referrer: the enquiry just arrives without a source */
  }
}

function attribution() {
  try {
    const store = JSON.parse(window.sessionStorage.getItem(ATTRIBUTION_KEY) || '{}')
    return Object.fromEntries(UTM_KEYS.filter((key) => typeof store[key] === 'string' && store[key]).map((key) => [key, store[key]]))
  } catch {
    return {}
  }
}

// fetch that gives up, reading the body inside the same time limit.
async function postForJson(url, options, limit) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), limit)
  try {
    const response = await fetch(url, { method: 'POST', ...options, signal: controller.signal })
    const type = response.headers.get('content-type') || ''
    // A static host can answer an unknown API path with the HTML shell. Never
    // treat that as delivery.
    if (!type.includes('json')) throw new Error('The lead API is not available.')
    return { ok: response.ok, body: await response.json() }
  } finally {
    clearTimeout(timer)
  }
}

// Only once a server confirms the lead was stored, so the conversions count
// submissions that landed rather than attempts.
function countLead(source) {
  if (typeof window === 'undefined') return
  if (typeof window.fbq === 'function') {
    window.fbq('track', 'Lead', { content_name: window.location.pathname })
  }
  track('generate_lead', { form: source })
}

async function deliverToApi(payload) {
  if (!LEAD_ENDPOINT) return false
  const { ok, body } = await postForJson(
    LEAD_ENDPOINT,
    { headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(payload) },
    LEAD_TIMEOUT_MS,
  )
  if (!ok || body.ok !== true || body.stored !== true) {
    throw new Error(body.error || 'The lead API did not confirm that the submission was stored.')
  }
  countLead(payload.source)
  return true
}

// Someone who has just sent us their details should not then be asked for
// them again by the exit popup (src/components/SitePopups.jsx).
function rememberLeadSent() {
  try {
    window.localStorage.setItem('wf-lead-sent', '1')
  } catch {
    /* storage unavailable: the popup may show once, nothing else depends on it */
  }
}

// A link that opens the visitor's own email with their answers already written
// out, for when the lead service cannot be reached. `answers` is a list of
// [label, value] pairs; empty values are left out. Long text is cut, because
// mail programs refuse very long links.
export function mailtoFallback({ subject = 'Website inquiry', intro = 'Your form did not go through, so here are my answers.', answers = [] } = {}) {
  const lines = answers
    .map(([label, value]) => [label, String(value ?? '').trim()])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value.slice(0, 300)}`)
  const body = [intro, '', ...lines].join('\r\n').slice(0, 1600)
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

export async function deliverLead(formElement, { subject, fields = [], source = 'website', extra = {} } = {}) {
  const formData = new FormData(formElement)
  if (formData.has('website')) formData.set('website', normalizeWebsite(formData.get('website')))
  const submission = Object.fromEntries(formData)

  // Labelled values so the record reads the way the form did, whichever form it
  // came from.
  const labelled = {}
  for (const [label, key, fixedValue] of fields) {
    const value = fixedValue || (key ? formData.get(key) : '')
    if (value) labelled[label] = value
  }

  // The source rides along with the labelled answers, so it lands in the
  // lead's notes the same way the ads landing page sends it.
  const visit = attribution()
  Object.assign(labelled, { utm_source: 'direct', ...visit })

  const stored = await deliverToApi({
    ...submission,
    ...extra,
    source,
    subject,
    page: typeof window === 'undefined' ? '' : window.location.pathname,
    labelled,
  })

  if (stored) {
    formElement.reset()
    rememberLeadSent()
    return 'submitted'
  }

  throw new Error('The lead API did not store the submission.')
}

// A request from the teardown page goes to two places at once: the lead API and
// the sheet. The visitor sees success if either one confirms, so a lead is never
// lost because one side is down. Field names match what the sheet script expects.
// The Growth Audit and the exit dialog use the same form but only the lead API:
// the sheet's script sends its own email, written for the teardown page.
const SHEET_SOURCES = ['free-audit']
export async function deliverTeardown(formElement, { source = 'free-audit', subject, message = '', extraFields = [] } = {}) {
  const data = new FormData(formElement)
  const value = (key) => String(data.get(key) || '').trim()
  const visit = { utm_source: 'direct', ...attribution() }
  // The sheet has no columns for the boxes a visitor ticks, so they travel in
  // the message: if only the sheet gets through, the consent is still on record.
  const ticked = [
    ['email newsletter', 'email_marketing_consent'],
    ['texts about this request', 'sms_consent'],
    ['marketing texts', 'sms_marketing_consent'],
  ]
    .filter(([, key]) => value(key))
    .map(([label, key]) => `${label} (wording ${value(`${key}_version`)})`)
  const sheetPayload = {
    name: value('name'),
    email: value('email'),
    phone: value('phone'),
    website: normalizeWebsite(value('website')),
    message: [message, ticked.length ? `Ticked: ${ticked.join(', ')}` : ''].filter(Boolean).join('\n\n'),
    subject: 'Free Website Performance Audit',
    source,
    pageUrl: typeof window === 'undefined' ? '' : `${window.location.origin}${window.location.pathname}`,
    utm_source: visit.utm_source || '',
    utm_medium: visit.utm_medium || '',
    utm_campaign: visit.utm_campaign || '',
    utm_content: visit.utm_content || '',
    website_url: value('website_url'),
  }

  const toApi = deliverLead(formElement, {
    subject: subject || 'Free website teardown request',
    source,
    extra: { message },
    fields: [
      ['Name', 'name'],
      ['Phone', 'phone'],
      ['Email', 'email'],
      ['Website', 'website'],
      ['Message', null, message],
      // Only the teardown page's own leads carry its name.
      ...(source === 'free-audit' ? [['Subject', null, 'Free Website Performance Audit'], ['Landing page', null, 'Free Website Audit - v3']] : []),
      ['Newsletter', 'email_marketing_consent'],
      // What the form told them, for whoever works the lead.
      ['Promised', null, 'Teardown by email within 48 hours, Monday to Friday'],
      ...extraFields.map(([label, fixed]) => [label, null, fixed]),
    ],
  })
  const toSheet = SHEET_SOURCES.includes(source)
    ? postForJson(
        SHEET_ENDPOINT,
        { headers: { 'content-type': 'text/plain;charset=utf-8' }, body: JSON.stringify(sheetPayload) },
        SHEET_TIMEOUT_MS,
      )
    : Promise.reject(new Error('This form does not use the sheet.'))

  // Once the lead API has it, nobody needs to wait for the slower sheet. The
  // sheet only decides the answer when the API could not store the lead.
  const sheetDone = toSheet.then(({ ok, body }) => ok && body?.ok === true && body?.stored === true).catch(() => false)
  try {
    return await toApi
  } catch (error) {
    if (!(await sheetDone)) throw error
    countLead(source)
    formElement.reset()
    rememberLeadSent()
    return 'submitted'
  }
}
