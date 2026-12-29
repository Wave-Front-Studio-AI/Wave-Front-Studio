import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile, readdir } from 'node:fs/promises'
import { loadConfig } from '../lib/config.mjs'
import { formNameFor } from '../lib/enquiry.mjs'
import { normalizeLead } from '../lib/normalizeLead.mjs'
import { sendToPipeline, toPipelineBody } from '../lib/pipeline.mjs'
import { processLead, storeLead } from '../lib/processLead.mjs'
import { studioLead } from '../../src/lostLeadAnalysis.js'

const KEY = 'website-key'
const config = loadConfig({ WEBSITE_LEAD_SECRET: KEY })
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const inbox = (answers = [reply({ lead_id: 'lead-1' })]) => {
  const calls = []
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), headers: init.headers, body: init.body ? JSON.parse(init.body) : undefined })
    const next = answers.length > 1 ? answers.shift() : answers[0]
    if (next instanceof Error) throw next
    return next.clone()
  }
  return { calls, fetchImpl }
}
const send = (body, fetchImpl, use = config) => processLead(body, use, (lead, settings) => storeLead(lead, settings, fetchImpl), async () => false, async () => false, async () => false)

const contact = {
  name: 'TEST Pat', company: 'TEST Floors', email: 'Pat@Example.com', phone: '(941) 555-0123', message: 'Can you call me about more leads?',
  source: 'seo-service', subject: 'SEO services enquiry', page: '/seo-service/',
  labelled: { Name: 'TEST Pat', Email: 'Pat@Example.com', Message: 'Can you call me about more leads?', utm_source: 'google', utm_medium: 'cpc', utm_campaign: 'spring' },
}

test('a form lead reaches the Pipeline app saying which form, what they asked about and how they found us', async () => {
  const { calls, fetchImpl } = inbox()
  const result = await send(contact, fetchImpl)
  assert.deepEqual(result, { status: 201, payload: { ok: true, stored: true, id: 'lead-1' } })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, 'https://crmpipeline.base44.app/functions/receiveLead')
  assert.equal(calls[0].headers['x-lead-secret'], KEY)
  const sent = calls[0].body
  assert.equal(sent.source, 'website')
  assert.equal(sent.form_name, 'SEO service page form')
  assert.equal(sent.form_page, '/seo-service/')
  assert.equal(sent.asked_about, 'SEO services')
  assert.equal(sent.customer_message, 'Can you call me about more leads?')
  assert.equal(sent.found_us, 'Google ad (campaign spring)')
  assert.deepEqual(sent.interests, ['Website SEO'])
  assert.equal(sent.email, 'pat@example.com')
  assert.equal(sent.utm_campaign, 'spring')
  assert.match(sent.notes, /^From the Wavefront website: SEO service page form \(\/seo-service\/\)\nAsked about: SEO services\n/)
})

test('an ad or a rep link never hides that the lead came from the website', () => {
  const ad = normalizeLead({ ...contact, labelled: { utm_source: 'facebook', utm_medium: 'paid', utm_campaign: 'expo', utm_content: 'b' } })
  assert.equal(toPipelineBody(ad, 'x').source, 'website')
  assert.equal(ad.enquiry.foundUs, 'Facebook or Instagram ad (campaign expo, ad b)')
  const rep = normalizeLead({ ...contact, source: 'rep-referral', rep_ref: 'james', labelled: { Needs: 'Paid ads management' } })
  assert.equal(toPipelineBody(rep, 'x').source, 'website')
  assert.equal(rep.enquiry.foundUs, 'James Adkins, Resin Rock sales rep link')
  assert.equal(rep.enquiry.askedAbout, 'Paid ads management')
  assert.equal(normalizeLead({ ...contact, labelled: { utm_source: 'referral:www.google.com' } }).enquiry.foundUs, 'Search on google.com')
  assert.equal(normalizeLead({ ...contact, labelled: { utm_source: 'direct' } }).enquiry.foundUs, 'Came straight to the site')
})

