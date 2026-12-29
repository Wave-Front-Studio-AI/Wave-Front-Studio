import { useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { BookCallButton, FaqAccordion, Honeypot, SmsConsentField, SendAnotherWay } from '../components/shared.jsx'
import { NewYearCountdown, useNewYearEnded } from '../components/NewYearDeal.jsx'
import ServiceVideo from '../components/ServiceVideo.jsx'
import { NEW_YEAR_COVERS, NEW_YEAR_FAQ, NEW_YEAR_GROUPS, NEW_YEAR_MONTHS, NEW_YEAR_SOURCE, NEW_YEAR_STEPS } from '../data/newYearPage.js'
import { newYearSeo } from '../data/newYearSeo.js'
import { EMAIL_CONSENT_CURRENT } from '../data/smsConsent.js'
import { NEW_YEAR_PCT, NEW_YEAR_WINDOW } from '../newYearWindow.js'
import { deliverLead, mailtoFallback } from '../formSubmission.js'
import { money } from '../packageQuote.js'

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Request() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [mailto, setMailto] = useState('')
  const [done, setDone] = useState(false)
  const thanks = useRef(null)

  useEffect(() => {
    if (done) thanks.current?.focus()
  }, [done])

  async function submit(event) {
    event.preventDefault()
    // A second click while the first is in flight would store the lead twice.
    if (sending) return
    setSending(true)
    setStatus('Sending…')
    setMailto('')
    const answers = new FormData(event.currentTarget)
    try {
      await deliverLead(event.currentTarget, {
        subject: 'New Year 20% off request',
        source: NEW_YEAR_SOURCE,
        fields: [
          ['Name', 'name'],
          ['Business', 'company'],
          ['Email', 'email'],
          ['Phone', 'phone'],
          ['What they want', 'about'],
          ['Newsletter', 'email_marketing_consent'],
          ['Offer', null, `${NEW_YEAR_PCT}% off, book by ${NEW_YEAR_WINDOW.endsShort}`],
        ],
      })
      setDone(true)
    } catch {
      setStatus('We could not send the form. Nothing you typed is lost.')
      setMailto(mailtoFallback({ subject: 'New Year offer request', answers: [['Name', 'name'], ['Business', 'company'], ['Email', 'email'], ['Phone', 'phone'], ['What I want', 'about']].map(([label, name]) => [label, answers.get(name)]) }))
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <div className="ny-thanks">
        <h3 ref={thanks} tabIndex={-1}>Thanks, your request is in.</h3>
        <p>We reply within 4 business hours with a quote at {NEW_YEAR_PCT}% off. Check your spam folder if nothing arrives.</p>
        <p>Rather talk it through first? Pick a time that suits you.</p>
        <BookCallButton />
      </div>
    )
  }

  return (
    <form className="enquiry-form ny-form" onSubmit={submit}>
      <Honeypot />
      <label>
        <span>Your name</span>
        <input required name="name" type="text" autoComplete="name" />
      </label>
      <label>
        <span>Business name</span>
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
      <label className="wide">
        <span>What do you want?</span>
        <textarea required name="about" rows="4" placeholder="A new website, a lead system, a logo. A few sentences in your own words." />
      </label>
      <label className="wide ny-check">
        <input type="checkbox" name="email_marketing_consent" value="yes" />
        <span>
          Yes, subscribe me to the Wavefront Studio newsletter for tips, updates, and offers by email. You can unsubscribe from any email at any time. See our{' '}
          <a href="/privacy-policy/">Privacy Policy</a>.
        </span>
      </label>
      <input type="hidden" name="email_marketing_consent_version" value={EMAIL_CONSENT_CURRENT} />
      <SmsConsentField className="wide" />
      <p className="wide ny-note">We reply within 4 business hours with a quote at {NEW_YEAR_PCT}% off. Nothing to pay on this page.</p>
      {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
      <button className="kinetic-button group" type="submit" aria-disabled={sending || undefined}>
        <span>{sending ? 'Sending…' : `Get my ${NEW_YEAR_PCT}% off quote`}</span>
        <span className="button-island">
          <ArrowIcon className="size-4" />
        </span>
      </button>
      <p className="form-status" role="status" aria-live="polite">
        {status}
        {mailto ? <SendAnotherWay mailto={mailto} /> : null}
      </p>
    </form>
  )
}

function Money({ line, ended, unit = '' }) {
  if (ended) return <span className="ny-price"><b className="deal-now">{money(line.regular)}{unit}</b></span>
  return (
    <span className="ny-price">
      <span className="deal-was">
        <span className="sr-only">Regular price </span>
        {money(line.regular)}
        {unit}
      </span>
      <b className="deal-now">
        <span className="sr-only">New Year price </span>
        {money(line.deal)}
        {unit}
      </b>
    </span>
  )
}

function Prices({ ended }) {
  // One clip open at a time. After the deadline there are no clips: their end card says Book by December 31.
  const [openId, setOpenId] = useState('')
  return (
    <section className="ny-prices chapter" id="prices">
      <div className="page-frame">
        <h2>{ended ? 'Our prices' : `What ${NEW_YEAR_PCT}% off looks like`}</h2>
        <p className="ny-prices-lede">
          {ended
            ? 'Setup, one-time and monthly prices for our packages.'
            : `The regular price is crossed out and the New Year price sits beside it. It is ${NEW_YEAR_COVERS}, then the monthly fee goes to its regular price.`}
        </p>
        <div className="ny-groups">
          {NEW_YEAR_GROUPS.map((group) => (
            <article key={group.id} id={`ny-${group.id}`} className={`ny-group ${!ended && openId === group.id ? 'is-open' : ''}`}>
              <h3>{group.title}</h3>
              <p className="ny-group-note">{group.note}</p>
              {!ended && group.video ? (
                <button type="button" className="up-what ny-what" aria-expanded={openId === group.id} aria-controls={`ny-clip-${group.id}`} onClick={() => setOpenId((now) => (now === group.id ? '' : group.id))}>
                  {openId === group.id ? 'Hide the clip' : 'What\u2019s this?'}
                </button>
              ) : null}
              {!ended && group.video && openId === group.id ? (
                <div id={`ny-clip-${group.id}`} className="ny-clip">
                  <ServiceVideo {...group.video} />
                </div>
              ) : null}
              <ul>
                {group.rows.map((row) => (
                  <li key={row.tier}>
                    <span className="ny-tier">{row.tier}</span>
                    <div className="ny-lines">
                      {row.setup ? (
                        <div className="ny-line">
                          <Money line={row.setup} ended={ended} />
                          {group.rows.some((item) => item.monthly) ? <small>setup</small> : null}
                        </div>
                      ) : null}
                      {row.monthly ? (
                        <div className="ny-line">
                          <Money line={row.monthly} ended={ended} unit=" a month" />
                          {ended ? null : (
                            <small>
                              for the first {NEW_YEAR_MONTHS} months, then {money(row.monthly.regular)} a month
                            </small>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
              <a className="ny-group-link" href={group.href}>
                Build this in the package builder
              </a>
            </article>
          ))}
        </div>
        <p className="ny-prices-more">
          Looking for something else, like an app or video? <a href="/package-builder/">See every package</a>.
        </p>
      </div>
    </section>
  )
}

function Ended() {
  return (
    <div className="ny-ended">
      <h1>The New Year offer has ended.</h1>
      <p>The 20% off closed at 11:59 PM Eastern on December 31, 2026. You can still get a quote at our regular prices. Build a package or send us a request and we reply within 4 business hours.</p>
      <div className="ny-actions">
        <a className="kinetic-button group" href="/package-builder/">
          <span>Build a package</span>
          <span className="button-island">
            <ArrowIcon className="size-4" />
          </span>
        </a>
        <a className="text-link" href="/contact/">
          Talk to us
        </a>
      </div>
    </div>
  )
}

export default function NewYear() {
  const ended = useNewYearEnded()
  const formRef = useRef(null)

  return (
    <Layout className="ny-page" seo={newYearSeo({ ended: Boolean(ended) })}>
      {ended ? (
        <>
          <section className="offer-hero ny-hero">
            <div className="page-frame">
              <Ended />
            </div>
          </section>
          <Prices ended />
        </>
      ) : (
        <>
          <section className="offer-hero ny-hero">
            <div className="page-frame ny-hero-grid">
              <div className="ny-copy">
                <h1>Book by December 31 and take {NEW_YEAR_PCT}% off.</h1>
                <p className="ny-lede">
                  Any Wavefront website or marketing package is {NEW_YEAR_PCT}% off when you book before the year ends. You book in December and we start in January.
                </p>
                <div className="ny-actions">
                  <a
                    className="kinetic-button group"
                    href="#start"
                    onClick={(event) => {
                      event.preventDefault()
                      const form = formRef.current
                      form?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
                      form?.querySelector('input[name="name"]')?.focus({ preventScroll: true })
                    }}
                  >
                    <span>Claim {NEW_YEAR_PCT}% off</span>
                    <span className="button-island">
                      <ArrowIcon className="size-4" />
                    </span>
                  </a>
                  <a className="text-link" href="#prices">
                    See the prices
                  </a>
                </div>
                <NewYearCountdown />
              </div>
              <div className="ny-formcard" id="start" ref={formRef}>
                <h2>Tell us what you want</h2>
                <Request />
              </div>
            </div>
          </section>

          <Prices ended={false} />

          <section className="ny-how chapter">
            <div className="page-frame">
              <h2>How it works</h2>
              <ol className="ny-steps">
                {NEW_YEAR_STEPS.map((text, index) => (
                  <li key={text}>
                    <span aria-hidden="true">{index + 1}</span>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <FaqAccordion items={NEW_YEAR_FAQ} heading={{ title: 'Questions about the offer' }} />
        </>
      )}
    </Layout>
  )
}
