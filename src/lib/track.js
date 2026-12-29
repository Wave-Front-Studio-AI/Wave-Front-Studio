// Every analytics event the site sends goes through here, so the names stay the
// same and nothing personal can slip in. Google Analytics 4 is already on the
// page (index.html); this file only names events. Marking an event as a "key
// event" is done by a person in Google Analytics, not in code.
//
// The list is closed on purpose: a new event is added here first.
const EVENTS = {
  cta_click: ['label', 'place', 'to'],
  audit_start: ['place'],
  audit_step: ['step'],
  audit_complete: ['bottleneck', 'leak_band', 'route'],
  booking_view: ['place'],
  booking_click: ['place'],
  form_start: ['form'],
  form_error: ['form', 'reason'],
  generate_lead: ['form'],
  qualify_lead: ['route'],
  phone_click: ['place'],
  email_click: ['place'],
  story_step: ['step'],
  popup_view: ['popup'],
  popup_dismiss: ['popup'],
}

// Short words and bands only. Anything that looks like an email address or a
// phone number is dropped rather than sent.
const looksPersonal = (value) => /@/.test(value) || value.replace(/\D/g, '').length >= 7
const clean = (value) => {
  const text = String(value ?? '').slice(0, 60)
  return looksPersonal(text) ? undefined : text
}

export function eventParams(name, params = {}) {
  const allowed = EVENTS[name]
  if (!allowed) return null
  const out = {}
  for (const key of allowed) {
    const value = params[key] === undefined ? undefined : clean(params[key])
    if (value) out[key] = value
  }
  return out
}

export function track(name, params) {
  const safe = eventParams(name, params)
  if (!safe || typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', name, safe)
}

// One listener for the whole site: phone and email links, links to the calendar,
// and anything marked data-cta="label". Called once, from main.jsx.
export function listenForClicks() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href], button[data-cta]')
    if (!link) return
    const href = link.getAttribute('href') || ''
    const place = link.closest('[data-place]')?.dataset.place || window.location.pathname
    if (href.startsWith('tel:')) track('phone_click', { place })
    else if (href.startsWith('mailto:')) track('email_click', { place })
    else if (href.includes('meeting-center.com/book/')) track('booking_click', { place })
    if (link.dataset.cta) track('cta_click', { label: link.dataset.cta, place, to: href.split(/[?#]/)[0] })
  })
}
