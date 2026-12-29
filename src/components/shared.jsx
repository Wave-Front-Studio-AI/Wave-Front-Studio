import { useEffect, useId, useRef, useState } from 'react'
import { ArrowIcon, ChevronIcon } from './Icons.jsx'
import { clientSites } from '../data/clientSites.js'
import { contact, googleListingUrl, isHiddenReviewer, offeringGroups, testimonialsHeading } from '../data/site.js'
import { deliverLead } from '../formSubmission.js'
import { SMS_CONSENT_CURRENT, SMS_MARKETING_CONSENT_CURRENT } from '../data/smsConsent.js'
import { holidayDealActive } from '../holidayWindow.js'
import { CONTRACTOR_MOCKUPS } from '../templates/contractorMockups.js'

/* ------------------------------------------------------------------ */
/* Template showcase                                                   */
/* ------------------------------------------------------------------ */

// The free homepage mock-ups we built for contractors (src/templates/contractorMockups.js),
// each a finished one page site. While the Black Friday sale runs the section sells the
// $1 Website. After Dec 1 it shows them as our work and points to the contact page. The
// prerendered page is the sale version, and the browser switches it after the deadline.
const SHOWCASE = CONTRACTOR_MOCKUPS

export function TemplateShowcase({ title = 'Homepages we have built for contractors', className = '', animate = false }) {
  const enter = animate ? { 'data-enter': 'up' } : {}
  const [dealOn, setDealOn] = useState(true)
  useEffect(() => setDealOn(holidayDealActive()), [])
  const heading = dealOn ? title : 'Homepages we have built for contractors'
  const button = dealOn ? ['Build a website quote', '/1-dollar-website/#designs'] : ['Start a project', '/contact/']
  return (
    <section className={`demo-sites chapter ${className}`} id="templates">
      <div className="page-frame">
        <div className="home-center-head" {...enter}>
          <h2>{heading}</h2>
          <p>
            {dealOn
              ? 'Each one is a sample homepage we built for a contractor. Want one like it? Build a website quote in the package builder.'
              : 'Finished homepages we built for contractors, from floor coatings to roofing to landscaping.'}
          </p>
        </div>
        <ul className="demo-grid">
          {SHOWCASE.map((template) => (
            <li key={template.slug} {...enter}>
              <a className="demo-card" href={`/demos/contractors/${template.slug}/`}>
                <img src={`/images/contractors/${template.slug}.webp`} alt={`Homepage mock-up for ${template.name}`} width="1200" height="900" loading="lazy" decoding="async" />
                <span className="demo-card-body">
                  <span className="demo-kind">Contractor mock-up</span>
                  <strong>{template.name}</strong>
                  <span className="demo-what">{template.what}</span>
                  <span className="text-link">
                    See the homepage <ArrowIcon />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="template-showcase-more" {...enter}>
          <a className="kinetic-button group" href={button[1]}>
            <span>{button[0]}</span>
            <span className="button-island">
              <ArrowIcon className="size-4" />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Client websites                                                     */
/* ------------------------------------------------------------------ */

// Real sites we built for clients, each linking to the live address.
export function ClientSites({ className = '', animate = false }) {
  const enter = animate ? { 'data-enter': 'up' } : {}
  return (
    <section className={`demo-sites chapter ${className}`} id="client-sites">
      <div className="page-frame">
        <div className="home-center-head" {...enter}>
          <h2>Client websites you can open today</h2>
          <p>We built all four. Three belong to installers of Resin Rock, our sister company.</p>
        </div>
        <ul className="demo-grid is-pairs">
          {clientSites.map((site) => (
            <li key={site.name} {...enter}>
              <a className="demo-card" href={site.href} target="_blank" rel="noreferrer noopener">
                <img
                  src={site.image}
                  srcSet={`${site.small} 720w, ${site.image} 1080w`}
                  sizes="(max-width: 620px) calc(100vw - 36px), (max-width: 1280px) 47vw, 600px"
                  alt={site.alt}
                  width="1080"
                  height="675"
                  loading="lazy"
                  decoding="async"
                />
                <span className="demo-card-body">
                  <span className="demo-kind">{site.tie}</span>
                  <strong>{site.name}</strong>
                  <span className="demo-what">{site.what}</span>
                  <span className="text-link">
                    Visit the site <ArrowIcon />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Headings                                                            */
/* ------------------------------------------------------------------ */

export function SectionHeading({ title, copy, as: Heading = 'h2', dark = false, align = 'split', children }) {
  return (
    <div className={`section-head ${dark ? 'is-dark' : ''} is-${align}`}>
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
/* Services index                                                      */
/* ------------------------------------------------------------------ */

// Services grouped by the job they do for the customer, with the free audit
// set apart as the starting point. Each service row is a whole-row link.
// `compact` lists the services by name only. The city pages use it: the
// one-line descriptions are the same on every page, and each service has its
// own page that says it better, so the city page stays about the city.
export function OfferingList({ items, compact = false }) {
  const start = items.find((item) => item.group === 'start')
  return (
    <div className={`offering-groups ${compact ? 'is-compact' : ''}`}>
      {offeringGroups.map((group) => {
        const members = items.filter((item) => item.group === group.id)
        if (!members.length) return null
        return (
          <section className="offering-group" key={group.id} aria-labelledby={`offering-${group.id}`}>
            <header>
              <h3 id={`offering-${group.id}`}>{group.title}</h3>
              <p>{group.copy}</p>
            </header>
            <ul>
              {members.map((item) => (
                <li key={item.href}>
                  <a href={item.href}>
                    <strong>{item.name}</strong>
                    {compact ? null : <span>{item.copy}</span>}
                    <ArrowIcon />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {start ? (
        <aside className="offering-start">
          <div>
            <h3>Not sure where to start?</h3>
            <p>{start.copy}</p>
          </div>
          <a className="kinetic-button light group" href={start.href}>
            <span>Get a free site audit</span>
            <span className="button-island">
              <ArrowIcon className="size-4" />
            </span>
          </a>
        </aside>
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
// browser only, once per page however many components ask; until it answers,
// or if it cannot, the sections still link to the Google listing.
let reviewsRequest = null
function loadGoogleReviews() {
  reviewsRequest ||= fetch('/api/reviews/', { headers: { accept: 'application/json' } })
    .then((response) => ((response.headers.get('content-type') || '').includes('json') ? response.json() : null))
    .then((json) => (json?.ok ? { ...json, reviews: (json.reviews || []).filter((review) => !isHiddenReviewer(review.author)) } : null))
    .catch(() => null)
  return reviewsRequest
}

export function useGoogleReviews() {
  const [data, setData] = useState(null)
  useEffect(() => {
    let cancelled = false
    loadGoogleReviews().then((json) => {
      if (!cancelled && json) setData(json)
    })
    return () => {
      cancelled = true
    }
  }, [])
  return data
}

// Google reviews are the section. Until they arrive (and in the prerendered
// page, or for good if Google cannot be reached) it points to the listing.
export function Testimonials() {
  const google = useGoogleReviews()
  const reviews = google?.reviews || []
  const listing = google?.mapsUrl || googleListingUrl
  const onGoogle = reviews.length > 0

  return (
    <section className="testimonials chapter" id="testimonials">
      <div className="page-frame">
        <SectionHeading title={testimonialsHeading.title}>
          {google?.rating ? (
            <p className="google-rating">
              <strong>{google.rating.toFixed(1)}</strong>
              <span>
                <Stars rating={google.rating} />
                <span>
                  on Google{google.count ? `, from ${google.count} review${google.count === 1 ? '' : 's'}` : ''}
                </span>
              </span>
            </p>
          ) : (
            <p>{testimonialsHeading.copy}</p>
          )}
          <span className="google-links">
            <a className="text-link" href={listing} target="_blank" rel="noreferrer noopener">
              Read all our Google reviews <ArrowIcon />
            </a>
            {google?.writeReviewUrl ? (
              <a className="text-link" href={google.writeReviewUrl} target="_blank" rel="noreferrer noopener">
                Leave a review <ArrowIcon />
              </a>
            ) : null}
          </span>
        </SectionHeading>

        {onGoogle ? (
          <div className="google-reviews">
            <div className="google-review-grid">
              {reviews.map((review) => (
                <figure className="google-review" key={`${review.author}-${review.when}`}>
                  <figcaption>
                    {review.photo ? (
                      <img src={review.photo} alt="" width="40" height="40" loading="lazy" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="testimonial-initials" aria-hidden="true">
                        {initials(review.author)}
                      </span>
                    )}
                    <span>
                      {review.authorUrl ? (
                        <a href={review.authorUrl} target="_blank" rel="noreferrer noopener">
                          {review.author}
                        </a>
                      ) : (
                        <strong>{review.author}</strong>
                      )}
                      <span>{review.when}</span>
                    </span>
                  </figcaption>
                  {review.rating ? <Stars rating={review.rating} /> : null}
                  <blockquote>{review.text}</blockquote>
                  {review.url ? (
                    <a className="google-review-link" href={review.url} target="_blank" rel="noreferrer noopener">
                      Read on Google
                    </a>
                  ) : null}
                </figure>
              ))}
            </div>
            <p className="google-attribution">
              A selection of reviews from{' '}
              <a href={listing} target="_blank" rel="noreferrer noopener">
                Google Maps
              </a>
              , shown word for word.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* CTA band                                                            */
/* ------------------------------------------------------------------ */

export function CtaBand({ title, copy, label = 'Get a free consultation', href = '/contact/', secondary }) {
  return (
    <section className="cta-band">
      <div className="page-frame">
        <h2>{title}</h2>
        {copy ? <p>{copy}</p> : null}
        <div className="cta-band-actions">
          <a className="kinetic-button light group" href={href}>
            <span>{label}</span>
            <span className="button-island">
              <ArrowIcon className="size-4" />
            </span>
          </a>
          {secondary ? (
            <a className="text-link on-dark" href={secondary[1]}>
              {secondary[0]} <ArrowIcon />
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
      <span className="button-island">
        <ArrowIcon className="size-4" />
      </span>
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
  submitLabel = 'Send my enquiry',
}) {
  const [status, setStatus] = useState('')
  const [phase, setPhase] = useState('idle')
  const [confirmationName, setConfirmationName] = useState('')
  const [plan, setPlan] = useState('')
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
    const submittedName = new FormData(event.currentTarget).get('name')
    setPhase('sending')
    setStatus('Sending your message…')
    try {
      await deliverLead(event.currentTarget, {
        subject: subject ? `${subject} enquiry` : 'Website enquiry',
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
      setPhase('idle')
      setStatus(`We could not send the form. Please email ${contact.email} or call ${contact.phone}.`)
    }
  }

  if (phase === 'submitted') {
    return (
      <section className={`enquiry-form form-confirmation ${compact ? 'is-compact' : ''}`} role="status" aria-live="polite">
        <span className="confirmation-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="m6.5 12.5 3.4 3.4 7.6-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 ref={thanks} tabIndex={-1}>Thank you{confirmationName ? `, ${confirmationName}` : ''}.</h3>
        <p>Your message reached the studio. We will reply using the details you gave us, usually within 4 business hours.</p>
        <p>Rather talk it through first? Pick a time that suits you.</p>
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
          Send another message <ArrowIcon />
        </button>
      </section>
    )
  }

  return (
    <form ref={form} className={`enquiry-form ${compact ? 'is-compact' : ''}`} onSubmit={submit}>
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
      <label>
        <span>Email</span>
        <input required name="email" type="email" autoComplete="email" placeholder="you@company.com" />
      </label>
      {websiteField ? (
        <label>
          <span>Website URL</span>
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
      ) : null}
      {/* The page already knows what the enquiry is about, so the subject rides
          along hidden rather than being one more box to fill in. */}
      <input name="subject" type="hidden" key={plan} defaultValue={subject || 'Website enquiry'} />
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
        <span className="button-island">
          <ArrowIcon className="size-4" />
        </span>
      </button>
      <p className="form-status enquiry-wide" role="status" aria-live="polite">
        {status}
      </p>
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
