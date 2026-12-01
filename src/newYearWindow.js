// The New Year offer: 20% off any website or marketing package booked by the end of 2026.
// Kept apart from the prices so the site-wide popup can read the dates without
// pulling the package catalogue into every page.
// The deadline is 11:59 PM Eastern on Thursday, December 31, 2026 (EST, UTC-5).
export const NEW_YEAR_WINDOW = {
  start: '2026-12-01T00:00:00-05:00',
  // The sitewide pop-up and banner start the second the Black Friday deals end (11:59 PM Eastern, Dec 1).
  popupStart: '2026-12-02T00:00:00-05:00',
  endExclusive: '2027-01-01T00:00:00-05:00',
  validThrough: '2026-12-31T23:59:59-05:00',
  endsLabel: 'Thursday, December 31 at 11:59 PM Eastern',
  endsShort: 'December 31',
}

export const NEW_YEAR_PCT = 20

export function newYearActive(now = new Date()) {
  const time = new Date(now).getTime()
  return time >= Date.parse(NEW_YEAR_WINDOW.start) && time < Date.parse(NEW_YEAR_WINDOW.endExclusive)
}

// Whole milliseconds left, never below zero.
export function newYearMsLeft(now = new Date()) {
  return Math.max(0, Date.parse(NEW_YEAR_WINDOW.endExclusive) - new Date(now).getTime())
}

// The sitewide pop-up and banner: from the moment the Black Friday ones end until the deadline.
export function newYearPopupActive(now = new Date()) {
  const time = new Date(now).getTime()
  return time >= Date.parse(NEW_YEAR_WINDOW.popupStart) && time < Date.parse(NEW_YEAR_WINDOW.endExclusive)
}
