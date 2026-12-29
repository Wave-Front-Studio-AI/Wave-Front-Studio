// With a mouse, a trackpad or the keyboard, a scroll that ends between two films
// carries on to the next one, the way it was last heading. A long flick that
// passes a whole film rests on the nearest one instead, so none is skipped. The
// browser's own scroll snapping would pull a single notch of the wheel back to
// where it started, so only touch screens use that (film.css). Nudges under 5%
// of the screen, like one press of an arrow key, are left alone.
export function settleOnFilms(wrap) {
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (!mouse.matches || calm.matches) return () => {}
  let rest = window.scrollY
  let last = rest
  let down = true
  // The film whose button the Tab key just reached. It has to stay on screen.
  let tabbed = null
  let timer
  const settle = () => {
    const here = window.scrollY
    const top = (node) => Math.round(node.getBoundingClientRect().top + here)
    const stops = [...wrap.children].filter((node) => node.matches('.fm')).map(top)
    stops.push(Math.round(wrap.getBoundingClientRect().bottom + here))
    if (tabbed) {
      const to = top(tabbed)
      tabbed = null
      rest = to
      if (Math.abs(to - here) > 1) window.scrollTo({ top: to, behavior: 'smooth' })
      return
    }
    if (here >= stops.at(-1) || stops.some((stop) => Math.abs(stop - here) < 2)) {
      rest = here
      return
    }
    if (Math.abs(here - rest) < window.innerHeight * 0.05) return
    const before = stops.findLast((stop) => stop < here) ?? stops[0]
    const after = stops.find((stop) => stop > here)
    const passed = stops.some((stop) => Math.abs(stop - rest) > 1 && stop > Math.min(rest, here) && stop < Math.max(rest, here))
    const onward = passed ? after - here < here - before : down
    window.scrollTo({ top: onward ? after : before, behavior: 'smooth' })
  }
  const soon = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(settle, 120)
  }
  const onScroll = () => {
    const here = window.scrollY
    if (here !== last) down = here > last
    last = here
    soon()
  }
  const onFocus = (event) => {
    if (!event.target.matches(':focus-visible')) return
    tabbed = event.target.closest('.fm')
    if (tabbed) soon()
  }
  const forget = () => {
    tabbed = null
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('wheel', forget, { passive: true })
  window.addEventListener('pointerdown', forget, { passive: true })
  wrap.addEventListener('focusin', onFocus)
  return () => {
    window.clearTimeout(timer)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('wheel', forget)
    window.removeEventListener('pointerdown', forget)
    wrap.removeEventListener('focusin', onFocus)
  }
}
