/* global __BUILD_TIME__ */
import { useEffect, useState } from 'react'
import { NEW_YEAR_WINDOW, newYearActive, newYearMsLeft } from '../newYearWindow.js'

// `false` while the offer runs, `true` once it is over. The first render uses the
// time the site was built, so a build made after the deadline prerenders the
// ended page. The browser then checks the real clock every second, so a visitor
// who is on the page at midnight sees it switch without a rebuild.
export function useNewYearEnded() {
  const [ended, setEnded] = useState(() => !newYearActive(typeof __BUILD_TIME__ === 'string' ? __BUILD_TIME__ : undefined))
  useEffect(() => {
    const check = () => setEnded(!newYearActive())
    check()
    const timer = window.setInterval(check, 1000)
    return () => window.clearInterval(timer)
  }, [])
  return ended
}

function parts(ms) {
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms % 86400000) / 3600000),
    minutes: Math.floor((ms % 3600000) / 60000),
    seconds: Math.floor((ms % 60000) / 1000),
  }
}

// The deadline and a clock counting down to it. The words are there from the
// first paint; only the digits wait for the browser, and space is held for them.
export function NewYearCountdown() {
  const [left, setLeft] = useState(null)
  useEffect(() => {
    const tick = () => setLeft(parts(newYearMsLeft()))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])
  const pad = (n) => String(n).padStart(2, '0')
  const cell = (value, label, width = 2) => (
    <div>
      <b>{left ? (width === 2 ? pad(value) : value) : '--'}</b>
      <small>{label}</small>
    </div>
  )
  return (
    <div className="ny-deadline">
      <p>
        <strong>Offer ends {NEW_YEAR_WINDOW.endsLabel}.</strong>
      </p>
      <div className="ny-clock" role="timer" aria-label="Time left on the New Year offer">
        {cell(left?.days, 'Days', 1)}
        {cell(left?.hours, 'Hrs')}
        {cell(left?.minutes, 'Min')}
        {cell(left?.seconds, 'Sec')}
      </div>
    </div>
  )
}
