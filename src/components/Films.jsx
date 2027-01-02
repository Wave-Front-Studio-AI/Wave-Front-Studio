import { useEffect, useRef, useState } from 'react'
import { ActionLink } from './ui.jsx'
import { settleOnFilms } from '../lib/settleOnFilms.js'

// Full-screen films, one after another, each with a few words and one button.
// The still picture is what loads first and what stays for anybody who asked for
// less motion or less data. The film fades in over it once it is really playing,
// only plays while it is on screen, and one button pauses them all.
const TALL = '(max-width: 760px), (max-aspect-ratio: 1/1)'

const wantsStills = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(navigator.connection?.saveData)

function Film({ item, first, held, onPlay }) {
  const section = useRef(null)
  const video = useRef(null)
  const near = useRef(false)
  const [on, setOn] = useState(false)
  const { film } = item

  useEffect(() => {
    if (wantsStills() || !('IntersectionObserver' in window)) return undefined
    const node = video.current
    const tall = window.matchMedia(TALL)
    const play = () => {
      if (!near.current || held) return node.pause()
      const src = `/videos/film/${film}${tall.matches ? '-m' : ''}.mp4`
      if (node.getAttribute('src') !== src) {
        setOn(false)
        node.src = src
      }
      return node.play().catch(() => {}) // the browser said no: the still picture stays
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        near.current = entry.isIntersecting
        play()
      },
      { threshold: 0.35 },
    )
    // The first film waits for the page itself to finish loading.
    const begin = () => seen.observe(section.current)
    if (document.readyState === 'complete') begin()
    else window.addEventListener('load', begin, { once: true })
    tall.addEventListener('change', play)
    return () => {
      window.removeEventListener('load', begin)
      tall.removeEventListener('change', play)
      seen.disconnect()
    }
  }, [film, held])

  const Title = first ? 'h1' : 'h2'
  const still = (tall, width) => `/images/film/${film}${tall ? '-m' : ''}-${width}.webp ${width}w`
  return (
    <section className={`fm ${on ? 'is-on' : ''}`} id={item.id} ref={section} aria-labelledby={`${item.id}-title`} data-place={first ? 'hero' : `film-${item.id}`}>
      <picture>
        <source media={TALL} srcSet={`${still(true, 720)}, ${still(true, 1080)}`} sizes="100vw" width="1080" height="1920" />
        <img src={`/images/film/${film}-1440.webp`} srcSet={`${still(false, 1440)}, ${still(false, 2560)}`} sizes="100vw" width="2560" height="1440" alt={item.alt} loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async" />
      </picture>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setOn(true)
          onPlay()
        }}
      />
      <div className="fm-shade" />
      <div className="fm-words">
        <Title id={`${item.id}-title`}>
          {item.title.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </Title>
        <p>{item.copy}</p>
        {item.price ? <p className="fm-price">{item.price}</p> : null}
        <ActionLink href={item.href} tone="light" cta={item.cta}>
          {item.label}
        </ActionLink>
      </div>
      {item.note ? <p className="fm-note">{item.note}</p> : null}
    </section>
  )
}

export default function Films({ items }) {
  const [held, setHeld] = useState(false)
  const [moving, setMoving] = useState(false)
  const [at, setAt] = useState(items[0].id)
  const wrap = useRef(null)

  useEffect(() => settleOnFilms(wrap.current), [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined
    const seen = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && setAt(entry.target.id)), { threshold: 0.6 })
    wrap.current.querySelectorAll('.fm').forEach((node) => seen.observe(node))
    return () => seen.disconnect()
  }, [])

  return (
    <div className="fms" data-films ref={wrap}>
      <nav className="fm-dots" aria-label="Films">
        {items.map((item) => (
          <a key={item.id} href={`#${item.id}`} aria-label={item.title.join(' ')} aria-current={item.id === at ? 'true' : undefined} />
        ))}
      </nav>
      {items.map((item, index) => (
        <Film key={item.id} item={item} first={index === 0} held={held} onPlay={() => setMoving(true)} />
      ))}
      {moving ? (
        <div className="fm-hold">
          <button type="button" onClick={() => setHeld((was) => !was)}>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d={held ? 'M2 1v10l9-5z' : 'M2 1h3v10H2zM7 1h3v10H7z'} fill="currentColor" />
            </svg>
            {held ? 'Play' : 'Pause'}
            <span className="sr-only"> the films</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
