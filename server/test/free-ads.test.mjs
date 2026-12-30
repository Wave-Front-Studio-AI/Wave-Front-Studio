import test from 'node:test'
import assert from 'node:assert/strict'
import { sendAdSignup } from '../lib/adSignup.mjs'
import { loadConfig } from '../lib/config.mjs'
import { normalizeLead } from '../lib/normalizeLead.mjs'
import { toPipelineBody } from '../lib/pipeline.mjs'
import { processLead } from '../lib/processLead.mjs'

const file = 'https://resinrockpro.app/files?f=x_adm-0123456789abcdef-1.jpg'
const form = {
  name: 'TEST Pat', company: 'TEST Floors', email: 'test@example.com', phone: '9415550123', location: 'Sarasota, FL', website: 'https://example.com',
  source: 'free-ads', page: '/free-ads/', subject: '90 days of free ad management', labelled: { 'Work they want': 'Epoxy floors' },
  ad_signup: {
    no_facebook_page: true, other_services: 'Epoxy floors', service_areas: ['Bradenton, FL', 7, ''], radius: '10 miles around each', monthly_budget: 'Not sure yet', option: 'ours',
    destination: 'A Facebook form', lead_delivery: 'Text', lead_caller: 'Pat', notes: 'Busy in spring', agree: true, website_url: 'spam', action: 'photo',
    attachments: [{ name: 'a.jpg', url: file, type: 'image/jpeg', size: 9 }, { name: 'b', url: 'https://example.com/b.jpg', type: 'image/jpeg' }],
  },
}
const answered = (status, body) => async () => ({ ok: status < 400, status, json: async () => body })
const never = async () => false

test('the ad team gets the contact details and only the answers their form knows', async () => {
  const lead = normalizeLead(form)
  const calls = []
  const sent = await sendAdSignup(lead, { adSignupUrl: 'https://pro.example/fn' }, async (url, init) => (calls.push([url, JSON.parse(init.body)]), answered(200, { ok: true, ref: 'AD-1' })()))
  assert.equal(sent, true)
  const [url, body] = calls[0]
  assert.equal(url, 'https://pro.example/fn')
  assert.equal(body.action, 'submit')
  assert.deepEqual([body.business, body.contact_name, body.email, body.phone, body.location], ['TEST Floors', 'TEST Pat', 'test@example.com', '9415550123', 'Sarasota, FL'])
  assert.deepEqual(body.service_areas, ['Bradenton, FL'])
  assert.deepEqual(body.attachments.map(({ url: link }) => link), [file])
  assert.equal(body.notes, 'Signed up on the Wavefront Studio website (/free-ads/).\nBusy in spring')
  assert.ok(!('website_url' in body))
})

test('the lead inbox gets the form name and the answers, not the copy made for the chat', () => {
  const body = toPipelineBody(normalizeLead(form), 'id-1')
  assert.equal(body.form_name, '90 days of free ad management')
  assert.deepEqual(body.interests, ['Digital Marketing & Paid Ads'])
  assert.match(body.form_details, /Work they want: Epoxy floors/)
  assert.ok(!JSON.stringify(body).includes('ad_signup') && !('adSignup' in body))
})

test('no other form reaches the ad team', async () => {
  const lead = normalizeLead({ ...form, source: 'contact' })
  assert.equal(lead.adSignup, undefined)
  assert.equal(await sendAdSignup(lead, loadConfig({}), () => assert.fail('nothing should be sent')), false)
})

test('a refusal or a dead line is a false, never an error', async () => {
  const lead = normalizeLead(form)
  const config = { adSignupUrl: 'https://pro.example/fn' }
  assert.equal(await sendAdSignup(lead, config, answered(400, { ok: false, code: 'radius' })), false)
  assert.equal(await sendAdSignup(lead, config, answered(200, { ok: true })), false)
  assert.equal(await sendAdSignup(lead, config, async () => { throw new Error('down') }), false)
})

test('the customer is told it worked when either side has the sign-up, and only then', async () => {
  const saved = async () => ({ id: 'l1' })
  const broken = async () => { throw new Error('down') }
  const run = (save, chat) => processLead(form, {}, save, never, never, never, chat)
  assert.equal((await run(saved, never)).status, 201)
  assert.equal((await run(broken, async () => true)).payload.stored, true)
  assert.equal((await run(broken, never)).status, 502)
  assert.equal((await run(saved, broken)).status, 201)
})
