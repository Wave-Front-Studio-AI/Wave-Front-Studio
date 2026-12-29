import { useEffect, useRef, useState } from 'react'
import { contact, promise } from '../data/site.js'
import { track } from '../lib/track.js'

// The site's button as a link. tone: 'light' over a film, 'outline', or none, where
// the band it sits on picks the color. `cta` names it in analytics.
export function ActionLink({ href, children, tone = '', cta, className = '', ...rest }) {
  return (
    <a className={`kinetic-button group ${tone} ${className}`.replace(/\s+/g, ' ').trim()} href={href} data-cta={cta} {...rest}>
      <span>{children}</span>
    </a>
  )
}

// The studio's own calendar, on the page. It is a separate app, so it loads only
// after a visitor asks for it, or, with autoLoad, once a larger screen scrolls
// near it. Until then this is a heading, a button and a plain link that works
// with JavaScript off. `place` names the spot in analytics.
export function BookingPanel({ place, title = 'Pick a time for a 30 minute call', copy, autoLoad = false }) {
  const [open, setOpen] = useState(false)
  const frame = useRef(null)
  const asked = useRef(false)
  const panel = useRef(null)
  useEffect(() => {
    if (!autoLoad || !('IntersectionObserver' in window) || !window.matchMedia('(min-width: 861px)').matches) return undefined
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        setOpen(true)
      },
      { rootMargin: '300px 0px' },
    )
    near.observe(panel.current)
    return () => near.disconnect()
  }, [autoLoad])
  useEffect(() => {
    if (open && asked.current) frame.current?.focus()
  }, [open])
  return (
    <div className="booking-panel" data-place={place} ref={panel}>
      {open ? (
        <iframe ref={frame} src={contact.booking} title="Wavefront Studio booking calendar" loading="lazy" />
      ) : (
        <div className="booking-wait">
          <h3>{title}</h3>
          <p>{copy || 'You choose the time. We look at your numbers and your website before the call, so it starts with something useful.'}</p>
          <button
            type="button"
            className="kinetic-button group"
            data-cta="Show the calendar"
            onClick={() => {
              asked.current = true
              track('booking_view', { place })
              setOpen(true)
            }}
          >
            <span>Book a 30 minute call</span>
          </button>
        </div>
      )}
      <p className="booking-foot">
        Calendar not loading?{' '}
        <a href={contact.booking} target="_blank" rel="noreferrer noopener" onClick={() => track('booking_view', { place })}>
          Open it in a new tab
        </a>{' '}
        or call <a href={contact.phoneHref}>{contact.phone}</a>.
      </p>
    </div>
  )
}

// The one reply promise, worded once (promise in data/site.js).
export function ReplyPromise({ teardown = false, className = 'wf-note' }) {
  return <p className={className}>{teardown ? promise.teardown : promise.reply}</p>
}
