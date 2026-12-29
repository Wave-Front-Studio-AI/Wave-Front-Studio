// Work that waits on somebody's yes. Previews and local builds show it so the
// studio can review it; the live site does not, even if the branch is merged
// first. Vite bakes __LIVE_SITE__ into the bundles, and scripts/prerender.mjs
// reads the same answer from Vercel. Anything here is left out of a live build
// completely: page, code and pictures (scripts/site-audit.mjs checks).
/* global __LIVE_SITE__ */
const liveSite = typeof __LIVE_SITE__ === 'boolean' ? __LIVE_SITE__ : globalThis.process?.env?.VERCEL_ENV === 'production'

// Set to true once Jason Lone has said yes to being named.
const elevatedApproved = false
export const showElevated = elevatedApproved || !liveSite
// Its pictures in public/images/work/ all start with this.
export const ELEVATED_PICTURES = 'elevated-'
