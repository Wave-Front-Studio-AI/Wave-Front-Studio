import { useEffect, useId, useRef, useState } from 'react'
import { SmsConsentField } from './shared.jsx'
import { contact, promise } from '../data/site.js'
import { EMAIL_CONSENT_CURRENT } from '../data/smsConsent.js'
import { deliverTeardown, mailtoFallback } from '../formSubmission.js'
import { track } from '../lib/track.js'

const FIELDS = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name', half: true },
  { name: 'phone', label: 'Phone', type: 'tel', inputMode: 'tel', autoComplete: 'tel', half: true },
  { name: 'email', label: 'Email', type: 'email', inputMode: 'email', autoComplete: 'email' },
  // Plain text, not type="url": the browser would refuse "mysite.com" without https://.
  { name: 'website', label: 'Website', type: 'text', inputMode: 'url', autoComplete: 'url', autoCapitalize: 'none', spellCheck: false, placeholder: 'yourbusiness.com' },
]

function problems(data, { phoneOptional, websiteOptional }) {
  const value = (key) => String(data.get(key) || '').trim()
  const out = {}
  if (value('name').length < 2) out.name = 'Type your name.'
  const digits = value('phone').replace(/\D/g, '').length
  if (digits < 7 && !(phoneOptional && !value('phone'))) out.phone = 'Type a phone number with at least 7 digits.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value('email'))) out.email = 'Type an email address, such as you@business.com.'
  if (!websiteOptional && !/\.[a-z]{2,}/i.test(value('website'))) out.website = 'Type your website address, such as yourbusiness.com.'
  return out
}

// The short form for a free teardown, on the teardown page, under a Growth
// Audit result and in the exit dialog. It sends to the lead API and the sheet
// (deliverTeardown in formSubmission.js). Without JavaScript it still posts to
// the lead API, so nothing personal ever lands in the address bar.
export default function TeardownForm({
  source = 'free-audit',
  subject,
  message = '',
  extraFields = [],
  phoneOptional = false,
  submitLabel = 'Send me my teardown',
  onSent,
}) {
  const id = useId()
  // A Growth Audit result is worth sending from somebody who has no website yet.
  const websiteOptional = source === 'growth-audit'
  const [errors, setErrors] = useState({})
  const [phase, setPhase] = useState('idle')
  const [failure, setFailure] = useState(null)
  const [firstName, setFirstName] = useState('')
  const started = useRef(false)
  const thanks = useRef(null)
  const failBox = useRef(null)

  useEffect(() => {
    if (phase === 'sent') thanks.current?.focus()
  }, [phase])
  useEffect(() => {
    if (failure) failBox.current?.focus()
  }, [failure])

  async function submit(event) {
    event.preventDefault()
    if (phase === 'sending') return
    const form = event.currentTarget
    const data = new FormData(form)
    const found = problems(data, { phoneOptional, websiteOptional })
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      track('form_error', { form: source, reason: 'validation' })
      form.querySelector(`[name="${first}"]`)?.focus()
      return
    }
    const name = String(data.get('name')).trim()
    // Read now: a retry after a failure needs the answers as they were sent.
    const answers = [
      ['Name', name],
      ['Phone', data.get('phone')],
      ['Email', data.get('email')],
      ['Website', data.get('website')],
      ...extraFields,
    ]
    const mail = mailtoFallback({ subject: subject || 'Please send me a free teardown', answers })
    // Only a bot, or a browser filling in forms by itself, touches the hidden
    // box. Nothing is sent, and a person can press Send again.
    if (data.get('website_url')) {
      form.elements.website_url.value = ''
      setFailure({ limited: false, mail })
      return
    }
    setFailure(null)
    setPhase('sending')
    try {
      await deliverTeardown(form, { source, subject, message, extraFields })
      setFirstName(name.split(/\s+/)[0])
      setPhase('sent')
      onSent?.()
    } catch (error) {
      const limited = /too many/i.test(error?.message || '')
      track('form_error', { form: source, reason: limited ? 'rate_limit' : 'network' })
      setPhase('idle')
      setFailure({ limited, mail })
    }
  }

  if (phase === 'sent') {
    return (
      <div className="td-sent" role="status">
        <h3 ref={thanks} tabIndex={-1}>
          Got it, {firstName}.
        </h3>
        <p>{promise.teardown}</p>
        <p>
          Want to talk first? Call <a href={contact.phoneHref}>{contact.phone}</a> or{' '}
          <a href={contact.booking} target="_blank" rel="noreferrer noopener">
            pick a 30 minute time
          </a>
          .
        </p>
      </div>
    )
  }

  return (
    <form
      className="td-form"
      method="post"
      action="/api/lead/"
      noValidate
      onSubmit={submit}
      onFocus={() => {
        if (started.current) return
        started.current = true
        track('form_start', { form: source })
      }}
    >
      {FIELDS.map(({ name, label, half, ...input }) => {
        const optional = (name === 'phone' && phoneOptional) || (name === 'website' && websiteOptional)
        return (
          <div className={`td-field ${half ? 'is-half' : ''}`} key={name}>
            <label htmlFor={`${id}${name}`}>
              {label}
              {optional ? <small> (optional)</small> : null}
            </label>
            <input
              {...input}
              id={`${id}${name}`}
              name={name}
              required={!optional}
              aria-invalid={errors[name] ? true : undefined}
              aria-describedby={errors[name] ? `${id}${name}-error` : undefined}
              onChange={errors[name] ? () => setErrors(({ [name]: _, ...rest }) => rest) : undefined}
            />
            {errors[name] ? (
              <p className="td-error" id={`${id}${name}-error`}>
                {errors[name]}
              </p>
            ) : null}
          </div>
        )
      })}
      <label className="honeypot" aria-hidden="true">
        Leave this empty
        <input type="text" name="website_url" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
      <label className="td-check">
        <input type="checkbox" name="email_marketing_consent" value="yes" />
        <span>
          Yes, subscribe me to the Wavefront Studio newsletter for tips, updates, and offers by email. You can unsubscribe
          from any email at any time. See our <a href="/privacy-policy/">Privacy Policy</a>.
        </span>
      </label>
      <input type="hidden" name="email_marketing_consent_version" value={EMAIL_CONSENT_CURRENT} />
      <SmsConsentField className="td-sms" />
      {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
      <button className="kinetic-button group td-send" type="submit" aria-disabled={phase === 'sending' || undefined}>
        <span>{phase === 'sending' ? 'Sending…' : submitLabel}</span>
      </button>
      <p className="td-live" role="status">
        {phase === 'sending' ? 'Sending your details.' : ''}
      </p>
      <noscript>
        <p className="td-promise">
          If this form does not send, email <a href={contact.emailHref}>{contact.email}</a> or call {contact.phone}.
        </p>
      </noscript>
      {failure ? (
        <div className="td-fail" role="alert" ref={failBox} tabIndex={-1}>
          <p>
            <strong>That did not send.</strong>{' '}
            {failure.limited
              ? 'We have had several requests from this connection. Wait a few minutes, or reach us one of these ways.'
              : 'Nothing is lost: your answers are still here. Try again, or send them from your own email.'}
          </p>
          <p className="td-fail-ways">
            <a href={failure.mail}>Email my answers</a>
            <a href={contact.phoneHref}>Call {contact.phone}</a>
          </p>
        </div>
      ) : null}
      <p className="td-promise">{promise.teardown}</p>
    </form>
  )
}
