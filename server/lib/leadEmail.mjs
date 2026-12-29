// Safety net for the lead form: if the CRM cannot take a lead, the studio gets it
// by email instead of the visitor being sent away. Uses whichever email service
// the site is already set up with (EMAIL_PROVIDER). Returns true only when the
// provider accepted the message.
const text = (value) => (value == null ? '' : String(value).trim())

export function leadEmailBody(lead, intro = 'This enquiry came in through the website, but the CRM could not save it, so it is here by email. Add it to the CRM by hand.') {
  const rows = [
    ['Name', lead.name],
    ['Email', lead.email],
    ['Phone', lead.phone],
    ['Business', lead.company],
    ['Website', lead.website],
    ['Source', lead.source],
  ].filter(([, value]) => text(value))
  const lines = rows.map(([label, value]) => `${label}: ${text(value)}`)
  return [
    intro,
    '',
    ...lines,
    '',
    text(lead.notes),
    lead.smsConsent ? '\nTexts about the enquiry: the visitor ticked the box.' : '',
    lead.smsMarketingConsent ? 'Marketing texts: the visitor ticked the box.' : '',
  ].filter((line, index, all) => line || (index > 0 && all[index - 1])).join('\n')
}

// Says why the email did not go, without secrets: which setting is missing, or
// the provider's status and short reason.
const why = (reason) => console.error(JSON.stringify({ at: new Date().toISOString(), event: 'lead_email_failed', reason }))

async function send(url, options, fetchImpl) {
  let response
  try {
    response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(5000) })
  } catch (error) {
    why(`no answer: ${error.name}`)
    return false
  }
  if (!response.ok) {
    const detail = (await response.text().catch(() => '')).replace(/[\r\n]+/g, ' ').slice(0, 160)
    why(`provider answered ${response.status}: ${detail}`)
  }
  return response.ok
}

// options.to / options.subject / options.intro let a site's own owner get a
// copy of its leads (see notifyLead); with none, it is the studio safety net.
export async function emailLead(lead, config, fetchImpl = fetch, options = {}) {
  const to = text(options.to) || text(config.emailTo)
  const from = text(config.emailFrom)
  if (!to) return (why('no recipient set (LEAD_FALLBACK_EMAIL or EMAIL_REPLY_TO)'), false)
  if (!from) return (why('no sender set (EMAIL_FROM)'), false)
  const subject = options.subject || `Website enquiry (CRM unavailable): ${text(lead.name) || text(lead.email) || text(lead.phone) || 'new lead'}`
  const body = options.intro ? leadEmailBody(lead, options.intro) : leadEmailBody(lead)
  const replyTo = text(lead.email)
  try {
    if (config.emailProvider === 'resend' && config.resendKey) {
      return await send('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${config.resendKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from, to: [to], ...((config.emailBcc && !options.to) ? { bcc: [config.emailBcc] } : {}), ...(replyTo ? { reply_to: replyTo } : {}), subject, text: body }),
      }, fetchImpl)
    }
    if (config.emailProvider === 'postmark' && config.postmarkToken) {
      return await send('https://api.postmarkapp.com/email', {
        method: 'POST',
        headers: { 'x-postmark-server-token': config.postmarkToken, 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ From: from, To: to, ...((config.emailBcc && !options.to) ? { Bcc: config.emailBcc } : {}), ...(replyTo ? { ReplyTo: replyTo } : {}), Subject: subject, TextBody: body, MessageStream: 'outbound' }),
      }, fetchImpl)
    }
    if (config.emailProvider === 'sendgrid' && config.sendgridKey) {
      return await send('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: { authorization: `Bearer ${config.sendgridKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: to }], ...((config.emailBcc && !options.to) ? { bcc: [{ email: config.emailBcc }] } : {}) }],
          from: { email: from },
          ...(replyTo ? { reply_to: { email: replyTo } } : {}),
          subject,
          content: [{ type: 'text/plain', value: body }],
        }),
      }, fetchImpl)
    }
  } catch (error) {
    why(`send threw: ${error.message}`)
    return false
  }
  why(`provider "${config.emailProvider || 'none'}" is not set up here (supported: resend, postmark, sendgrid, with its key set)`)
  return false
}

// Some sites we build for clients send their leads to us, and the client wants
// each one in their own inbox too. The lead is already (or about to be) in the
// CRM; this is only the client's copy. It never throws and never blocks the lead.
export async function notifyLead(lead, config, fetchImpl = fetch) {
  const to = text((config.leadNotify || {})[text(lead.source)])
  if (!to) return false
  try {
    return await emailLead(lead, config, fetchImpl, {
      to,
      subject: `New quote request: ${text(lead.name) || text(lead.phone) || text(lead.email) || 'website visitor'}`,
      intro: 'A new quote request came in from your website. Call them back soon. Reply to this email to reach them if they gave an email address.',
    })
  } catch (error) {
    why(`notify threw: ${error.message}`)
    return false
  }
}
