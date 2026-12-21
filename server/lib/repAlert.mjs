// Tells Resin Rock Pro that a rep's referral came in, so the rep gets a bell alert (and a phone alert if they
// turned those on). It sends nothing to the customer. Never throws and never holds the lead up for long: a failed
// alert is logged and the lead is already saved.
export async function alertRep(lead, config, fetchImpl = fetch) {
  if (!lead.rep || !config.repAlertSecret) return false
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 4000)
  try {
    const response = await fetchImpl(config.repAlertUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-referral-secret': config.repAlertSecret },
      body: JSON.stringify({
        rep: lead.rep,
        name: lead.name,
        business: lead.company,
        need: lead.repNeed || '',
      }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`status ${response.status}`)
    return true
  } catch (error) {
    console.error(JSON.stringify({ at: new Date().toISOString(), event: 'rep_alert_failed', message: error.message }))
    return false
  } finally {
    clearTimeout(timer)
  }
}
