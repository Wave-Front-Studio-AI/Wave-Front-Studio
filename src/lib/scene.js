// Used by the map on the Resin Rock case study (components/RoutingStory.jsx).

// 3D is for larger screens, people who have not asked for less motion, and
// browsers that can draw it. Everyone else gets the illustrated version.
// Big enough for a pinned scene with its words beside it, even with the text
// spaced out.
export const SCENE_FITS = '(min-width: 960px) and (min-height: 620px)'

export function canUse3d() {
  if (typeof window === 'undefined') return false
  if (!window.matchMedia(SCENE_FITS).matches) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (navigator.connection?.saveData) return false
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(gl)
  } catch {
    return false
  }
}

// Where a pinned story is in its stretch, from 0 to 1.
export function pinProgress(wrap) {
  const box = wrap.getBoundingClientRect()
  const span = box.height - wrap.firstElementChild.offsetHeight
  return span > 0 ? Math.min(1, Math.max(0, -box.top / span)) : 0
}

// Scrolls the page to a point in that stretch.
export function scrollToPin(wrap, progress, behavior = 'instant') {
  const box = wrap.getBoundingClientRect()
  const span = box.height - wrap.firstElementChild.offsetHeight
  window.scrollTo({ top: window.scrollY + box.top + span * progress, behavior })
}
