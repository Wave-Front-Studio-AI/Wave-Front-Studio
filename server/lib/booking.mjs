// A call booked from the website arrives here from the Meeting Center (its "webhook CRM" connection), in
// the Meeting Center's own shape. This turns it into the same answers a form would send.
const text = (value) => (value == null ? '' : String(value).trim())
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export const isMeetingEvent = (body) => isObject(body) && isObject(body.meeting) && isObject(body.contact)
// Reschedules, cancellations and connection tests are not new leads, and neither is a call booked with the same
// people on another company's booking page.
export const isNewBooking = (body) => isMeetingEvent(body) && body.event === 'booked' && /wavefront/i.test(text(body.meeting.event_type))

function when(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return `${new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeStyle: 'short', timeZone: 'America/New_York' }).format(date)} (New York time)`
}

export function bookingAnswers({ contact, meeting }) {
  // The guest's answers come as "Question: answer" lines.
  const answers = Object.fromEntries(
    text(contact.notes).split('\n').map((line) => /^(.+?\?|[^:]+?)(?:\s*\([^)]*\))?:\s*(.+)$/.exec(line)).filter(Boolean).map(([, question, answer]) => [question.trim(), answer.trim()]),
  )
  const help = Object.entries(answers).find(([question]) => /help with/i.test(question))?.[1] || ''
  return {
    source: 'booking',
    submission_id: `booking-${text(meeting.id)}`,
    page: 'meeting-center.com/book/wavefront-studio',
    subject: help ? `A call about ${help}` : text(meeting.event_type) || 'A call',
    message: help,
    name: text(contact.guest_name),
    email: text(contact.guest_email),
    phone: text(contact.guest_phone),
    company: text(contact.company),
    labelled: { 'Call booked for': when(meeting.start_time), 'Call with': text(meeting.host_email), ...answers },
  }
}
