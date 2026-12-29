import { useEffect, useId, useRef, useState } from 'react'
import { ArrowIcon } from './Icons.jsx'
import { Honeypot, SendAnotherWay, SmsConsentField } from './shared.jsx'
import ServiceVideo from './ServiceVideo.jsx'
import { DealBar, DealPrice, useDeal } from './DealProvider.jsx'
import { upgradeGroups, upgradeServices } from '../data/websiteUpgrade.js'
import { DEAL_LABEL, dealPriceText, savingsText } from '../lib/pageDeal.js'
import { deliverLead, mailtoFallback } from '../formSubmission.js'

const FOCUSABLE = 'a[href], button, input, select, textarea'

// "Ask about an upgrade": step 1 ticks any number of services (each can show its clip); step 2 takes the contact details
// and sends them through deliverLead with every chosen service in the request.
export default function UpgradePicker({ open, initial = [], heading = '', expand = '', onClose }) {
  const titleId = useId()
  const deal = useDeal()
  const panel = useRef(null)
  const [picked, setPicked] = useState([])
  const [step, setStep] = useState(1)
  const [shown, setShown] = useState('')
  const [groupsOpen, setGroupsOpen] = useState(['look'])
  const [problem, setProblem] = useState('')
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [mailto, setMailto] = useState('')
  const [done, setDone] = useState(null)
  const thanks = useRef(null)

  // The form is gone once the request is in, so focus moves to what replaced it.
  useEffect(() => {
    if (done) thanks.current?.focus()
  }, [done])

  // Each opening starts fresh with the services it was opened for.
  useEffect(() => {
    if (!open) return
    setPicked(initial)
    // The first group starts open, and so does any group holding a service the pop-up was opened for.
    setGroupsOpen(['look', ...upgradeGroups.filter((group) => group.ids.some((id) => initial.includes(id))).map((group) => group.id)])
    setStep(1)
    setShown(expand)
    setProblem('')
    setStatus('')
    setMailto('')
    setDone(null)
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

  // Opened from a link to one upgrade: bring that card, with its clip, into view.
  useEffect(() => {
    if (!open || !expand) return undefined
    const timer = window.setTimeout(() => panel.current?.querySelector(`#${CSS.escape(`${titleId}-${expand}`)}`)?.closest('.up-card')?.scrollIntoView({ block: 'center' }), 150)
    return () => window.clearTimeout(timer)
  }, [open, expand, titleId])

  if (!open) return null

  const toggle = (id) => {
    setProblem('')
    setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
  }
  const pickedItems = upgradeServices.filter((item) => picked.includes(item.id))
  const names = pickedItems.map((item) => item.name)
  const saving = deal.live ? savingsText(pickedItems.filter((item) => item.amounts).map((item) => item.amounts)) : ''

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
    // If the deal is still running at this moment, the request locks it in: the time, and each pick's regular and 25% price.
    const lockedAt = deal.lockedAt()
    const base = `Package website upgrade: ${names.join(', ')}`
    const put = (name, value) => {
      form.elements.namedItem(name).value = value
    }
    put('message', lockedAt ? `25% PAGE DEAL LOCKED at ${lockedAt}. ${base}` : base)
    put('deal', lockedAt ? DEAL_LABEL : '')
    put('deal_locked_at', lockedAt || '')
    put('deal_prices', lockedAt ? pickedItems.filter((item) => item.amounts).map((item) => `${item.name}: regular ${item.price}; 25% price ${dealPriceText(item.amounts)}`).join(' | ') : '')
    const snapshot = { lockedAt, picks: pickedItems.map((item) => ({ name: item.name, regular: item.price, deal: lockedAt && item.amounts ? dealPriceText(item.amounts) : '' })) }
    setSending(true)
    setStatus('Sending…')
    setMailto('')
    const answers = new FormData(form)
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
          ['Deal', 'deal'],
          ['Deal locked at', 'deal_locked_at'],
          ['Prices', 'deal_prices'],
        ],
      })
      setDone(snapshot)
      setStatus('')
    } catch {
      setStatus('We could not send the form. Nothing you typed is lost.')
      setMailto(mailtoFallback({ subject: 'Package website upgrade', answers: [...['name', 'company', 'email', 'phone'].map((key) => [key[0].toUpperCase() + key.slice(1), answers.get(key)]), ['I want', names.join(', ')]] }))
    } finally {
      setSending(false)
    }
  }

  const renderCard = (item) => {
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
                          <strong>
                            {item.name}
                            {item.badge ? <span className="wu-badge">{item.badge}</span> : null}
                          </strong>
                          <span>{item.line}</span>
                          {item.price ? <span className="up-price">{deal.live && item.amounts ? <DealPrice amounts={item.amounts} /> : item.price}</span> : null}
                        </span>
                      </label>
                      {item.link ? (
                        <a className="up-example" href={item.link.href} target="_blank" rel="noopener noreferrer">
                          {item.link.text}
                        </a>
                      ) : null}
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
            <h2 id={titleId} ref={thanks} tabIndex={-1}>Thanks, we have your request</h2>
            <ul className="up-done-list">
              {done.picks.map((pick) => (
                <li key={pick.name}>
                  <strong>{pick.name}</strong>
                  {done.lockedAt && pick.deal ? <span> {pick.deal}</span> : null}
                </li>
              ))}
            </ul>
            {done.lockedAt && done.picks.some((pick) => pick.deal) ? <p>We&rsquo;ll send your quote at these prices. It holds for 7 days from the quote.</p> : null}
            <p>We read every request ourselves and will come back within 4 business hours.</p>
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
              <h2 id={step === 1 ? titleId : undefined}>{heading || 'What would you like to add?'}</h2>
              <p className="up-sub">Tick as many as you like. Not sure what one does? Press What&rsquo;s this? to watch a short clip.</p>
              <DealBar compact />
              {upgradeGroups.map((group) => {
                const isOpen = groupsOpen.includes(group.id)
                const count = group.ids.filter((id) => picked.includes(id)).length
                return (
                  <section key={group.id} className="up-group">
                    <h3>
                      <button type="button" className="up-group-head" aria-expanded={isOpen} aria-controls={`${titleId}-g-${group.id}`} onClick={() => {
                        if (isOpen && group.ids.includes(shown)) setShown('')
                        setGroupsOpen((now) => (now.includes(group.id) ? now.filter((x) => x !== group.id) : [...now, group.id]))
                      }}>
                        <span>{group.title}</span>
                        {count ? <span className="up-group-count">{count} picked</span> : null}
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                          <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </h3>
                    <ul className="up-cards" id={`${titleId}-g-${group.id}`} hidden={!isOpen}>
                      {group.ids.map((id) => renderCard(upgradeServices.find((entry) => entry.id === id)))}
                    </ul>
                  </section>
                )
              })}
              <ul className="up-cards up-cards-solo">{renderCard(upgradeServices.find((entry) => entry.id === 'unsure'))}</ul>
              <div className="up-foot">
                <p className="up-problem" role="alert">
                  {problem}
                </p>
                <p className="up-count" aria-live="polite">
                  {picked.length ? `${picked.length} picked` : 'Nothing picked yet'}
                  {saving ? <span className="up-save">{saving} (on starting prices)</span> : null}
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
              <DealBar compact />
              <p className="up-sub">
                You picked: <strong>{names.join(', ') || 'nothing yet'}</strong>. A few details are enough. We reply with a plain answer and a price before anything starts.
              </p>
              <input type="hidden" name="wants" value={names.join(', ')} readOnly />
              <input type="hidden" name="message" value={`Package website upgrade: ${names.join(', ')}`} readOnly />
              <input type="hidden" name="deal" value="" readOnly />
              <input type="hidden" name="deal_locked_at" value="" readOnly />
              <input type="hidden" name="deal_prices" value="" readOnly />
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
                <p className="form-status" role="status" aria-live="polite">
                  {status}
                  {mailto ? <SendAnotherWay mailto={mailto} /> : null}
                </p>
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
            </form>
          </>
        )}
      </div>
    </div>
  )
}
