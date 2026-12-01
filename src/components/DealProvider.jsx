import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { money } from '../packageQuote.js'
import { DEAL, DEAL_KEYS, HOT_MS, clockText, dealAmount, startDeal } from '../lib/pageDeal.js'

// The 25% page deal: starts on arrival, runs 15 minutes, and ends for good on this browser when the time runs out or the
// visitor leaves the page. The server-rendered page always shows normal prices; the deal only appears once the page is
// running in the browser, so there is nothing to mismatch.
const DealContext = createContext({ live: false, ended: false, msLeft: 0, hot: false, lockedAt: () => null })
export const useDeal = () => useContext(DealContext)

const read = (key) => {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}
const write = (key, value) => {
  try {
    if (value == null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, String(value))
  } catch {
    /* storage blocked: the deal still ends at zero for this visit */
  }
}

export function DealProvider({ children }) {
  const [phase, setPhase] = useState('idle') // idle (server render) | live | ended (just ended on this page) | over
  const [msLeft, setMsLeft] = useState(0)
  const [leaveNote, setLeaveNote] = useState(false)
  const deadline = useRef(0)
  const phaseRef = useRef('idle')
  const mounted = useRef(false)
  const noteShown = useRef(false)

  const move = useCallback((next) => {
    phaseRef.current = next
    setPhase(next)
  }, [])
  const finish = useCallback(
    (showNote) => {
      write(DEAL_KEYS.over, '1')
      write(DEAL_KEYS.deadline, null)
      write(DEAL_KEYS.left, null)
      setLeaveNote(false)
      move(showNote ? 'ended' : 'over')
    },
    [move],
  )

  useEffect(() => {
    mounted.current = true
    const navType = window.performance?.getEntriesByType?.('navigation')?.[0]?.type
    const result = startDeal({ over: read(DEAL_KEYS.over) === '1', left: read(DEAL_KEYS.left), deadline: read(DEAL_KEYS.deadline), now: Date.now(), navType })
    write(DEAL_KEYS.left, null)
    if (result.state === 'over') {
      finish(false)
    } else {
      deadline.current = result.deadline
      write(DEAL_KEYS.deadline, result.deadline)
      setMsLeft(result.deadline - Date.now())
      move('live')
    }

    const timer = window.setInterval(() => {
      if (phaseRef.current !== 'live') return
      const left = deadline.current - Date.now()
      if (left <= 0) finish(true)
      else setMsLeft(left)
    }, 250)
    // Closing the tab, going to another site or another page counts as leaving. A reload is told apart on the next load
    // (see startDeal), so it keeps the same deadline.
    const leaving = () => {
      if (phaseRef.current === 'live') write(DEAL_KEYS.left, Date.now())
    }
    window.addEventListener('pagehide', leaving)

    // Desktop only: one small note the first time the mouse heads out of the top of the window while the deal is live.
    const canHover = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    const out = (event) => {
      if (!canHover || phaseRef.current !== 'live' || noteShown.current) return
      if (event.relatedTarget || event.clientY > 0) return
      noteShown.current = true
      setLeaveNote(true)
      window.setTimeout(() => setLeaveNote(false), 8000)
    }
    document.addEventListener('mouseout', out)

    return () => {
      mounted.current = false
      window.clearInterval(timer)
      window.removeEventListener('pagehide', leaving)
      document.removeEventListener('mouseout', out)
      // Moving to another page inside the site ends it too. Deferred, so a development double-mount does not count.
      window.setTimeout(() => {
        if (!mounted.current && phaseRef.current === 'live') {
          write(DEAL_KEYS.over, '1')
          write(DEAL_KEYS.deadline, null)
        }
      }, 0)
    }
  }, [finish, move])

  const value = useMemo(
    () => ({
      live: phase === 'live',
      ended: phase === 'ended',
      msLeft,
      hot: phase === 'live' && msLeft <= HOT_MS,
      // The moment a request is sent: a time if the deal is still running, nothing if it is not.
      lockedAt: () => (phaseRef.current === 'live' && deadline.current - Date.now() > 0 ? new Date().toISOString() : null),
    }),
    [phase, msLeft],
  )

  return (
    <DealContext.Provider value={value}>
      {children}
      {leaveNote ? (
        <div className="deal-leave" role="status">
          <span>Your 25% ends when you leave this page.</span>
          <button type="button" onClick={() => setLeaveNote(false)} aria-label="Close this note">
            &times;
          </button>
        </div>
      ) : null}
    </DealContext.Provider>
  )
}

// The slim bar: the deal and its clock, or the plain note once it has ended on this page.
export function DealBar({ compact = false }) {
  const { live, ended, msLeft, hot } = useDeal()
  if (!live && !ended) return null
  if (ended) {
    return (
      <p className={`deal-bar is-ended ${compact ? 'is-compact' : ''}`} role="status">
        The 25% deal has ended. Prices are back to normal.
      </p>
    )
  }
  return (
    <p className={`deal-bar ${hot ? 'is-hot' : ''} ${compact ? 'is-compact' : ''}`}>
      25% off if you upgrade in this visit. Ends in <time className="deal-clock">{clockText(msLeft)}</time> or when you leave this page.
    </p>
  )
}

const Was = ({ n }) => (
  <span className="deal-was">
    <span className="sr-only">Regular price </span>
    {money(n)}
  </span>
)
const Now = ({ n }) => (
  <strong className="deal-now">
    <span className="sr-only">25% price </span>
    {money(dealAmount(n))}
  </strong>
)

// The prices while the deal is live: the regular price with a thick red slash, the 25% price large beside it, and a small
// 25% OFF tag. Monthly parts say exactly what the deal is on their own smaller line: 25% off each month for the first
// 6 months, then the normal price.
const Pill = () => <span className="deal-pill">25% OFF</span>

export function DealPrice({ amounts }) {
  const { s = 0, m = 0, from = false, unit = '' } = amounts
  const lead = from ? 'From ' : ''
  const tail = `for the first ${DEAL.months} months, then ${money(m)} a month`
  if (s > 0 && m > 0) {
    return (
      <span className="deal-price">
        <span className="deal-line">
          {lead && <span className="deal-lead">{lead}</span>}
          <Was n={s} />
          <Now n={s} />
          <span className="deal-unit">setup +</span>
          <Was n={m} />
          <Now n={m} />
          <span className="deal-unit">a month</span>
          <Pill />
        </span>
        <span className="deal-sub">Monthly part {tail}</span>
      </span>
    )
  }
  if (m > 0) {
    return (
      <span className="deal-price">
        <span className="deal-line">
          {lead && <span className="deal-lead">{lead}</span>}
          <Was n={m} />
          <Now n={m} />
          <span className="deal-unit">a month</span>
          <Pill />
        </span>
        <span className="deal-sub">{tail.replace(/^for/, 'For')}</span>
      </span>
    )
  }
  return (
    <span className="deal-price">
      <span className="deal-line">
        {lead && <span className="deal-lead">{lead}</span>}
        <Was n={s} />
        <Now n={s} />
        {unit ? <span className="deal-unit">{unit}</span> : null}
        <Pill />
      </span>
    </span>
  )
}
