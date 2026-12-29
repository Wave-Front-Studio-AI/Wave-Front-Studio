import { useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { FaqAccordion, Honeypot, SmsConsentField, SendAnotherWay } from '../components/shared.jsx'
import { REP_CHOICES, REP_FAQ, REP_KEYS, REP_REFERRAL_PATH, REP_SERVICES, REP_STEPS } from '../data/repReferral.js'
import { deliverLead, mailtoFallback } from '../formSubmission.js'

const REF_KEY = 'wfs_rep_ref'

// Which rep sent this visitor: ?ref=james or ?ref=joe, kept for the visit so the tag survives a reload.
// Anything else is ignored, and the server checks it again.
function readRep() {
  try {
    const fromLink = new URLSearchParams(window.location.search).get('ref')?.trim().toLowerCase()
    if (fromLink && REP_KEYS[fromLink]) {
      window.sessionStorage.setItem(REF_KEY, fromLink)
      return fromLink
    }
    const kept = window.sessionStorage.getItem(REF_KEY)
    return kept && REP_KEYS[kept] ? kept : ''
  } catch {
    return ''
  }
}

function Request({ rep, onDone }) {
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
    if (sending) return
    setSending(true)
    setStatus('Sending…')
    setMailto('')
    const answers = new FormData(event.currentTarget)
    try {
      await deliverLead(event.currentTarget, {
        subject: 'Marketing help request from a Resin Rock rep link',
        source: 'rep-referral',
        extra: rep ? { rep_ref: rep } : {},
        fields: [
          ['Needs', 'need'],
          ['Name', 'name'],
          ['Business', 'company'],
          ['Email', 'email'],
          ['Phone', 'phone'],
          ['What they want help with', 'about'],
        ],
      })
      setDone(true)
      onDone?.()
    } catch {
      setStatus('We could not send the form. Nothing you typed is lost.')
      setMailto(mailtoFallback({ subject: 'Marketing help request', answers: [['Need', 'need'], ['Name', 'name'], ['Business', 'company'], ['Email', 'email'], ['Phone', 'phone'], ['What I want help with', 'about']].map(([label, name]) => [label, answers.get(name)]) }))
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <div className="fifteen-off-thanks">
        <h3 ref={thanks} tabIndex={-1}>Thanks, your request is in.</h3>
        <p>A person at Wavefront will read it and get back to you. Check your spam folder if you do not see a reply.</p>
      </div>
    )
  }

  return (
    <form className="enquiry-form fifteen-off-form" onSubmit={submit}>
      <Honeypot />
      <fieldset className="wide fifteen-off-choices">
        <legend>What do you need?</legend>
        {REP_CHOICES.map((choice, index) => (
          <label key={choice.value} className="fifteen-off-choice">
            <input type="radio" name="need" value={choice.value} required={index === 0} />
            <span>
              <b>{choice.value}</b>
              <small>{choice.note}</small>
            </span>
          </label>
        ))}
      </fieldset>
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
        <span>What do you want help with?</span>
        <textarea required name="about" rows="4" placeholder="A few sentences in your own words." />
      </label>
      <SmsConsentField />
      <p className="wide fifteen-off-send-note">Nothing to pay on this page. A person at Wavefront reads your request and gets back to you.</p>
      {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
      <button className="kinetic-button group" type="submit" aria-disabled={sending || undefined}>
        <span>{sending ? 'Sending…' : 'Send my request'}</span>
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

export default function RepReferral() {
  const [rep, setRep] = useState('')
  const [sent, setSent] = useState(false)
  useEffect(() => setRep(readRep()), [])

  return (
    <Layout
      className="fifteen-off-page rep-page"
      seo={{
        title: 'Marketing Help for Your Business | Wavefront Studio',
        description: 'Paid ads, brand design, social media, web design and SEO from Wavefront Studio. Send a short request and a person gets back to you.',
        canonical: REP_REFERRAL_PATH,
      }}
    >
      <section className="offer-hero fifteen-off-hero">
        <div className="page-frame fifteen-off-hero-grid">
          <div className="fifteen-off-copy">
            <h1>Marketing help for contractors and small businesses.</h1>
            <p className="fifteen-off-lede">
              Wavefront Studio runs ads, designs brands, manages social media, builds websites and does SEO. Tell us what you need and a person gets back to you.
            </p>
            {rep && !sent ? <p className="fifteen-off-total">{REP_KEYS[rep]} at Resin Rock sent you here.</p> : null}
          </div>
          <div className="fifteen-off-formcard" id="start">
            <h2>Tell us what you need</h2>
            <Request rep={rep} onDone={() => setSent(true)} />
          </div>
          <div className="fifteen-off-how">
            <h2>How it works</h2>
            <ol className="fifteen-off-steps">
              {REP_STEPS.map((text, index) => (
                <li key={text}>
                  <span aria-hidden="true">{index + 1}</span>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="fifteen-off-section">
        <div className="page-frame fifteen-off-split rep-services">
          {REP_SERVICES.map((item) => (
            <div key={item.id}>
              <h2>{item.title}</h2>
              <p className="fifteen-off-intro">{item.summary}</p>
              <ul className="tick-list">
                {item.covers.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="fifteen-off-more-link">
                <a href={item.href}>See how it works</a>
              </p>
            </div>
          ))}
        </div>
      </section>

      <FaqAccordion items={REP_FAQ} heading={{ title: 'Questions' }} />
    </Layout>
  )
}
