// The home page asks the Growth Audit's first question. The answer travels to
// /growth-audit/ in this browser tab only: not in the address, not to a server.
const KEY = 'wf-audit-start'

export function saveAuditStart(inquiries) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ inquiries }))
  } catch {
    /* storage blocked: the audit simply asks the question again */
  }
}

// Read once, then cleared, so a later visit starts empty.
export function takeAuditStart() {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(KEY) || 'null')
    window.sessionStorage.removeItem(KEY)
    const inquiries = Number(saved?.inquiries)
    return Number.isFinite(inquiries) && inquiries >= 0 ? { inquiries } : null
  } catch {
    return null
  }
}

// The audit's own answers, so a reload or a look at another page does not lose
// them. Same place, same limits: this tab, never sent anywhere.
const PROGRESS = 'wf-audit-progress'

export function saveAuditProgress(progress) {
  try {
    window.sessionStorage.setItem(PROGRESS, JSON.stringify(progress))
  } catch {
    /* storage blocked: a reload starts again */
  }
}

// `blank` is the empty set of answers: only its fields, with values of the same
// kind, are taken back.
export function loadAuditProgress(blank) {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(PROGRESS) || 'null')
    if (!saved?.answers) return null
    const answers = Object.fromEntries(Object.entries(blank).map(([key, empty]) => [key, typeof saved.answers[key] === typeof empty ? saved.answers[key] : empty]))
    return { answers, share: typeof saved.share === 'string' ? saved.share : '' }
  } catch {
    return null
  }
}

export function clearAuditProgress() {
  try {
    window.sessionStorage.removeItem(PROGRESS)
  } catch {
    /* nothing to clear */
  }
}
