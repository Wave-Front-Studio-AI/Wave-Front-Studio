import { useEffect, useId, useRef, useState } from 'react'
import { ChevronIcon } from './Icons.jsx'
import { contact, googleListingUrl, isHiddenReviewer, promise, testimonialsHeading } from '../data/site.js'
import { arrangeReviews } from '../lib/arrangeReviews.js'
import { deliverLead, mailtoFallback } from '../formSubmission.js'
import { track } from '../lib/track.js'
import { SMS_CONSENT_CURRENT, SMS_MARKETING_CONSENT_CURRENT } from '../data/smsConsent.js'

/* ------------------------------------------------------------------ */
/* Headings                                                            */
/* ------------------------------------------------------------------ */

export function SectionHeading({ title, copy, as: Heading = 'h2', align = 'split', children }) {
  return (
    <div className={`section-head is-${align}`}>
      <Heading>{title}</Heading>
      {copy || children ? (
        <div className="section-head-aside">
          {copy ? <p>{copy}</p> : null}
          {children}
        </div>
      ) : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

export const initials = (name) => name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

// Stars only ever show a rating Google reports, never a made-up one.
export function Stars({ rating }) {
  const lit = Math.round(rating || 0)
  return (
    <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} viewBox="0 0 20 20" aria-hidden="true" className={star <= lit ? 'is-lit' : ''}>
          <path d="m10 1.6 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8Z" fill="currentColor" />
        </svg>
      ))}
    </span>
  )
}

// The live Google rating and reviews from /api/reviews/. Fetched in the
// browser only, once per page however many components ask.
let reviewsRequest = null
function loadGoogleReviews() {
  reviewsRequest ||= fetch('/api/reviews/', { headers: { accept: 'application/json' } })
    .then((response) => ((response.headers.get('content-type') || '').includes('json') ? response.json() : null))
    .then((json) => (json?.ok ? { ...json, reviews: (json.reviews || []).filter((review) => !isHiddenReviewer(review.author)) } : null))
    .catch(() => null)
  return reviewsRequest
}

// undefined while it loads, null when Google cannot be reached.
export function useGoogleReviews() {
  const [data, setData] = useState(undefined)
  useEffect(() => {
    let cancelled = false
    loadGoogleReviews().then((json) => {
      if (!cancelled) setData(json)
    })
    return () => {
      cancelled = true
    }
  }, [])
  return data
}

// After a form fails: the same answers in the visitor's own email, or a call.
export function SendAnotherWay({ mailto }) {
  return (
    <>
      {' '}
      <a href={mailto}>Send it from your own email instead</a>, or call <a href={contact.phoneHref}>{contact.phone}</a>.
    </>
  )
}

