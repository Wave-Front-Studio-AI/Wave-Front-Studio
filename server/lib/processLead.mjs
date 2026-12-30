import { sendAdSignup } from './adSignup.mjs'
import { saveLead } from './base44.mjs'
import { isMeetingEvent, isNewBooking } from './booking.mjs'
import { emailLead, notifyLead } from './leadEmail.mjs'
import { normalizeLead } from './normalizeLead.mjs'
import { sendToPipeline } from './pipeline.mjs'
import { alertRep } from './repAlert.mjs'

// The studio's own leads go to the Pipeline app, which shows them in Wavefront Core. A client site that uses this
// service for its own customers (config.leadNotify) stays where that client's leads have always been kept.
export const storeLead = (lead, config, fetchImpl = fetch) =>
  Object.hasOwn(config.leadNotify || {}, lead.source) ? saveLead(lead, config, fetchImpl) : sendToPipeline(lead, config, fetchImpl)

export async function processLead(body, config, saveLeadImpl = storeLead, emailLeadImpl = emailLead, notifyLeadImpl = notifyLead, alertRepImpl = alertRep, sendAdSignupImpl = sendAdSignup) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { status: 400, payload: { ok: false, error: 'Invalid request.' } }
  }

  if (body._gotcha || body.website_url) {
    return { status: 202, payload: { ok: true, stored: false } }
  }

  if (isMeetingEvent(body) && !isNewBooking(body)) {
    return { status: 202, payload: { ok: true, stored: false } }
  }

  const lead = normalizeLead(body)
  if (!lead.email && !lead.phone) {
    return { status: 400, payload: { ok: false, error: 'An email address or phone number is required.' } }
  }

  // The client's own copy goes out whether or not the CRM took the lead.
  const notified = notifyLeadImpl(lead, config).catch(() => false)
  // So does a free ad sign-up's copy for the ad team, who work from their own chat.
  const adTeamTold = sendAdSignupImpl(lead, config).catch(() => false)

  try {
    const saved = await saveLeadImpl(lead, config)
    await Promise.all([notified, adTeamTold])
    // A rep's referral: tell the rep in Resin Rock Pro. Nothing goes to the customer.
    await alertRepImpl(lead, config).catch(() => false)
    const payload = { ok: true, stored: true, id: saved?.id || null }
    if (saved?.merged) payload.merged = true
    return { status: saved?.merged ? 200 : 201, payload }
  } catch (error) {
    console.error(JSON.stringify({ at: new Date().toISOString(), event: 'lead_save_failed', message: error.message }))
    const someoneGotIt = (await notified) || (await adTeamTold)
    // The CRM could not take it. Email it to the studio, so the enquiry still arrives.
    if ((await emailLeadImpl(lead, config)) || someoneGotIt) {
      console.error(JSON.stringify({ at: new Date().toISOString(), event: 'lead_emailed_instead' }))
      return { status: 201, payload: { ok: true, stored: true, delivered: 'email' } }
    }
    return {
      status: error.status === 503 ? 503 : 502,
      payload: { ok: false, error: 'The lead could not be stored.' },
    }
  }
}
