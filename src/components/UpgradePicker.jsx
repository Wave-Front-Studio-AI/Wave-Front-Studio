import { useEffect, useId, useRef, useState } from 'react'
import { ArrowIcon } from './Icons.jsx'
import { Honeypot, SmsConsentField } from './shared.jsx'
import ServiceVideo from './ServiceVideo.jsx'
import { contact } from '../data/site.js'
import { upgradeServices } from '../data/websiteUpgrade.js'
import { deliverLead } from '../formSubmission.js'

const FOCUSABLE = 'a[href], button, input, select, textarea'

// "Ask about an upgrade": step 1 ticks any number of services (each can show its clip); step 2 takes the contact details
// and sends them through deliverLead with every chosen service in the request.
export default function UpgradePicker({ open, initial = [], onClose }) {
  const titleId = useId()
  const panel = useRef(null)
  const [picked, setPicked] = useState([])
  const [step, setStep] = useState(1)
  const [shown, setShown] = useState('')
  const [problem, setProblem] = useState('')
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)

  // Each opening starts fresh with the services it was opened for.
  useEffect(() => {
    if (!open) return
    setPicked(initial)
    setStep(1)
    setShown('')
    setProblem('')
    setStatus('')
    setDone(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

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

  // Focus goes into the dialog, and back to the button that opened it. Keyed on `open` alone.
  useEffect(() => {
    if (!open) return undefined
    const opener = document.activeElement
    panel.current?.querySelector('input[type="checkbox"], button')?.focus()
    return () => opener?.focus?.()
  }, [open])

  if (!open) return null

  const toggle = (id) => {
    setProblem('')
    setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
  }
  const names = upgradeServices.filter((item) => picked.includes(item.id)).map((item) => item.name)

  function trapFocus(event) {
    if (event.key !== 'Tab') return
    const items = [...panel.current.querySelectorAll(FOCUSABLE)].filter((el) => !el.disabled && el.tabIndex >= 0 && el.offsetParent !== null)
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  function next() {
    if (!picked.length) {
      setProblem('Tick at least one, or choose Not sure yet.')
      return
    }
    setShown('')
    setStep(2)
    requestAnimationFrame(() => panel.current?.querySelector('input[name="name"]')?.focus())
  }

  function open1(id, event) {
    const card = event.currentTarget.closest('.up-card')
    setShown((now) => (now === id ? '' : id))
    requestAnimationFrame(() => card?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  }

  async function submit(event) {
    event.preventDefault()
    // A second click while the first is in flight would store the lead twice.
    if (sending) return
    if (!picked.length) {
      setStep(1)
      setProblem('Tick at least one, or choose Not sure yet.')
      return
    }
    const form = event.currentTarget
    setSending(true)
    setStatus('Sending…')
    try {
      await deliverLead(form, {
        subject: 'Package website upgrade',
        source: 'Package website upgrade',
        fields: [
          ['Name', 'name'],
          ['Business', 'company'],
          ['Email', 'email'],
          ['Phone', 'phone'],
          ['Wants', 'wants'],
        ],
      })
      setDone(true)
      setStatus('')
    } catch {
      setStatus(`We could not send the form. Please email ${contact.email} or call ${contact.phone}.`)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="modal-scrim up-scrim" role="presentation" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-panel up-panel" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panel} onKeyDown={trapFocus}>
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {done ? (
          <div className="up-done" role="status">
            <h2 id={titleId}>Thanks, we have your request</h2>
            <p>We read every request ourselves and will come back within two working days.</p>
            <button className="kinetic-button group" type="button" onClick={onClose}>
              <span>Close</span>
              <span className="button-island">
                <ArrowIcon className="size-4" />
              </span>
            </button>
          </div>
        ) : (
          <>
            <div className="up-step" hidden={step !== 1}>
              <h2 id={step === 1 ? titleId : undefined}>What would you like to add?</h2>
              <p className="up-sub">Tick as many as you like. Not sure what one does? Press What&rsquo;s this? to watch a short clip.</p>
              <ul className="up-cards">
                {upgradeServices.map((item) => {
                  const on = picked.includes(item.id)
                  const panelId = `${titleId}-${item.id}`
                  return (
                    <li key={item.id} className={`up-card ${on ? 'is-on' : ''}`}>
                      <label className="up-pick">
                        <input type="checkbox" checked={on} onChange={() => toggle(item.id)} />
                        <span className="up-box" aria-hidden="true">
                          <svg viewBox="0 0 20 20" fill="none">
                            <path d="m4.5 10.5 3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span className="up-text">
                          <strong>{item.name}</strong>
                          <span>{item.line}</span>
                          {item.price ? <span className="up-price">{item.price}</span> : null}
                        </span>
                      </label>
                      {item.video ? (
                        <>
                          <button type="button" className="up-what" aria-expanded={shown === item.id} aria-controls={panelId} onClick={(event) => open1(item.id, event)}>
                            {shown === item.id ? 'Hide the clip' : 'What’s this?'}
                          </button>
                          <div id={panelId} className="up-clip" hidden={shown !== item.id}>
                            {shown === item.id ? <ServiceVideo {...item.video} /> : null}
                          </div>
                        </>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
              <div className="up-foot">
                <p className="up-problem" role="alert">
                  {problem}
                </p>
                <button className="kinetic-button group" type="button" onClick={next}>
                  <span>Next</span>
                  <span className="button-island">
                    <ArrowIcon className="size-4" />
                  </span>
                </button>
              </div>
            </div>

            <form className="up-step up-form" hidden={step !== 2} onSubmit={submit} id="upgrade-form">
              <Honeypot />
              <h2 id={step === 2 ? titleId : undefined}>Your details</h2>
              <p className="up-sub">
                You picked: <strong>{names.join(', ') || 'nothing yet'}</strong>. A few details are enough. We reply with a plain answer and a price before anything starts.
              </p>
              <input type="hidden" name="wants" value={names.join(', ')} readOnly />
              <input type="hidden" name="message" value={`Package website upgrade: ${names.join(', ')}`} readOnly />
              <label>
                <span>Your name</span>
                <input required name="name" type="text" autoComplete="name" />
              </label>
              <label>
                <span>Business</span>
                <input required name="company" type="text" autoComplete="organization" />
              </label>
              <label>
                <span>Email</span>
                <input required name="email" type="email" autoComplete="email" />
              </label>
              <label>
                <span>Phone</span>
                <input required name="phone" type="tel" inputMode="tel" autoComplete="tel" pattern="(?:[^\d]*\d){7,}[^\d]*" title="Enter a phone number with at least 7 digits." />
              </label>
              <SmsConsentField />
              <div className="up-foot">
                <button className="up-back" type="button" onClick={() => setStep(1)}>
                  Back
                </button>
                {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
                <button className="kinetic-button group" type="submit" aria-disabled={sending || undefined}>
                  <span>{sending ? 'Sending…' : 'Send my request'}</span>
                  <span className="button-island">
                    <ArrowIcon className="size-4" />
                  </span>
                </button>
              </div>
              <p className="form-status" role="status" aria-live="polite">
                {status}
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
