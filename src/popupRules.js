import { showElevated } from './lib/pending.js'

// Pages that must stay readable with nothing overlaying them. /platform/ is the
// public app home page Google's OAuth reviewers open logged out, and Meta's
// reviewers check /data-deletion/, so no dialog may cover either. The rest are
// tools or pages that already ask for the visitor's details, and a second form
// on top of the first only gets in the way.
export const noPopupPaths = new Set([
  '/platform',
  '/data-deletion',
  '/privacy-policy',
  '/terms-of-use',
  '/cookie-policy',
  '/sms-policy',
  '/do-not-sell',
  '/contact',
  '/free-website-audit',
  '/growth-audit',
  '/lost-leads',
  '/free-setup',
  '/package-builder',
  '/website-upgrade',
  '/new-year',
  '/website-plan',
  '/marketing-help',
  '/free-ads',
  '/resin-rock-case-study',
  ...(showElevated ? ['/elevated-case-study'] : []),
])
// The $1 Website pages hold an intake form and full page previews.
export const noPopupPrefixes = ['/1-dollar-website']

export const popupSuppressed = (path) => noPopupPaths.has(path) || noPopupPrefixes.some((prefix) => path.startsWith(prefix))
