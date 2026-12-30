import { AD_FILE_LINK, MAX_AREAS } from '../data/freeAds.js'

const text = (value) => String(value ?? '').trim()
const digits = (value) => text(value).replace(/\D/g, '')
const hasDomain = (value) => /\.[a-z]{2,}/i.test(text(value))

// "Bradenton, FL; Venice, FL", or one place per line, becomes a list. A comma
// stays, because it belongs to the state. < > and | would break the links in
// the team's chat.
export function addPlaces(places, typed) {
  const next = [...places]
  for (const part of String(typed ?? '').split(/[;\n]+/)) {
    const place = part.replace(/[<>|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80)
    if (place.length < 2 || next.length >= MAX_AREAS) continue
    if (!next.some((kept) => kept.toLowerCase() === place.toLowerCase())) next.push(place)
  }
  return next
}

// What still has to be answered, by step and in the order the page asks. The
// team's own form turns down a sign-up without these, so they are caught here,
// next to the box, before anything is sent.
export function stepProblems(step, answers) {
  const out = {}
  const need = (field, ok, message) => {
    if (!ok) out[field] = message
  }
  if (step === 0) {
    need('name', text(answers.name).length >= 2, 'Type your name.')
    need('company', text(answers.company), 'Type your business name.')
    need('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text(answers.email)), 'Type an email address, such as you@business.com.')
    need('phone', digits(answers.phone).length >= 10, 'Type a phone number with the area code.')
    need('location', text(answers.location).length >= 2, 'Type the city and state you work from.')
    if (!answers.no_facebook_page) {
      need('facebook_page', /(^|\/|\.)(facebook|fb)\.(com|me)\/\S/i.test(text(answers.facebook_page)), 'Paste the link to your Page, such as facebook.com/yourbusiness, or tick the box below.')
    }
  }
  if (step === 1) {
    need('work', text(answers.work), 'Type the work you want more of.')
    need('places', answers.places?.length, 'Add at least one town or ZIP code.')
    need('radius', answers.radius, 'Pick a distance.')
    need('monthly_budget', answers.monthly_budget, 'Pick a budget. “Not sure yet” is fine.')
  }
  if (step === 2) {
    need('option', answers.option, 'Pick one.')
    if (answers.option === 'own' && !answers.ids_unknown) {
      const [business, account] = [digits(answers.business_id), digits(answers.ad_account_id)]
      need('business_id', business || account, 'Type one of the two numbers, or tick the box below.')
      if (business && business.length < 6) out.business_id = 'That number is too short. It is usually 15 digits.'
      if (account && account.length < 6) out.ad_account_id = 'That number is too short. It is usually 15 digits.'
    }
    need('destination', answers.destination, 'Pick one.')
    if (answers.needs_link) need('landing_page', hasDomain(answers.landing_page), 'Type the address of that page, such as yourbusiness.com/quote.')
    need('lead_delivery', answers.lead_delivery, 'Pick one.')
    need('lead_caller', text(answers.lead_caller), 'Type who calls new leads back.')
  }
  if (step === 3) need('agree', answers.agree, 'Tick the box to say you have read this.')
  return out
}

// The files that arrived, as the team's form expects them.
export const sentFiles = (files) =>
  files.filter(({ state, link }) => state === 'done' && AD_FILE_LINK.test(link?.url || '')).map(({ link }) => link)

export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`
