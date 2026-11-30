import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeLead } from '../lib/normalizeLead.mjs'
import { toBase44Record } from '../lib/base44.mjs'
import { legalPages } from '../../src/data/generated/legal.js'

// Fake data only.
const base = { name: 'Pat Test', email: 'pat@example.com', phone: '941-555-0100', page: '/lp/x/' }

test('a ticked newsletter box with a known version is saved as an email opt-in with its wording', () => {
  const lead = normalizeLead({ ...base, email_marketing_consent: 'yes', email_marketing_consent_version: 'newsletter-2026-11' })
  assert.equal(lead.emailMarketingConsent, true)
  assert.match(lead.consentTextShown, /unsubscribe from any email/)
  const record = toBase44Record(lead)
  assert.equal(record.email_marketing_consent, true)
  assert.match(record.consent_text_shown, /newsletter/)
})

test('an unticked box, or a wording the site never showed, records no email opt-in', () => {
  assert.equal(normalizeLead({ ...base }).emailMarketingConsent, undefined)
  assert.equal(normalizeLead({ ...base, email_marketing_consent: 'yes', email_marketing_consent_version: 'made-up' }).emailMarketingConsent, undefined)
})

test('the old newsletter field name still counts when it names a version', () => {
  assert.equal(normalizeLead({ ...base, newsletter: 'Yes', email_marketing_consent_version: 'newsletter-2026-11' }).emailMarketingConsent, true)
})

test('a ticked text box sends consent proof: url, time and the stored wording', () => {
  const lead = normalizeLead({ ...base, sms_consent: 'yes', sms_consent_version: 'service-2026-09' })
  const record = toBase44Record(lead)
  assert.equal(record.sms_consent, true)
  assert.match(record.sms_consent_url, /\/lp\/x\//)
  assert.match(record.sms_consent_text, /Reply STOP to opt out, HELP for help/)
})

test('legal pages say how to unsubscribe, and the SMS policy has the address', () => {
  for (const slug of ['terms-of-use', 'privacy-policy', 'sms-policy']) {
    assert.match(legalPages.find((p) => p.slug === slug).content, /unsubscribe/i, slug)
  }
  assert.match(legalPages.find((p) => p.slug === 'sms-policy').content, /4363 Independence Ct/)
})
