import { useEffect, useRef, useState } from 'react'
import TeardownForm from './TeardownForm.jsx'
import { useCurrentPath } from '../routeContext.js'
import { popupSuppressed } from '../popupRules.js'
import { matchRoute } from '../routes.js'
import { track } from '../lib/track.js'

// One offer, one time: when a mouse leaves the top of the window on a desktop,
// the free teardown is offered. Nothing on this site pops up on a timer.
const POPUP = 'exit-teardown'
const DESKTOP = '(min-width: 861px) and (hover: hover) and (pointer: fine)'

// Storage can throw in private modes, so every read and write is guarded.
function stored(area, key) {
  try {
    return window[area].getItem(key) === '1'
  } catch {
    return false
  }
}

function remember(area, key) {
  try {
    window[area].setItem(key, '1')
  } catch {
    /* storage unavailable: the offer may show once more, nothing else depends on it */
  }
}

const alreadyHandled = () =>
  stored('sessionStorage', 'wf-audit') || stored('localStorage', 'wf-audit-dismissed') || stored('localStorage', 'wf-lead-sent')

function Dialog({ onClose, children }) {
  const panel = useRef(null)

  // Focus moves into the dialog, and back to wherever the visitor was when it
  // closes.
  useEffect(() => {
    const opener = document.activeElement
    panel.current?.querySelector('button, input, a')?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.classList.add('modal-open')
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('modal-open')
      opener?.focus?.()
    }
  }, [onClose])

  // Keeps Tab inside the dialog: the page behind the scrim can't be used.
  function trapFocus(event) {
    if (event.key !== 'Tab') return
    const focusable = [...panel.current.querySelectorAll('a[href], button, input, select, textarea')].filter(
      (element) => !element.disabled && element.tabIndex >= 0,
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="modal-scrim" role="presentation" onClick={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-panel td-modal" role="dialog" aria-modal="true" aria-labelledby="td-popup-title" ref={panel} onKeyDown={trapFocus} data-place="exit-popup">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        {children}
      </div>
    </div>
  )
}

// Somebody halfway through a form, or a chat message, is not leaving.
const typingSomething = () =>
  [...document.querySelectorAll('textarea, input:not([type]), input:is([type="text"], [type="email"], [type="tel"], [type="url"])')].some((field) => field.value.trim())

export default function SitePopups() {
  const path = useCurrentPath()
  // Not on a page that does not exist either: that visitor needs a way back.
  const suppressed = popupSuppressed(path) || !matchRoute(path)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (suppressed || alreadyHandled()) return undefined
    const desktop = window.matchMedia(DESKTOP)
    const onLeave = (event) => {
      // relatedTarget is null only when the pointer left the window itself.
      if (event.clientY > 0 || event.relatedTarget || !desktop.matches || alreadyHandled()) return
      // Never on top of the menu or another dialog.
      if (document.body.classList.contains('modal-open') || document.body.classList.contains('menu-open')) return
      if (typingSomething()) return
      remember('sessionStorage', 'wf-audit')
      setOpen(true)
      track('popup_view', { popup: POPUP })
    }
    document.addEventListener('mouseout', onLeave)
    return () => document.removeEventListener('mouseout', onLeave)
  }, [suppressed])

  const [close] = useState(() => () => {
    remember('localStorage', 'wf-audit-dismissed')
    setOpen(false)
    track('popup_dismiss', { popup: POPUP })
  })

  if (!open || suppressed) return null
  return (
    <Dialog onClose={close}>
      <h2 id="td-popup-title" className="td-modal-title">
        Before you go, want a second pair of eyes on your website?
      </h2>
      <p className="td-modal-line">We check it on a phone, on Google and after the form is sent, then email you what to fix first. No charge.</p>
      <TeardownForm source="audit-popup" />
    </Dialog>
  )
}