// Google reviews, word for word, with a link to each. No star score and no
// count: part of the listing was written by the team (hiddenReviewers in
// data/site.js), so the total would not be a fair number. Until the reviews
// arrive a short band links to the listing. If none come, the band goes: a
// heading about reviews with no review under it looks broken.
export function Testimonials() {
  const google = useGoogleReviews()
  const { lead, rest } = arrangeReviews(google?.reviews)
  const reviews = lead ? [lead, ...rest] : rest
  const listing = google?.mapsUrl || googleListingUrl
  if (google !== undefined && !reviews.length) return null

  return (
    <section className={`rv wf-band is-mist ${reviews.length ? '' : 'is-tight'}`} id="testimonials" aria-labelledby="rv-title" data-place="reviews">
      <div className="page-frame">
        <div className="rv-head">
          <h2 className="wf-title" id="rv-title">
            {testimonialsHeading.title}
          </h2>
          <div>
            <p className="wf-body">{reviews.length ? testimonialsHeading.copy : testimonialsHeading.copyEmpty}</p>
            <a className="text-link" href={listing} target="_blank" rel="noreferrer noopener">
              Read them all on Google <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
        {reviews.length ? (
          <div className="rv-list">
            {reviews.map((review) => (
              <figure className={review === lead ? 'is-lead' : undefined} key={`${review.author}-${review.when}`}>
                <blockquote>{review.text}</blockquote>
                <figcaption>
                  {review.photo ? (
                    <img src={review.photo} alt="" width="44" height="44" loading="lazy" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="rv-initials" aria-hidden="true">
                      {initials(review.author)}
                    </span>
                  )}
                  <span>
                    <strong>{review.author}</strong>
                    <span>
                      {review.when}
                      {review.url || review.authorUrl ? (
                        <>
                          {', '}
                          <a href={review.url || review.authorUrl} target="_blank" rel="noreferrer noopener">
                            on Google<span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        </>
                      ) : null}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* CTA band                                                            */
/* ------------------------------------------------------------------ */

// The dark band that closes a page: one main action, and the teardown beside it
// for anyone not ready. `secondary={null}` leaves the second one out.
export function CtaBand({
  title = 'See which step is losing you work',
  copy = 'Seven short questions. You get the answer on the page before we ask who you are.',
  label = 'Run my Growth Audit',
  href = '/growth-audit/',
  secondary = ['Get a free teardown', '/free-website-audit/'],
}) {
  return (
    <section className="cta-band" data-place="closing-band">
      <div className="page-frame">
        <h2>{title}</h2>
        {copy ? <p>{copy}</p> : null}
        <div className="cta-band-actions">
          <a className="kinetic-button group" href={href} data-cta={label}>
            <span>{label}</span>
          </a>
          {secondary && secondary[1] !== href ? (
            <a
              className="text-link"
              href={secondary[1]}
              data-cta={secondary[0]}
              {...(secondary[1].startsWith('http') ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
            >
              {secondary[0]}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* FAQ accordion                                                       */
/* ------------------------------------------------------------------ */

export function FaqAccordion({ items, heading, children }) {
  const [open, setOpen] = useState(0)
  const baseId = useId()

  return (
    <section className="faq-chapter chapter" id="faqs">
      <div className="page-frame faq-grid">
        <div className="faq-heading">
          <h2>{heading?.title || 'Common questions'}</h2>
          {heading?.copy ? <p>{heading.copy}</p> : null}
          {children}
        </div>
        <div className="faq-list">
          {items.map(([question, answer], index) => {
            const panelId = `${baseId}-faq-${index}`
            const isOpen = open === index
            return (
              <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={question}>
                <h3>
                  <button type="button" onClick={() => setOpen(isOpen ? -1 : index)} aria-expanded={isOpen} aria-controls={panelId}>
                    <span>{question}</span>
                    <ChevronIcon open={isOpen} className="size-5" />
                  </button>
                </h3>
                <div className="faq-answer" id={panelId} aria-hidden={!isOpen}>
                  <div className="faq-answer-inner">
                    <p>{answer}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Booking                                                             */
/* ------------------------------------------------------------------ */

// Opens the studio's calendar in a new tab, so the page they were on stays put.
export function BookCallButton({ label = 'Book a 30 minute call' }) {
  return (
    <a className="kinetic-button group" href={contact.booking} target="_blank" rel="noreferrer noopener">
      <span>{label}</span>
    </a>
  )
}

/* ------------------------------------------------------------------ */
/* Enquiry form                                                        */
/* ------------------------------------------------------------------ */

// A spam trap. People never see or reach this field; bots that fill every
// input do, and a filled value makes the server drop the submission quietly
// (server/lib/processLead.mjs and api/lead.js check `_gotcha`).
export function Honeypot() {
  return (
    <label className="honeypot" aria-hidden="true">
      Leave this empty
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" defaultValue="" />
    </label>
  )
}

export function SmsConsentField({ className = '' }) {
  return (
    <div className={`sms-consent ${className}`.trim()}>
      <label className="sms-consent-label">
        <input type="checkbox" name="sms_consent" value="yes" />
        <span>
          <b>Text me about my enquiry.</b> I agree to receive texts from Wavefront Studio LLC at this number about my
          enquiry, quote and project, including appointment reminders, some sent automatically. Not a condition of
          buying anything. Message frequency varies. Message and data rates may apply. Reply STOP to opt out, HELP for
          help. See our <a href="/sms-policy/">SMS Policy</a> and <a href="/privacy-policy/">Privacy Policy</a>.
        </span>
      </label>
      {/* The version id, not the words: the server records the wording it
          holds for this id (src/data/smsConsent.js). */}
      <input type="hidden" name="sms_consent_version" value={SMS_CONSENT_CURRENT} />
      <label className="sms-consent-label">
        <input type="checkbox" name="sms_marketing_consent" value="yes" />
        <span>
          <b>Send me offers too.</b> I agree to receive marketing texts from Wavefront Studio LLC at this number, such
          as promotions, webinar invitations and company news, some sent automatically. Not a condition of buying
          anything. Message frequency varies. Message and data rates may apply. Reply STOP to opt out, HELP for help.
        </span>
      </label>
      <input type="hidden" name="sms_marketing_consent_version" value={SMS_MARKETING_CONSENT_CURRENT} />
    </div>
  )
}

// The visible half of a page's BreadcrumbList (src/data/seo.js breadcrumbs()):
// the same trail, so the structured data only describes what is on the page.
export function Breadcrumbs({ trail }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {trail.map(([name, path], index) => (
          <li key={path}>
            {index < trail.length - 1 ? <a href={path}>{name}</a> : <span aria-current="page">{name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

// A plan card's "Request pricing" button jumps to the form on the same page.
// This tells that form which plan was picked, so the enquiry arrives saying so.
export function choosePlan(name) {
  window.dispatchEvent(new CustomEvent('wf:plan', { detail: name }))
}

// Same five fields the live contact form collects. `subject` is prefilled from
// the page so an enquiry arrives already labelled with what it is about.
export function EnquiryForm({
  heading,
  copy,
  subjectDefault = '',
  source = 'website',
  compact = false,
  websiteField = false,
  // Drops the two optional boxes (company, message) where every extra field
  // costs sign-ups, such as the page the ads point to.
  essentialOnly = false,
  // For a form people reach before they are ready for a call.
  phoneOptional = false,
  // Extra [label, value] pairs stored with the enquiry, such as calculator results.
  extraFields = [],
  submitLabel = 'Send my message',
  // What happens after the reply, on a page whose plan has a set next step.
  nextStep = '',
}) {
  const [status, setStatus] = useState('')
  const [phase, setPhase] = useState('idle')
  const [confirmationName, setConfirmationName] = useState('')
  const [plan, setPlan] = useState('')
  // The answers, written into an email, when the form could not be delivered.
  const [mailto, setMailto] = useState('')
  const started = useRef(false)
  const form = useRef(null)
  const thanks = useRef(null)
  // Set by "Send another message", so focus returns to the form it brings back.
  const refocusForm = useRef(false)
  const subject = plan ? `${subjectDefault || 'Website'}: ${plan}` : subjectDefault

  // The thank-you replaces the form (and the button that had focus), so focus
  // moves to it: otherwise it drops to the top of the page, and a status
  // region that mounts with its text already in it is often not read out.
  useEffect(() => {
    if (phase === 'submitted') thanks.current?.focus()
    else if (refocusForm.current) {
      refocusForm.current = false
      form.current?.querySelector('input[name="name"]')?.focus()
    }
  }, [phase])

  useEffect(() => {
    const onPlan = (event) => {
      setPlan(event.detail || '')
      // After the jump to the form, start the visitor in the first box.
      requestAnimationFrame(() => form.current?.querySelector('input[name="name"]')?.focus({ preventScroll: true }))
    }
    window.addEventListener('wf:plan', onPlan)
    return () => window.removeEventListener('wf:plan', onPlan)
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (phase === 'sending') return
    const answers = new FormData(event.currentTarget)
    const submittedName = answers.get('name')
    setPhase('sending')
    setMailto('')
    setStatus('Sending your message…')
    try {
      await deliverLead(event.currentTarget, {
        subject: subject ? `${subject} inquiry` : 'Website inquiry',
        source,
        fields: [
          ['Name', 'name'],
          ['Company', 'company'],
          ['Phone', 'phone'],
          ['Email', 'email'],
          ['Website', 'website'],
          ['Subject', 'subject'],
          ['Message', 'message'],
          ...extraFields.map(([label, value]) => [label, null, value]),
        ],
      })
      setConfirmationName(typeof submittedName === 'string' ? submittedName : '')
      setStatus('')
      setPhase('submitted')
    } catch {
      track('form_error', { form: source, reason: 'not delivered' })
      setPhase('idle')
      setStatus('We could not send the form. Nothing you typed is lost.')
      setMailto(
        mailtoFallback({
          subject: subject ? `${subject} inquiry` : 'Website inquiry',
          answers: ['name', 'company', 'phone', 'email', 'website', 'message'].map((key) => [key[0].toUpperCase() + key.slice(1), answers.get(key)]),
        }),
      )
    }
  }

  // The confirmation takes the place of the form's own heading, at its level.
  const Thanks = heading ? 'h2' : 'h3'
  if (phase === 'submitted') {
    return (
      <section className={`enquiry-form form-confirmation ${compact ? 'is-compact' : ''}`} role="status" aria-live="polite">
        <span className="confirmation-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="m6.5 12.5 3.4 3.4 7.6-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <Thanks ref={thanks} tabIndex={-1}>Thank you{confirmationName ? `, ${confirmationName}` : ''}.</Thanks>
        <p>Your message reached the studio. {promise.reply}</p>
        {nextStep ? <p>{nextStep}</p> : null}
        <p>Want to skip the back and forth? Pick a time for a call.</p>
        <BookCallButton />
        <button
          className="text-link confirmation-reset"
          type="button"
          onClick={() => {
            refocusForm.current = true
            setPhase('idle')
            setConfirmationName('')
          }}
        >
          Send another message
        </button>
      </section>
    )
  }

  return (
    <form
      ref={form}
      className={`enquiry-form ${compact ? 'is-compact' : ''}`}
      onSubmit={submit}
      onFocus={() => {
        if (started.current) return
        started.current = true
        track('form_start', { form: source })
      }}
    >
      <Honeypot />
      {heading ? (
        <div className="enquiry-heading">
          <h2>{heading}</h2>
          {copy ? <p>{copy}</p> : null}
        </div>
      ) : null}
      {plan ? (
        <p className="enquiry-plan enquiry-wide">
          Asking about: <strong>{plan}</strong>
        </p>
      ) : null}
      <label>
        <span>Name</span>
        <input required name="name" type="text" autoComplete="name" placeholder="Your name" />
      </label>
      {essentialOnly ? null : (
        <label>
          <span>
            Company <small>optional</small>
          </span>
          <input name="company" type="text" autoComplete="organization" placeholder="Your company" />
        </label>
      )}
      <label>
        <span>Phone{phoneOptional ? <small>optional</small> : null}</span>
        <input
          required={!phoneOptional}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          pattern="(?:[^\d]*\d){7,}[^\d]*"
          title="Enter a phone number with at least 7 digits."
          placeholder="(941) 555-0123"
        />
      </label>
      {/* The last of an odd number of boxes takes the whole row. */}
      <label className={essentialOnly && !websiteField ? 'enquiry-wide' : undefined}>
        <span>Email</span>
        <input required name="email" type="email" autoComplete="email" placeholder="you@company.com" />
      </label>
      {websiteField ? (
        <label className={essentialOnly ? undefined : 'enquiry-wide'}>
          <span>
            Website URL <small>optional</small>
          </span>
          <input
            name="website"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            spellCheck="false"
            placeholder="yourwebsite.com"
          />
        </label>
      ) : null}
      {/* The page already knows what the message is about, so the subject rides
          along hidden rather than being one more box to fill in. */}
      <input name="subject" type="hidden" key={plan} defaultValue={subject || 'Website inquiry'} />
      {essentialOnly ? null : (
        <label className="enquiry-wide">
          <span>
            Message <small>optional</small>
          </span>
          <textarea name="message" rows="3" placeholder="What are you trying to get done?" />
        </label>
      )}
      <SmsConsentField className="enquiry-wide" />
      {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
      <button className="kinetic-button group enquiry-wide" type="submit" aria-disabled={phase === 'sending' || undefined}>
        <span>{phase === 'sending' ? 'Sending…' : submitLabel}</span>
      </button>
      <p className="form-status enquiry-wide" role="status" aria-live="polite">
        {status}
        {mailto ? <SendAnotherWay mailto={mailto} /> : null}
      </p>
      <p className="form-promise enquiry-wide">{promise.reply}</p>
    </form>
  )
}

/* ------------------------------------------------------------------ */
/* Support strip                                                       */
/* ------------------------------------------------------------------ */

export function SupportCallout() {
  return (
    <a className="support-callout" href={contact.phoneHref}>
      <span className="support-ring" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 6.5 6.5L17 13l4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2 2 2 0 0 1 6 3Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="support-text">
        <small>Call the studio</small>
        <strong>{contact.supportPhone}</strong>
      </span>
    </a>
  )
}
