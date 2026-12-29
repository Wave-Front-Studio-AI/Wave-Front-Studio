import { useEffect, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { BookCallButton, CtaBand, FaqAccordion, Honeypot, SmsConsentField, Testimonials, SendAnotherWay } from '../components/shared.jsx'
import { ActionLink } from '../components/ui.jsx'
import { contact, promise } from '../data/site.js'
import { freeSetupFaqs as FAQ, freeSetupTerms as TERMS } from '../data/faqs.js'
import { deliverLead, mailtoFallback } from '../formSubmission.js'

const COVERED = [
  {
    title: 'AI chatbot and automation',
    copy: 'A website chatbot, one inbox for email, social, text and WhatsApp, automatic follow-up, review requests and reports.',
    setup: 'Building it, teaching it your services and prices, and connecting the channels you already use.',
    href: '/ai-chatbot/',
  },
  {
    title: 'Web development',
    copy: 'A custom website that works on every phone, with a store or several connected sites if you need them.',
    setup: 'Planning the pages, setting up the design and a private copy you can watch as it is built.',
    href: '/web-development/',
  },
  {
    title: 'Website SEO',
    copy: 'Technical fixes, keyword and competitor research, page changes, local SEO and your Google Business Profile.',
    setup: 'A full technical audit, the keyword research, Search Console and the first list of fixes.',
    href: '/seo-service/',
  },
]

const CHOICES = ['AI Chatbot & Automation', 'Web Development', 'Website SEO']

// "December 31": the last day of the visitor's calendar quarter. Month 12
// overflows into January and day 0 steps back a day, so the year end needs no
// special case. Only the browser knows today's date, so the prerendered page
// says "at the end of the quarter".
function useQuarterEnd() {
  const [label, setLabel] = useState('')
  useEffect(() => {
    const now = new Date()
    const end = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 + 3, 0)
    setLabel(end.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }))
  }, [])
  return label
}