test('words the page wrote are never shown as the person\'s own message', () => {
  const quote = normalizeLead({ email: 'a@example.com', source: 'package-builder', subject: 'Package builder quote', message: 'Website: $3,000', labelled: { 'One-time total': '$3,000', Monthly: '$200/mo' } })
  assert.equal(quote.enquiry.customerMessage, '')
  assert.equal(quote.enquiry.askedAbout, 'A package they built, $3,000 one time, $200 a month')
  assert.match(quote.enquiry.formDetails, /Their quote:\nWebsite: \$3,000/)
  const ad = normalizeLead({ email: 'a@example.com', source: 'lp-missed-calls', ad: 'B', offer: 'ai-business-automation-audit', page: '/lp/missed-calls/', labelled: { Ad: 'B' } })
  assert.equal(ad.enquiry.formName, 'Ad landing page: Missed calls')
  assert.equal(ad.enquiry.askedAbout, 'Free AI business automation audit')
  assert.equal(ad.enquiry.foundUs, 'Ad B landing page')
})

test('a dropped answer is tried again with the same id; a refused key is not', async () => {
  const flaky = inbox([new TypeError('fetch failed'), reply({ lead_id: 'lead-2' })])
  assert.equal((await send(contact, flaky.fetchImpl)).payload.id, 'lead-2')
  assert.equal(flaky.calls.length, 2)
  assert.ok(flaky.calls[0].body.submission_id)
  assert.equal(flaky.calls[0].body.submission_id, flaky.calls[1].body.submission_id)
  const refused = inbox([reply({ error: 'Unauthorized' }, 401)])
  const result = await send(contact, refused.fetchImpl)
  assert.equal(refused.calls.length, 1)
  assert.equal(result.payload.ok, false)
  const vague = inbox([reply({ ok: true })])
  assert.equal((await send(contact, vague.fetchImpl)).status, 502)
})

test('without its key the service says so and saves nothing', async () => {
  const { calls, fetchImpl } = inbox()
  await assert.rejects(sendToPipeline(normalizeLead(contact), loadConfig({}), fetchImpl), /not configured/)
  assert.equal((await send(contact, fetchImpl, loadConfig({}))).status, 503)
  assert.equal(calls.length, 0)
})

test('a client site\'s own customers never go to the studio\'s inbox', async () => {
  const { calls, fetchImpl } = inbox([reply([]), reply([]), reply([]), reply({ id: 'old-1' })])
  const both = loadConfig({ WEBSITE_LEAD_SECRET: KEY, BASE44_APP_ID: 'old-crm', BASE44_API_KEY: 'k' })
  await send({ ...contact, source: 'smith-land-management' }, fetchImpl, both)
  assert.ok(calls.length > 0)
  assert.ok(calls.every((call) => call.url.includes('/apps/old-crm/')))
})

test('text permission carries its proof, and an earlier STOP in the old CRM still counts', async () => {
  const ticked = { ...contact, sms_consent: 'yes', sms_consent_version: 'service-2026-09' }
  const fresh = inbox()
  await send(ticked, fresh.fetchImpl)
  assert.equal(fresh.calls[0].body.sms_consent, true)
  assert.match(fresh.calls[0].body.sms_consent_text, /Reply STOP to opt out/)
  assert.ok(fresh.calls[0].body.sms_consent_at)

  const stopped = inbox([reply([{ type: 'phone', value: '9415550123' }]), reply({ lead_id: 'lead-3' })])
  const both = loadConfig({ WEBSITE_LEAD_SECRET: KEY, BASE44_APP_ID: 'old-crm', BASE44_API_KEY: 'k' })
  await send(ticked, stopped.fetchImpl, both)
  const sent = stopped.calls.at(-1).body
  assert.equal(sent.sms_consent, undefined)
  assert.equal(sent.sms_consent_text, undefined)
  assert.match(sent.notes, /opted out of texts before/)
})

const booking = {
  event: 'booked',
  contact: { guest_name: 'TEST Sam', guest_email: 'sam@example.com', guest_phone: '+19415550199', company: 'TEST Pools, testpools.com', notes: 'Business name and website (if you have one): TEST Pools, testpools.com\nWhat does your business do?: Pools\nWhat would you like help with? (website, ads, SEO, social, AI/automation, other): More booked jobs' },
  meeting: { id: '6b33e3a8a72341b21ba87393', title: 'Wavefront Studio call: TEST Sam', event_type: 'Wavefront Studio call', start_time: '2027-01-05T15:00:00.000Z', host_email: 'host@example.com' },
}

