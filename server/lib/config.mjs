import { AD_FILES_URL } from '../../src/data/freeAds.js'

function number(value, fallback) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

function normalizeApiUrl(value) {
  const trimmed = String(value).trim().replace(/\/+$/, '')
  return /\/api($|\/)/.test(trimmed) ? trimmed : `${trimmed}/api`
}

function fieldMap(value) {
  if (!value) return undefined
  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : undefined
  } catch {
    return undefined
  }
}

export function loadConfig(env = process.env) {
  return {
    port: number(env.LEAD_SERVICE_PORT, 8787),
    allowedOrigins: (env.LEAD_ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
      .split(',').map((value) => value.trim()).filter(Boolean),
    // Where the studio's own leads go: the Pipeline app, which shows them in Wavefront Core. The key is the website's
    // own (WEBSITE_LEAD_SECRET in the Pipeline app) and only opens that one door.
    pipelineLeadUrl: env.PIPELINE_LEAD_URL || 'https://crmpipeline.base44.app/functions/receiveLead',
    pipelineLeadSecret: env.WEBSITE_LEAD_SECRET || '',
    pipelineTimeoutMs: number(env.PIPELINE_TIMEOUT_MS, 9_000),
    // Each look for an earlier STOP in the old CRM may take this long. If it runs out, no permission to text is recorded.
    optOutTimeoutMs: number(env.OPT_OUT_TIMEOUT_MS, 3_000),
    // Client sites whose own customer leads come through this service. They stay in the studio's old CRM (the
    // BASE44_ settings below) and are emailed to the client; they never go to Pipeline or Wavefront Core.
    leadNotify: { 'smith-land-management': 'service@smithlandmanagement.com' },
    base44ApiUrl: normalizeApiUrl(env.BASE44_API_URL || 'https://divergent-nexus-growth-hub.base44.app/api'),
    base44AppId: env.BASE44_APP_ID || '',
    base44Key: env.BASE44_API_KEY || '',
    base44AuthStyle: (env.BASE44_AUTH_STYLE || 'bearer').toLowerCase(),
    base44Entity: env.BASE44_ENTITY || 'ProspectLead',
    base44StageField: env.BASE44_STAGE_FIELD || 'pipeline_stage',
    base44Stage: env.BASE44_NEW_LEAD_STAGE || 'new',
    base44StatusField: env.BASE44_STATUS_FIELD || 'status',
    base44Status: env.BASE44_NEW_LEAD_STATUS || 'found',
    base44LeadSource: env.BASE44_LEAD_SOURCE || 'website',
    base44Owner: env.BASE44_LEAD_OWNER || 'Daniel Michaelis',
    base44OwnerEmail: env.BASE44_LEAD_OWNER_EMAIL || 'daniel@wavefrontstudiostaff.com',
    base44TimeoutMs: number(env.BASE44_TIMEOUT_MS, 8_000),
    // All the checks before a lead is saved share this long. Slower than that, and the lead is saved without them.
    base44ChecksMs: number(env.BASE44_CHECKS_MS, 6_000),
    base44FieldMap: fieldMap(env.BASE44_FIELD_MAP),
    // Tells a Resin Rock rep, in Resin Rock Pro, that their referral came in (server/lib/repAlert.mjs). Needs the shared secret.
    repAlertUrl: env.REP_ALERT_URL || 'https://resinrockpro.app/functions/wf-referral-alert',
    repAlertSecret: env.WF_REFERRAL_SECRET || '',
    // The ad team's private chat for free ad sign-ups, reached through Resin Rock Pro's public form (server/lib/adSignup.mjs).
    adSignupUrl: env.AD_SIGNUP_URL || AD_FILES_URL,
    // Safety net: when the CRM cannot take a lead, it is emailed to the studio instead.
    emailProvider: (env.EMAIL_PROVIDER || '').toLowerCase(),
    emailFrom: env.EMAIL_FROM || '',
    emailTo: env.LEAD_FALLBACK_EMAIL || env.EMAIL_REPLY_TO || '',
    emailBcc: env.EMAIL_BCC || '',
    resendKey: env.RESEND_API_KEY || '',
    postmarkToken: env.POSTMARK_SERVER_TOKEN || '',
    sendgridKey: env.SENDGRID_API_KEY || '',
  }
}
