// With a mouse, a trackpad or the keyboard, a scroll that ends between two films
// carries on to the next one in the same direction. The browser's own scroll
// snapping would pull a single notch of the wheel back to where it started, so
// only touch screens use that (film.css). Nudges under 5% of the screen, like one
// press of an arrow key, are left alone.
export function settleOnFilms(wrap) {
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)')
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (!mouse.matches || calm.matches) return () => {}
  let rest = window.scrollY
  let timer
  const settle = () => {
    const here = window.scrollY
    const moved = here - rest
    const stops = [...wrap.children].filter((node) => node.matches('.fm')).map((node) => Math.round(node.getBoundingClientRect().top + here))
    stops.push(Math.round(wrap.getBoundingClientRect().bottom + here))
    if (here >= stops.at(-1) || stops.some((stop) => Math.abs(stop - here) < 2)) {
      rest = here
      return
    }
    if (Math.abs(moved) < window.innerHeight * 0.05) return
    const to = moved > 0 ? stops.find((stop) => stop > here) : stops.findLast((stop) => stop < here)
    window.scrollTo({ top: to, behavior: 'smooth' })
  }
  const onScroll = () => {
    window.clearTimeout(timer)
    timer = window.setTimeout(settle, 120)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    window.clearTimeout(timer)
    window.removeEventListener('scroll', onScroll)
  }
}
