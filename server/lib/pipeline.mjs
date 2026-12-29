// Every lead from the Wavefront website goes to the studio's Pipeline app, which shows it in the
// Wavefront Core app with a pop-up, the form it came from and what the person asked about.
import { randomUUID } from 'node:crypto'
import { Base44Error, resolveBusinessName, withholdOptedOutConsent } from './base44.mjs'

// One slow or dropped answer should not cost a lead, so it is tried twice. The submission id makes the
// second try safe: the Pipeline app saves each id once.
const ATTEMPTS = 2

export function toPipelineBody(lead, submissionId) {
  const enquiry = lead.enquiry || {}
  const body = {
    submission_id: submissionId,
    // Chat and booked calls have their own label in the CRM; every form is a website lead.
    source: lead.source === 'chat' ? 'chatbot' : lead.source === 'booking' ? 'booking_page' : 'website',
    name: lead.name,
    company: resolveBusinessName(lead),
    email: lead.email,
    phone: lead.phone,
    website: lead.website,
    industry: lead.industry,
    location: lead.location,
    notes: lead.notes,
    form_name: enquiry.formName,
    form_page: enquiry.formPage,
    asked_about: enquiry.askedAbout,
    customer_message: enquiry.customerMessage,
    form_details: enquiry.formDetails,
    found_us: enquiry.foundUs,
    interests: enquiry.interests,
    sms_consent: lead.smsConsent,
    sms_consent_at: lead.smsConsentAt,
    sms_consent_url: lead.smsConsentUrl,
    sms_consent_text: lead.smsConsentText,
    sms_marketing_consent: lead.smsMarketingConsent,
    sms_marketing_consent_at: lead.smsMarketingConsentAt,
    sms_marketing_consent_url: lead.smsMarketingConsentUrl,
    sms_marketing_consent_text: lead.smsMarketingConsentText,
    email_marketing_consent: lead.emailMarketingConsent,
    consent_text_shown: lead.consentTextShown,
    consent_url: lead.consentUrl,
    consent_captured_at: lead.consentCapturedAt,
    utm_source: lead.utmSource,
    utm_medium: lead.utmMedium,
    utm_campaign: lead.utmCampaign,
    utm_content: lead.utmContent,
    utm_term: lead.utmTerm,
    fbclid: lead.fbclid,
    gclid: lead.gclid,
    first_touch: lead.firstTouch,
    last_touch: lead.lastTouch,
  }
  return Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined && value !== null && value !== ''))
}

async function post(body, config, fetchImpl) {
  let response
  try {
    response = await fetchImpl(config.pipelineLeadUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json', 'x-lead-secret': config.pipelineLeadSecret },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(config.pipelineTimeoutMs),
    })
  } catch (error) {
    throw new Base44Error(/Timeout|Abort/.test(error.name) ? 'The lead inbox timed out.' : `The lead inbox could not be reached: ${error.message}`, 502)
  }
  // Only the status goes in the logs: an error message can echo the person's details.
  if (!response.ok) throw new Base44Error(`The lead inbox answered ${response.status}.`, response.status)
  const answer = await response.json().catch(() => null)
  if (!answer?.lead_id) throw new Base44Error('The lead inbox did not confirm the lead.', 502)
  return answer
}

export async function sendToPipeline(lead, config, fetchImpl = fetch) {
  if (!config.pipelineLeadUrl || !config.pipelineLeadSecret) throw new Base44Error('The lead inbox is not configured.', 503)

  // The old CRM still holds every STOP people texted before December 2026, so a ticked text box is checked
  // against it too. The Pipeline app checks its own list. Neither check can hold a lead up for long.
  let ready = { ...lead, notes: [lead.enquiry?.summary, lead.consentNote].filter(Boolean).join('\n') || lead.notes }
  if (config.base44AppId && config.base44Key) {
    ready = await withholdOptedOutConsent(ready, { ...config, base44TimeoutMs: config.optOutTimeoutMs }, fetchImpl)
  }

  const body = toPipelineBody(ready, lead.submissionId || randomUUID())
  let failure
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const answer = await post(body, config, fetchImpl)
      return { id: answer.lead_id, merged: false }
    } catch (error) {
      failure = error
      // A refused key or a rejected lead will be refused again.
      if (error.status >= 400 && error.status < 500 && ![408, 425, 429].includes(error.status)) break
      if (attempt < ATTEMPTS) console.error(JSON.stringify({ at: new Date().toISOString(), event: 'lead_inbox_retry', message: error.message }))
    }
  }
  throw failure
}
