import { useEffect, useRef, useState } from 'react'
import { ArrowIcon } from './Icons.jsx'
import { contact, promise } from '../data/site.js'
import { track } from '../lib/track.js'

// The site's button as a link. tone: 'signal' (the one main action in view),
// 'light', 'outline', or none for navy. `cta` names it in analytics.
export function ActionLink({ href, children, tone = '', large = false, cta, className = '', ...rest }) {
  return (
    <a className={`kinetic-button group ${tone} ${large ? 'is-large' : ''} ${className}`.replace(/\s+/g, ' ').trim()} href={href} data-cta={cta} {...rest}>
      <span>{children}</span>
      <span className="button-island">
        <ArrowIcon className="size-4" />
      </span>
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
    if (!open) return
    track('booking_view', { place })
    if (asked.current) frame.current?.focus()
  }, [open, place])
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
              setOpen(true)
            }}
          >
            <span>Show the calendar</span>
            <span className="button-island">
              <ArrowIcon className="size-4" />
            </span>
          </button>
        </div>
      )}
      <p className="booking-foot">
        Calendar not loading?{' '}
        <a href={contact.booking} target="_blank" rel="noreferrer noopener">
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
