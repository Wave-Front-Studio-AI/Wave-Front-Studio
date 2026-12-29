import assert from 'node:assert/strict'
import test from 'node:test'
import { loadConfig } from '../server/lib/config.mjs'
import { LEAD_TIMEOUT_MS, SHEET_ENDPOINT, deliverLead, deliverTeardown, mailtoFallback } from './formSubmission.js'

// A browser small enough for these functions: a form, storage, the two tags.
class FakeFormData {
  constructor(form) {
    this.map = new Map(Object.entries(form.values))
  }
  has(key) {
    return this.map.has(key)
  }
  get(key) {
    return this.map.get(key) ?? null
  }
  set(key, value) {
    this.map.set(key, value)
  }
  [Symbol.iterator]() {
    return this.map.entries()
  }
}
globalThis.FormData = FakeFormData

let events, calls
function setup(answer) {
  events = []
  calls = []
  globalThis.window = {
    location: { pathname: '/free-website-audit/', origin: 'https://example.test' },
    localStorage: { setItem() {} },
    sessionStorage: { getItem: () => '{"utm_source":"meta","utm_campaign":"c1"}', setItem() {} },
    fbq: (...args) => events.push(['fbq', args[1]]),
    gtag: (_, name, params) => events.push([name, params.form]),
  }
  globalThis.fetch = (url, options) => {
    calls.push({ url, body: JSON.parse(options.body), headers: options.headers })
    return answer(url, options)
  }
}
const json = (body, ok = true) =>
  Promise.resolve({ ok, headers: { get: () => 'application/json' }, json: () => Promise.resolve(body) })
const stored = () => json({ ok: true, stored: true })
const down = () => Promise.reject(new TypeError('offline'))
const newForm = () => ({
  values: { name: 'Sam Lee', email: 'sam@example.test', phone: '941 555 0100', website: 'example.test', website_url: '' },
  resets: 0,
  reset() {
    this.resets += 1
  },
})

test('generate_lead and the Meta Lead fire once, only when stored', async () => {
  setup(stored)
  const form = newForm()
  await deliverLead(form, { source: 'growth-audit' })
  assert.deepEqual(events, [['fbq', 'Lead'], ['generate_lead', 'growth-audit']])
  assert.equal(form.resets, 1)

  setup(() => json({ ok: true, stored: false }, false))
  await assert.rejects(deliverLead(newForm(), {}))
  assert.deepEqual(events, [])
})

test('the API call gives up after 12 seconds', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  setup((_, options) => new Promise((resolve, reject) => options.signal.addEventListener('abort', () => reject(new Error('aborted')))))
  const attempt = assert.rejects(deliverLead(newForm(), {}), /aborted/)
  t.mock.timers.tick(LEAD_TIMEOUT_MS)
  await attempt
  // The checks, a failed merge, the save after it, then the email instead.
  const server = loadConfig({})
  assert.ok(LEAD_TIMEOUT_MS > server.base44ChecksMs + 2 * server.base44TimeoutMs + 5000)
})

test('a teardown goes to both places with the sheet field names', async () => {
  setup(stored)
  await deliverTeardown(newForm(), {})
  const sheet = calls.find((call) => call.url === SHEET_ENDPOINT)
  const api = calls.find((call) => call.url === '/api/lead/')
  assert.deepEqual(Object.keys(sheet.body), [
    'name', 'email', 'phone', 'website', 'message', 'subject', 'source', 'pageUrl',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'website_url',
  ])
  assert.equal(sheet.headers['content-type'], 'text/plain;charset=utf-8')
  assert.equal(sheet.body.website, 'https://example.test')
  assert.equal(sheet.body.utm_source, 'meta')
  assert.equal(api.body.source, 'free-audit')
  assert.equal(api.body.website, 'https://example.test')
  assert.equal(api.body.labelled.utm_campaign, 'c1')
  assert.equal(api.body.labelled['Website'], 'https://example.test')
  assert.equal(events.filter(([name]) => name === 'fbq').length, 1)
})

test('either place confirming counts as sent, and counts once', async () => {
  for (const up of [SHEET_ENDPOINT, '/api/lead/']) {
    setup((url) => (url === up ? stored() : down()))
    const form = newForm()
    assert.equal(await deliverTeardown(form, {}), 'submitted')
    assert.equal(form.resets, 1)
    assert.deepEqual(events.map(([name]) => name), ['fbq', 'generate_lead'])
  }
})

test('a slow sheet does not hold up a lead the API has stored', async () => {
  setup((url) => (url === SHEET_ENDPOINT ? new Promise(() => {}) : stored()))
  assert.equal(await deliverTeardown(newForm(), {}), 'submitted')
  assert.equal(events.filter(([name]) => name === 'generate_lead').length, 1)
})

test('ticked consent boxes reach the sheet, and only the teardown page carries its name', async () => {
  setup(stored)
  const form = newForm()
  Object.assign(form.values, { sms_consent: 'yes', sms_consent_version: 'v9', sms_marketing_consent_version: 'v9' })
  await deliverTeardown(form, { message: 'Slow site' })
  const sheet = calls.find((call) => call.url === SHEET_ENDPOINT)
  assert.equal(sheet.body.message, 'Slow site\n\nTicked: texts about this request (wording v9)')
  assert.equal(calls.find((call) => call.url === '/api/lead/').body.labelled['Landing page'], 'Free Website Audit - v3')

  setup(stored)
  await deliverTeardown(newForm(), { source: 'growth-audit' })
  assert.equal(calls.some((call) => call.url === SHEET_ENDPOINT), false)
  assert.equal(calls[0].body.labelled['Landing page'], undefined)
})

test('both down: it throws, keeps the answers and counts nothing', async () => {
  setup(down)
  const form = newForm()
  await assert.rejects(deliverTeardown(form, {}))
  assert.equal(form.resets, 0)
  assert.deepEqual(events, [])
})

test('the email fallback carries the answers', () => {
  const link = mailtoFallback({ subject: 'Teardown & audit', answers: [['Name', 'Sam Lee'], ['Phone', ''], ['Website', 'a.test?x=1&y=2']] })
  assert.ok(link.startsWith('mailto:info@wavefrontstudiollc.com?subject=Teardown%20%26%20audit&body='))
  const body = decodeURIComponent(link.split('&body=')[1])
  assert.ok(body.includes('Name: Sam Lee\r\nWebsite: a.test?x=1&y=2'))
  assert.ok(!body.includes('Phone'))
})
