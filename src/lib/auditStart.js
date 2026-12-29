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
