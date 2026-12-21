import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeLead } from '../lib/normalizeLead.mjs'
import { processLead } from '../lib/processLead.mjs'
import { alertRep } from '../lib/repAlert.mjs'
import { toBase44Record } from '../lib/base44.mjs'

const form = { name: 'TEST Pat', company: 'TEST Floors', email: 'test@example.com', phone: '9415550123', source: 'rep-referral', labelled: { Needs: 'Paid ads management' } }

test('a rep link tags the lead as a referral from that rep', () => {
  const lead = normalizeLead({ ...form, rep_ref: 'James' })
  assert.equal(lead.leadSource, 'referral')
  assert.equal(lead.referralFrom, 'Referred by James')
  assert.match(lead.referralNote, /James Adkins/)
  assert.deepEqual(lead.interests, ['Digital Marketing & Paid Ads'])
  assert.match(lead.notes, /Referred by James/)
  const record = toBase44Record(lead)
  assert.equal(record.referral_from, 'Referred by James')
  assert.ok(!('rep' in record))
})

test('an unknown or missing ref changes nothing', () => {
  for (const rep_ref of ['', 'tony', '__proto__', 'constructor', undefined]) {
    const lead = normalizeLead({ ...form, rep_ref })
    assert.equal(lead.referralFrom, undefined)
    assert.notEqual(lead.leadSource, 'referral')
    assert.equal(lead.rep, undefined)
  }
})

test('the rep is alerted once the lead is saved, and a failed alert never loses the lead', async () => {
  const calls = []
  const ok = await processLead({ ...form, rep_ref: 'joe' }, {}, async () => ({ id: 'l1' }), async () => false, async () => false, async (lead) => calls.push(lead.rep))
  assert.equal(ok.status, 201)
  assert.deepEqual(calls, ['joe'])
  const broken = await processLead({ ...form, rep_ref: 'joe' }, {}, async () => ({ id: 'l1' }), async () => false, async () => false, async () => { throw new Error('down') })
  assert.equal(broken.status, 201)
})

test('the alert goes to Resin Rock Pro with the secret, and only for a referral', async () => {
  const seen = []
  const fetchImpl = async (url, init) => (seen.push({ url, init }), { ok: true })
  const config = { repAlertUrl: 'https://pro.example/fn', repAlertSecret: 's3cret' }
  assert.equal(await alertRep({ name: 'No rep' }, config, fetchImpl), false)
  assert.equal(await alertRep({ rep: 'james', name: 'Pat', company: 'Floors', repNeed: 'Brand design' }, {}, fetchImpl), false)
  assert.equal(seen.length, 0)
  assert.equal(await alertRep({ rep: 'james', name: 'Pat', company: 'Floors', repNeed: 'Brand design' }, config, fetchImpl), true)
  assert.equal(seen[0].init.headers['x-referral-secret'], 's3cret')
  assert.deepEqual(JSON.parse(seen[0].init.body), { rep: 'james', name: 'Pat', business: 'Floors', need: 'Brand design' })
  assert.equal(await alertRep({ rep: 'james' }, config, async () => { throw new Error('down') }), false)
})
