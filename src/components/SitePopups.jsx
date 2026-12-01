import { useEffect, useRef, useState } from 'react'
import { ArrowIcon } from './Icons.jsx'
import { Honeypot, SmsConsentField } from './shared.jsx'
import { contact } from '../data/site.js'
import { deliverLead } from '../formSubmission.js'
import { EMAIL_CONSENT_CURRENT } from '../data/smsConsent.js'
import { useCurrentPath } from '../routeContext.js'
import { HOLIDAY_WINDOW, holidayDayPhase, holidayDealActive } from '../holidayWindow.js'
import { NEW_YEAR_PCT, NEW_YEAR_WINDOW, newYearPopupActive } from '../newYearWindow.js'
import { popupSuppressed } from '../popupRules.js'

// Shown once per visit unless the visitor dismisses it. Storage can throw in
// private modes, so every read and write is guarded.
function seen(key) {
  try {
    return window.sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function dismissed(key) {
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function markDismissed(key) {
  try {
    window.localStorage.setItem(key, '1')
  } catch {
    /* storage unavailable — sessionStorage still prevents another prompt this visit */
  }
}

function markSeen(key) {
  try {
    window.sessionStorage.setItem(key, '1')
  } catch {
    /* storage unavailable — the popup may simply show again next navigation */
  }
}

function Modal({ open, onClose, labelledBy, className = '', children }) {
  const panel = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('modal-open')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('modal-open')
    }
  }, [open, onClose])

  // Focus moves into the dialog, and back to wherever the visitor was when it
  // closes. Keyed on `open` alone, so a re-render never moves it.
  useEffect(() => {
    if (!open) return undefined
    const opener = document.activeElement
    panel.current?.querySelector('button, input, a')?.focus()
    return () => opener?.focus?.()
  }, [open])

  // Keeps Tab inside the dialog: the page behind the scrim can't be seen.
  function trapFocus(event) {
    if (event.key !== 'Tab') return
    const focusable = [...panel.current.querySelectorAll('a[href], button, input, select, textarea')].filter((element) => !element.disabled && element.tabIndex >= 0)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  if (!open) return null

  return (
    <div className="modal-scrim" role="presentation" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className={`modal-panel ${className}`} role="dialog" aria-modal="true" aria-labelledby={labelledBy} ref={panel} onKeyDown={trapFocus}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        {children}
      </div>
    </div>
  )
}

function AuditPopup({ open, onClose }) {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    // A second click while the first is in flight would store the lead twice.
    if (sending) return
    setSending(true)
    setStatus('Sending…')
    try {
      await deliverLead(event.currentTarget, {
        subject: 'Free website performance audit request',
        source: 'audit-popup',
        fields: [
          ['Name', 'name'],
          ['Company', 'company'],
          ['Email', 'email'],
          ['Phone', 'phone'],
          ['Website URL', 'website'],
          ['Newsletter', 'email_marketing_consent'],
        ],
      })
      setStatus('Thanks, your audit request is in.')
    } catch {
      setStatus(`We could not send that. Please email ${contact.email}.`)
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="audit-title" className="modal-audit">
      <div className="audit-head">
        <h2 id="audit-title">Get your free website performance audit</h2>
        <p>
          Enter your website URL below and we’ll run a free performance, SEO, and functionality audit, then tell you exactly how to fix
          what’s holding your site back.
        </p>
      </div>
      <form className="audit-popup-form" onSubmit={submit}>
        <Honeypot />
        <label>
          <span>Name</span>
          <input required name="name" type="text" autoComplete="name" />
        </label>
        <label>
          <span>Company (optional)</span>
          <input name="company" type="text" autoComplete="organization" />
        </label>
        <label>
          <span>Email</span>
          <input required name="email" type="email" autoComplete="email" />
        </label>
        <label>
          <span>Phone</span>
          <input
            required
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            pattern="(?:[^\d]*\d){7,}[^\d]*"
            title="Enter a phone number with at least 7 digits."
          />
        </label>
        <label>
          <span>Website URL</span>
          {/* Plain text, not type="url": the browser would reject "mysite.com"
              without https:// and the visitor could not send the form.
              deliverLead adds the scheme. */}
          <input
            required
            name="website"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            spellCheck="false"
            placeholder="yourwebsite.com"
          />
        </label>
        <label className="audit-check">
          <input type="checkbox" name="email_marketing_consent" value="yes" />
          <span>
            Yes, subscribe me to the Wavefront Studio newsletter for tips, updates, and offers by email. You can unsubscribe
            from any email at any time. See our <a href="/privacy-policy/">Privacy Policy</a>.
          </span>
        </label>
        <input type="hidden" name="email_marketing_consent_version" value={EMAIL_CONSENT_CURRENT} />
        <SmsConsentField />
        {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
        <button className="kinetic-button group" type="submit" aria-disabled={sending || undefined}>
          <span>{sending ? 'Sending…' : 'Get my free audit'}</span>
          <span className="button-island">
            <ArrowIcon className="size-4" />
          </span>
        </button>
        <p className="form-status" role="status" aria-live="polite">
          {status}
        </p>
      </form>
    </Modal>
  )
}

const dealUtm = 'utm_source=site&utm_medium=popup&utm_campaign=bf2026'

// Only a real date goes in the headline: no timer and no places counter. The
// wording changes on Cyber Monday and on the last day because those are true.
function dealWords(phase) {
  if (phase === 'last') return { eyebrow: 'Last day', ends: 'These deals end tonight at 11:59 PM Eastern.' }
  if (phase === 'cyber') return { eyebrow: 'Cyber Monday', ends: 'These deals end tomorrow night, Tuesday, December 1 at 11:59 PM Eastern.' }
  return { eyebrow: 'Black Friday for contractors', ends: `These deals end ${HOLIDAY_WINDOW.endsLabel}.` }
}

// Each card adds a service that earns that deal to a fresh quote.
const dealCards = [
  { name: 'Build Deal', add: 'web', text: '20% off setup on a website, landing page, quote calculator or visualizer tool.' },
  { name: 'Leads Deal', add: 'lead', text: '20% off setup on our Lead Generation System.' },
  { name: 'Brand Deal', add: 'logo', text: '20% off logo, branding and print work.' },
  { name: '$1 Website', add: 'site1', text: 'Pick one of 15 designs and we build it for $1. Hosting is $99 a month, 12 month minimum.' },
]

function DealPopup({ open, onClose, phase }) {
  const words = dealWords(phase)
  return (
    <Modal open={open} onClose={onClose} labelledBy="deal-title" className="modal-deal">
      <div className="deal-head">
        <p className="deal-eyebrow">{words.eyebrow}</p>
        <h2 id="deal-title">Somebody is searching for your trade tonight. Get found first.</h2>
        <p>{words.ends} After that the prices go back to normal.</p>
      </div>
      <ul className="deal-list">
        {dealCards.map((card) => (
          <li key={card.name}>
            <a href={`/package-builder/?add=${card.add}&${dealUtm}&utm_content=popup-${card.add}`} onClick={onClose}>
              <strong>{card.name}</strong>
              <span>{card.text}</span>
              <em>Add to my quote</em>
            </a>
          </li>
        ))}
      </ul>
      <div className="deal-actions">
        <a className="kinetic-button group" href={`/package-builder/?${dealUtm}&utm_content=popup-quote`} onClick={onClose}>
          <span>Build my quote</span>
          <span className="button-island">
            <ArrowIcon className="size-4" />
          </span>
        </a>
        <a className="deal-link" href={`/free-website-audit/?${dealUtm}&utm_content=popup-audit`}>
          Get the free audit first
        </a>
      </div>
      <p className="deal-fine">Deals stack with our bundle discount, up to 25% off in total. We reply within two working days.</p>
    </Modal>
  )
}

function DealBanner({ onClose, phase }) {
  const words = dealWords(phase)
  return (
    <aside className="deal-banner" aria-label="Black Friday deals">
      <button className="deal-banner-close" type="button" onClick={onClose} aria-label="Dismiss deals banner">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <p className="deal-eyebrow">{words.eyebrow}</p>
      <p className="deal-banner-text">20% off websites, calculators, lead generation and branding.</p>
      <a className="deal-banner-cta" href={`/package-builder/?${dealUtm}&utm_content=banner-quote`}>
        See the deals and build a quote
      </a>
    </aside>
  )
}

const nyUtm = 'utm_source=site&utm_medium=popup&utm_campaign=newyear2026'

function NewYearPopup({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="deal-title" className="modal-deal">
      <div className="deal-head">
        <h2 id="deal-title">Book by {NEW_YEAR_WINDOW.endsShort} and take {NEW_YEAR_PCT}% off.</h2>
        <p>
          Any Wavefront website or marketing package is {NEW_YEAR_PCT}% off when you book before the year ends. The offer ends {NEW_YEAR_WINDOW.endsLabel}. You book in
          December and we start in January.
        </p>
      </div>
      <div className="deal-actions">
        <a className="kinetic-button group" href={`/new-year/?${nyUtm}&utm_content=popup-offer`} onClick={onClose}>
          <span>See the offer</span>
          <span className="button-island">
            <ArrowIcon className="size-4" />
          </span>
        </a>
        <a className="deal-link" href={`/package-builder/?${nyUtm}&utm_content=popup-quote`} onClick={onClose}>
          Build a quote first
        </a>
      </div>
      <p className="deal-fine">The {NEW_YEAR_PCT}% comes off setup and one-time prices, and off monthly fees for your first 3 months. We reply within two working days.</p>
    </Modal>
  )
}

function NewYearBanner({ onClose }) {
  return (
    <aside className="deal-banner" aria-label="New Year offer">
      <button className="deal-banner-close" type="button" onClick={onClose} aria-label="Dismiss offer banner">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      <p className="deal-banner-text">
        {NEW_YEAR_PCT}% off any website or marketing package if you book by {NEW_YEAR_WINDOW.endsShort}.
      </p>
      <a className="deal-banner-cta" href={`/new-year/?${nyUtm}&utm_content=banner-offer`}>
        See the New Year offer
      </a>
    </aside>
  )
}

export default function SitePopups() {
  const path = useCurrentPath()
  const [open, setOpen] = useState(false)
  const [dealOpen, setDealOpen] = useState(false)
  const [bannerOpen, setBannerOpen] = useState(false)
  // Decided in the browser, so each offer starts and ends on its clock without a rebuild.
  // The Black Friday deals run to 11:59 PM Eastern on Dec 1; the New Year offer pop-up starts the next second.
  const [offer, setOffer] = useState(null)
  const suppressed = popupSuppressed(path)
  const key = offer?.kind === 'ny' ? 'wf-ny' : 'wf-bf'

  useEffect(() => {
    const check = () => {
      const next = holidayDealActive() ? { kind: 'bf', phase: holidayDayPhase() } : newYearPopupActive() ? { kind: 'ny' } : null
      setOffer((prev) => (prev?.kind === next?.kind && prev?.phase === next?.phase ? prev : next))
    }
    check()
    const timer = window.setInterval(check, 15000)
    return () => window.clearInterval(timer)
  }, [])

  // While an offer runs it replaces the audit exit popup, so nobody gets two.
  useEffect(() => {
    if (suppressed || offer) return undefined
    const done = () => seen('wf-audit') || dismissed('wf-audit-dismissed') || dismissed('wf-lead-sent')
    if (done()) return undefined

    const onLeave = (event) => {
      if (event.clientY > 0 || done()) return
      markSeen('wf-audit')
      setOpen(true)
    }

    document.addEventListener('mouseout', onLeave)
    return () => document.removeEventListener('mouseout', onLeave)
  }, [suppressed, offer])

  // The offer popup shows once per visit after a short wait. The slide-in
  // banner follows it for the rest of the visit, until it is dismissed.
  // Each offer keeps its own storage keys, so one dismissed never hides the other.
  useEffect(() => {
    setDealOpen(false)
    setBannerOpen(false)
    if (suppressed || !offer) return undefined
    const timers = []
    if (!seen(`${key}-popup`) && !dismissed(`${key}-popup-dismissed`)) {
      timers.push(
        window.setTimeout(() => {
          markSeen(`${key}-popup`)
          setDealOpen(true)
        }, 7000),
      )
    } else if (!seen(`${key}-banner-closed`)) {
      timers.push(window.setTimeout(() => setBannerOpen(true), 2500))
    }
    return () => timers.forEach(window.clearTimeout)
  }, [suppressed, offer?.kind]) // eslint-disable-line react-hooks/exhaustive-deps

  const closePermanently = () => {
    markDismissed('wf-audit-dismissed')
    setOpen(false)
  }

  const closeDeal = () => {
    markDismissed(`${key}-popup-dismissed`)
    setDealOpen(false)
    if (!seen(`${key}-banner-closed`)) setBannerOpen(true)
  }

  const closeBanner = () => {
    markSeen(`${key}-banner-closed`)
    setBannerOpen(false)
  }

  const bf = offer?.kind === 'bf'
  const ny = offer?.kind === 'ny'
  return (
    <>
      <AuditPopup open={open} onClose={closePermanently} />
      <DealPopup open={dealOpen && bf} onClose={closeDeal} phase={offer?.phase} />
      <NewYearPopup open={dealOpen && ny} onClose={closeDeal} />
      {bannerOpen && !dealOpen && bf ? <DealBanner onClose={closeBanner} phase={offer.phase} /> : null}
      {bannerOpen && !dealOpen && ny ? <NewYearBanner onClose={closeBanner} /> : null}
    </>
  )
}