function ClaimForm() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [mailto, setMailto] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(event) {
    event.preventDefault()
    // A second click while the first is in flight would store the lead twice.
    if (sending) return
    setSending(true)
    setSent(false)
    setStatus('Sending…')
    setMailto('')
    const answers = new FormData(event.currentTarget)
    const form = event.currentTarget
    const wanted = [...form.querySelectorAll('input[name="interest"]:checked')].map((input) => input.value).join(', ')
    try {
      await deliverLead(form, {
        subject: 'Free setup place request',
        source: 'free-setup',
        fields: [
          ['Name', 'name'],
          ['Company', 'company'],
          ['Email', 'email'],
          ['Phone', 'phone'],
          ['Interested in', null, wanted],
          ['Company website', 'website'],
        ],
      })
      setStatus(`Thanks. We read every inquiry ourselves. ${promise.reply}`)
      setSent(true)
    } catch {
      setStatus('We could not send the form. Nothing you typed is lost.')
      setMailto(mailtoFallback({ subject: 'Free setup place request', answers: [['Name', 'name'], ['Company', 'company'], ['Email', 'email'], ['Phone', 'phone'], ['Website', 'website']].map(([label, name]) => [label, answers.get(name)]) }))
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="claim-form" onSubmit={submit} id="claim">
      <Honeypot />
      <div className="claim-heading">
        <h3>Ask for one of the five places</h3>
        <p>Tell us which service you want and what you are trying to fix. {promise.reply}</p>
      </div>

      <label>
        <span>Your name (required)</span>
        <input required name="name" type="text" autoComplete="name" />
      </label>
      <label>
        <span>Company (required)</span>
        <input required name="company" type="text" autoComplete="organization" />
      </label>
      <label>
        <span>Email (required)</span>
        <input required name="email" type="email" autoComplete="email" />
      </label>
      <label>
        <span>Phone (required, quickest way for us to reach you)</span>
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

      <fieldset className="claim-choices">
        <legend>Which free setup are you interested in?</legend>
        {CHOICES.map((choice) => (
          <label key={choice}>
            <input type="checkbox" name="interest" value={choice} />
            <span>{choice}</span>
          </label>
        ))}
      </fieldset>

      <label>
        <span>Company website</span>
        {/* Plain text: type="url" would refuse "mysite.com" and block the form. */}
        <input name="website" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck="false" placeholder="yourwebsite.com" />
      </label>

      <SmsConsentField />

      {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
      <button className="kinetic-button group" type="submit" aria-disabled={sending || undefined}>
        <span>{sending ? 'Sending…' : 'Ask for a place'}</span>
        <span className="button-island">
          <ArrowIcon className="size-4" />
        </span>
      </button>

      <p className="form-status" role="status" aria-live="polite">
        {status}
        {mailto ? <SendAnotherWay mailto={mailto} /> : null}
      </p>
      {sent ? <BookCallButton /> : null}
      <p className="claim-note">
        Or call <a href={contact.phoneHref}>{contact.phone}</a>, email <a href={contact.emailHref}>{contact.email}</a> or{' '}
        <a href={contact.booking} target="_blank" rel="noreferrer noopener">
          book a 30 minute call
        </a>
        . A place is yours once an agreement is signed, not when you send this form.
      </p>
    </form>
  )
}

export default function FreeSetup() {
  const closes = useQuarterEnd()
  return (
    <Layout
      className="offer-page"
      seo={{
        title: 'Free Setup This Quarter | Wavefront Studio',
        description:
          'We waive the one-time setup fee on AI chatbots, web development and SEO for five businesses a quarter. Monthly fees still apply, quoted before you commit.',
        canonical: '/free-setup/',
      }}
    >
      <section className="fs-hero wf-band is-tight is-ink" data-place="hero">
        <div className="page-frame wf-split">
          <div>
            <h1 className="wf-display">Five businesses a quarter pay no setup fee.</h1>
            <div className="wf-actions">
              <ActionLink href="#claim" tone="signal" large cta="Ask for a free setup place">
                Ask for a place
              </ActionLink>
              <a className="text-link on-dark" href="#terms">
                Read the terms <ArrowIcon />
              </a>
            </div>
          </div>
          <div>
            <p className="wf-lede">
              It covers three services: AI chatbots, websites and SEO. Setup is the part that takes our time, so five is as many as we can do properly.
            </p>
            {/* No running count of places: nobody updates one, and a number that
                may be wrong is worse than none. */}
            <p className="wf-note">
              This round closes {closes ? `on ${closes}` : 'at the end of the quarter'}, or when the five are taken. Ask us whether one is still open.
            </p>
          </div>
        </div>
      </section>

      <section className="wf-band is-white" id="covered" aria-labelledby="fs-covered" data-place="covered">
        <div className="page-frame">
          <h2 className="wf-title" id="fs-covered">
            What you stop paying for
          </h2>
          <ul className="wf-rows fs-covered">
            {COVERED.map((item) => (
              <li key={item.title}>
                <h3 className="wf-subtitle">{item.title}</h3>
                <div>
                  <p>{item.copy}</p>
                  <a className="text-link" href={item.href}>
                    What it includes <ArrowIcon />
                  </a>
                </div>
                <p>
                  <strong>The fee we waive pays for:</strong> {item.setup}
                </p>
              </li>
            ))}
          </ul>
          <p className="wf-answer">
            Only the setup fee is free. A website still has its build price and the other two still have a monthly fee. You get both in writing before you agree to anything.
          </p>
        </div>
      </section>

      <section className="wf-band is-mist" aria-labelledby="fs-ask" data-place="claim">
        <div className="page-frame claim-layout">
          <div>
            <h2 className="wf-title" id="fs-ask">
              Is a place still open?
            </h2>
            <p className="wf-body">
              Send the form and we will tell you, along with what the work would involve. If we are not the right people for it, we will say that too.
            </p>
            <p className="wf-body">
              Want something else, like an app, a calculator or a logo? It is not part of this offer, but <a href="/package-builder/">you can price it here</a>.
            </p>
          </div>
          <ClaimForm />
        </div>
      </section>

      <Testimonials />

      <FaqAccordion items={FAQ} heading={{ title: 'Questions about the offer' }} />

      <section className="wf-band is-tight is-white" id="terms" aria-labelledby="fs-terms">
        <div className="page-frame wf-split is-top">
          <h2 className="wf-title" id="fs-terms">
            Offer terms
          </h2>
          <ul className="wf-rows fs-terms">
            {TERMS.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        title="Rather talk it through?"
        copy="Calls are 30 minutes. We will tell you which of the three would help most, and whether a place is still open."
        label={`Call ${contact.phone}`}
        href={contact.phoneHref}
        secondary={['Run my Growth Audit', '/growth-audit/']}
      />
    </Layout>
  )
}