test('a booked call arrives as a lead once, with the time and their answers', async () => {
  const { calls, fetchImpl } = inbox()
  assert.equal((await send(booking, fetchImpl)).status, 201)
  const sent = calls[0].body
  assert.equal(sent.source, 'booking_page')
  assert.equal(sent.form_name, 'Booked a call')
  assert.equal(sent.submission_id, 'booking-6b33e3a8a72341b21ba87393')
  assert.equal(sent.name, 'TEST Sam')
  assert.equal(sent.customer_message, 'More booked jobs')
  assert.equal(sent.form_page, 'meeting-center.com/book/wavefront-studio')
  assert.equal(sent.found_us, undefined)
  assert.equal(sent.consent_url, undefined)
  assert.equal(sent.asked_about, 'A call about More booked jobs')
  assert.match(sent.form_details, /Call booked for: Tuesday, January 5, 2027 at 10:00\sAM \(New York time\)/)
  for (const event of ['cancelled', 'rescheduled', 'summary', 'test']) {
    assert.deepEqual(await send({ ...booking, event }, fetchImpl), { status: 202, payload: { ok: true, stored: false } })
  }
  const elsewhere = { ...booking, meeting: { ...booking.meeting, event_type: 'Resin Rock call' } }
  assert.equal((await send(elsewhere, fetchImpl)).status, 202)
  assert.equal(calls.length, 1)
})

test('a chat hand-off keeps its own id, and nobody else can name one', () => {
  assert.equal(normalizeLead({ email: 'a@example.com', source: 'chat', submission_id: 'chat-6b19a8004a2ccd59' }).submissionId, 'chat-6b19a8004a2ccd59')
  assert.equal(toPipelineBody(normalizeLead({ email: 'a@example.com', source: 'chat' }), 'x').source, 'chatbot')
  assert.equal(normalizeLead({ email: 'a@example.com', submission_id: '../../x' }).submissionId, undefined)
})

test('the lost lead analysis sends every answer and the result', () => {
  const body = studioLead({
    form: { business_name: 'TEST Pools', contact_name: 'TEST Sam', email: 'sam@example.com', phone: '9415550199', industry: 'Pools', monthly_revenue: '40000', uses_crm: 'false' },
    result: { lost_revenue: 12000, recommended_services: ['Website SEO'], offer_code: 'EXPO-1' },
    ctx: { event: 'Expo', rep: 'jt', utm: { utm_source: 'qr' } },
    texts: true,
  })
  const lead = normalizeLead(body)
  assert.equal(lead.enquiry.formName, 'Lost lead analysis')
  assert.equal(lead.enquiry.askedAbout, 'Lost lead analysis, about $12,000 a month being missed')
  assert.match(lead.enquiry.formDetails, /Average monthly revenue: \$40,000/)
  assert.match(lead.enquiry.formDetails, /Do you use a CRM\?: No/)
  assert.match(lead.enquiry.formDetails, /Trade show: Expo/)
  assert.equal(lead.smsConsent, undefined)
})

test('every form id on the site has a readable name', async () => {
  const files = (await readdir(new URL('../../src/', import.meta.url), { recursive: true })).filter((file) => /\.jsx?$/.test(file) && !file.startsWith('data/generated'))
  const ids = new Set()
  for (const file of files) {
    const code = await readFile(new URL(`../../src/${file}`, import.meta.url), 'utf8')
    for (const [, id] of code.matchAll(/<EnquiryForm[^>]*?source="([^"]+)"/gs)) ids.add(id)
    for (const [, id] of code.matchAll(/deliverLead\([^)]*?source: '([^']+)'/gs)) ids.add(id)
  }
  assert.ok(ids.size >= 5, `found ${[...ids].join(', ')}`)
  for (const id of ids) assert.doesNotMatch(formNameFor(id), /page form$/, id)
})

test('the ad landing pages use the site\'s own lead service', async () => {
  const pages = (await readdir(new URL('../../public/lp/', import.meta.url), { withFileTypes: true })).filter((entry) => entry.isDirectory() && entry.name !== 'assets')
  assert.ok(pages.length >= 6)
  for (const { name } of pages) {
    const html = await readFile(new URL(`../../public/lp/${name}/index.html`, import.meta.url), 'utf8')
    assert.match(html, /id="lead-form" action="\/api\/lead\/"/, name)
  }
})
