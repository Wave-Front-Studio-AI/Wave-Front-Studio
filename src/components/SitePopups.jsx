import { useEffect, useRef, useState } from 'react'
import { ArrowIcon } from './Icons.jsx'
import { Honeypot, SmsConsentField } from './shared.jsx'
import { contact } from '../data/site.js'
import { deliverLead } from '../formSubmission.js'
import { EMAIL_CONSENT_CURRENT } from '../data/smsConsent.js'
import { useCurrentPath } from '../routeContext.js'
import { NEW_YEAR_PCT, NEW_YEAR_WINDOW, newYearActive } from '../newYearWindow.js'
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

const dealUtm = 'utm_source=site&utm_medium=popup&utm_campaign=newyear2026'

function DealPopup({ open, onClose }) {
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
        <a className="kinetic-button group" href={`/new-year/?${dealUtm}&utm_content=popup-offer`} onClick={onClose}>
          <span>See the offer</span>
          <span className="button-island">
            <ArrowIcon className="size-4" />
          </span>
        </a>
        <a className="deal-link" href={`/package-builder/?${dealUtm}&utm_content=popup-quote`} onClick={onClose}>
          Build a quote first
        </a>
      </div>
      <p className="deal-fine">The {NEW_YEAR_PCT}% comes off setup and one-time prices. We reply within two working days.</p>
    </Modal>
  )
}

function DealBanner({ onClose }) {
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
      <a className="deal-banner-cta" href={`/new-year/?${dealUtm}&utm_content=banner-offer`}>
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
  // Decided in the browser, so the offer ends at the deadline without a rebuild.
  const [phase, setPhase] = useState(false)
  const suppressed = popupSuppressed(path)

  useEffect(() => {
    const check = () => setPhase(newYearActive())
    check()
    const timer = window.setInterval(check, 60000)
    return () => window.clearInterval(timer)
  }, [])

  // While the offer runs it replaces the audit exit popup, so nobody gets two.
  useEffect(() => {
    if (suppressed || phase) return undefined
    const done = () => seen('wf-audit') || dismissed('wf-audit-dismissed') || dismissed('wf-lead-sent')
    if (done()) return undefined

    const onLeave = (event) => {
      if (event.clientY > 0 || done()) return
      markSeen('wf-audit')
      setOpen(true)
    }

    document.addEventListener('mouseout', onLeave)
    return () => document.removeEventListener('mouseout', onLeave)
  }, [suppressed, phase])

  // The deals popup shows once per visit after a short wait. The slide-in
  // banner follows it for the rest of the visit, until it is dismissed.
  useEffect(() => {
    if (suppressed || !phase) return undefined
    const timers = []
    if (!seen('wf-ny-popup') && !dismissed('wf-ny-popup-dismissed')) {
      timers.push(
        window.setTimeout(() => {
          markSeen('wf-ny-popup')
          setDealOpen(true)
        }, 7000),
      )
    } else if (!seen('wf-ny-banner-closed')) {
      timers.push(window.setTimeout(() => setBannerOpen(true), 2500))
    }
    return () => timers.forEach(window.clearTimeout)
  }, [suppressed, phase])

  const closePermanently = () => {
    markDismissed('wf-audit-dismissed')
    setOpen(false)
  }

  const closeDeal = () => {
    markDismissed('wf-ny-popup-dismissed')
    setDealOpen(false)
    if (!seen('wf-ny-banner-closed')) setBannerOpen(true)
  }

  const closeBanner = () => {
    markSeen('wf-ny-banner-closed')
    setBannerOpen(false)
  }

  return (
    <>
      <AuditPopup open={open} onClose={closePermanently} />
      <DealPopup open={dealOpen && phase} onClose={closeDeal} />
      {bannerOpen && !dealOpen && phase ? <DealBanner onClose={closeBanner} /> : null}
    </>
  )
}
