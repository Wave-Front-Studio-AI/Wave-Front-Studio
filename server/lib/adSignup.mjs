// A sign-up for 90 days of free ad management (/free-ads/) is worked by the ad team in one private chat in Resin
// Rock Pro, together with the sign-ups from that app's own form. This posts it there through the same public form,
// photos included. The lead itself is saved like every other one: this is the copy the ad team works from.
import { AD_FILE_LINK, FREE_ADS_PATH, FREE_ADS_SOURCE, MAX_AREAS, MAX_PHOTOS, MAX_VIDEOS } from '../../src/data/freeAds.js'

const TIMEOUT_MS = 9_000
const text = (value, limit = 300) => (typeof value === 'string' ? value.trim().slice(0, limit) : '')
const TEXT_ANSWERS = [
  'facebook_page', 'instagram', 'other_services', 'radius', 'area_notes', 'avg_job_value', 'monthly_budget', 'option',
  'business_id', 'ad_account_id', 'destination', 'landing_page', 'lead_delivery', 'lead_caller', 'start',
]

// Only the answers that form knows are passed on, and only files that were stored by it.
export function adSignupFrom(source, answers) {
  if (source !== FREE_ADS_SOURCE || !answers || typeof answers !== 'object' || Array.isArray(answers)) return undefined
  const list = (value) => (Array.isArray(value) ? value : [])
  return {
    ...Object.fromEntries(TEXT_ANSWERS.map((key) => [key, text(answers[key])])),
    notes: text(answers.notes, 1200),
    no_facebook_page: answers.no_facebook_page === true,
    ids_unknown: answers.ids_unknown === true,
    card_ready: answers.card_ready === true,
    agree: answers.agree === true,
    service_areas: list(answers.service_areas).slice(0, MAX_AREAS).map((place) => text(place, 80)).filter(Boolean),
    attachments: list(answers.attachments)
      .filter((file) => AD_FILE_LINK.test(file?.url || ''))
      .slice(0, MAX_PHOTOS + MAX_VIDEOS)
      .map((file) => ({ name: text(file.name, 120), url: file.url, type: text(file.type, 40), size: Number(file.size) || 0 })),
    lost_files: Number(answers.lost_files) || 0,
  }
}

// Never throws. A refusal is logged with the box it was about, never with what the person typed.
export async function sendAdSignup(lead, config, fetchImpl = fetch) {
  if (!lead.adSignup || !config.adSignupUrl) return false
  const { notes, ...answers } = lead.adSignup
  try {
    const response = await fetchImpl(config.adSignupUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        action: 'submit',
        ...answers,
        business: lead.company,
        contact_name: lead.name,
        email: lead.email,
        phone: lead.phone,
        location: lead.location,
        website: lead.website,
        notes: [`Signed up on the Wavefront Studio website (${FREE_ADS_PATH}).`, notes].filter(Boolean).join('\n'),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    const answer = await response.json().catch(() => null)
    if (!response.ok || !answer?.ref) throw new Error(`status ${response.status}${answer?.code ? `, ${answer.code}` : ''}`)
    return true
  } catch (error) {
    console.error(JSON.stringify({ at: new Date().toISOString(), event: 'ad_signup_chat_failed', message: error.message }))
    return false
  }
}
