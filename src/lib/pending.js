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

// Set to true once the owner of Resin Bound of Northern Michigan has said yes.
const michiganApproved = false
export const showMichigan = michiganApproved || !liveSite

// Set to true once Troy Smith of Smith Land Management has said yes.
const smithApproved = false
export const showSmith = smithApproved || !liveSite

// How the pictures of each start, in public/images/work/ and public/images/gallery/.
// Whatever is still waiting comes back out of a live build.
export const waitingPictures = [...(showElevated ? [] : ['elevated-']), ...(showMichigan ? [] : ['michigan-']), ...(showSmith ? [] : ['smith-'])]

// This clip shows the Northern Michigan home page for about five seconds.
export const waitingVideos = showMichigan ? [] : ['upgrade-custom-design']
