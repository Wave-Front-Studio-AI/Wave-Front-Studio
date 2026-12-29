import { useEffect, useRef, useState } from 'react'

function Arrow({ back = false }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d={back ? 'M16 10H4m5-5-5 5 5 5' : 'M4 10h12m-5-5 5 5-5 5'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Real homepages in a row that scrolls sideways. Touch and trackpads scroll it as
// they scroll anything else; a mouse can drag it, and lets go with a short glide.
export default function SiteStrip({ sites, label = 'Websites we built' }) {
  const row = useRef(null)
  const held = useRef(null)
  const [ends, setEnds] = useState({ start: true, end: false })

  useEffect(() => {
    const node = row.current
    const look = () => {
      const start = node.scrollLeft < 8
      const end = node.scrollLeft + node.clientWidth > node.scrollWidth - 8
      setEnds((was) => (was.start === start && was.end === end ? was : { start, end }))
    }
    look()
    node.addEventListener('scroll', look, { passive: true })
    window.addEventListener('resize', look)
    return () => {
      node.removeEventListener('scroll', look)
      window.removeEventListener('resize', look)
    }
  }, [])

  const glide = (left) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row.current.scrollTo({ left, behavior: calm ? 'auto' : 'smooth' })
  }
  const turn = (way) => {
    const [first, second] = row.current.children
    glide(row.current.scrollLeft + way * (second.offsetLeft - first.offsetLeft))
  }

  // One press moves one site, the same as the buttons under the row.
  const keys = (event) => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!way || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    if (!event.repeat) turn(way)
  }

  const press = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a')) return
    held.current = { x: event.clientX, left: row.current.scrollLeft, last: event.clientX, at: event.timeStamp, speed: 0 }
    row.current.setPointerCapture(event.pointerId)
    row.current.classList.add('is-held')
  }
  const move = (event) => {
    const from = held.current
    if (!from) return
    const time = event.timeStamp - from.at
    if (time > 0) from.speed = (from.last - event.clientX) / time
    from.last = event.clientX
    from.at = event.timeStamp
    row.current.scrollLeft = from.left + from.x - event.clientX
  }
  const release = (event) => {
    const from = held.current
    if (!from) return
    held.current = null
    row.current.classList.remove('is-held')
    // Held still before letting go: it stays where it was put.
    if (event.timeStamp - from.at < 80 && Math.abs(from.speed) > 0.2) glide(row.current.scrollLeft + from.speed * 260)
  }

  return (
    <div className="st">
      <ul className="st-row" ref={row} tabIndex={0} aria-label={label} onKeyDown={keys} onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={release}>
        {sites.map((site, index) => (
          <li key={site.name}>
            <figure>
              <img
                src={site.image}
                srcSet={`${site.small} 720w, ${site.image} 1080w, ${site.large} 2160w`}
                sizes="(max-width: 860px) 86vw, (max-width: 1742px) 62vw, 1080px"
                width="1080"
                height="675"
                alt={site.alt}
                draggable="false"
                decoding="async"
                loading={index < 2 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
              />
              <figcaption>
                <a href={site.href} data-cta={site.cta || `Open ${site.name}`} rel={site.href.startsWith('http') ? 'noopener' : undefined}>
                  {site.name}
                </a>
                <span>{site.tie}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="page-frame st-turn">
        <button type="button" aria-label="Previous website" aria-disabled={ends.start || undefined} onClick={() => ends.start || turn(-1)}>
          <Arrow back />
        </button>
        <button type="button" aria-label="Next website" aria-disabled={ends.end || undefined} onClick={() => ends.end || turn(1)}>
          <Arrow />
        </button>
      </div>
    </div>
  )
}
