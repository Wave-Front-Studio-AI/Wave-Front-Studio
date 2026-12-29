// Pages that must stay readable with nothing overlaying them. /platform/ is the
// public app home page Google's OAuth reviewers open logged out, and Meta's
// reviewers check /data-deletion/, so no modal may cover either. The rest
// already ask for the visitor's details, and a second form on top of the
// first only gets in the way.
// /website-upgrade has its own 25% deal, which replaces the sitewide deals and the exit popup.
// /new-year is the page the sitewide offer links to.
export const noPopupPaths = new Set(['/platform', '/data-deletion', '/contact', '/free-website-audit', '/free-setup', '/package-builder', '/website-upgrade', '/new-year', '/website-plan', '/resin-rock-case-study', '/growth-audit', '/elevated-case-study'])
// The $1 Website pages hold an intake form and full page previews, so no popup covers them.
export const noPopupPrefixes = ['/1-dollar-website']

export const popupSuppressed = (path) => noPopupPaths.has(path) || noPopupPrefixes.some((prefix) => path.startsWith(prefix))
