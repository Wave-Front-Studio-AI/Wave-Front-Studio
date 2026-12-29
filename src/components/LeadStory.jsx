import { useEffect, useRef, useState } from 'react'
import { ArrowIcon } from './Icons.jsx'
import { leadStops, leadStory } from '../data/leadStory.js'
import { SCENE_FITS, canUse3d, pinProgress, scrollToPin } from '../lib/scene.js'
import { track } from '../lib/track.js'

function StopCopy({ stop }) {
  return (
    <>
      <h3>{stop.title}</h3>
      <p>{stop.copy}</p>
      {stop.lost ? (
        <p className="ls-lost">
          <strong>Lost here:</strong> {stop.lost}
        </p>
      ) : null}
      <a className="text-link on-dark" href={stop.link[1]}>
        {stop.link[0]} <ArrowIcon />
      </a>
    </>
  )
}

// The home page's story. On larger screens it pins while three.js draws the lead
// going through five gates (three/leadScene.js), driven only by scrolling. The
// prerendered page, phones and reduced motion get the same five stops as a list
// with pictures.
export default function LeadStory() {
  const [mode, setMode] = useState('list')
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)
  const wrap = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    const wide = window.matchMedia(SCENE_FITS)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    const choose = () => setMode(canUse3d() ? '3d' : 'list')
    choose()
    wide.addEventListener('change', choose)
    calm.addEventListener('change', choose)
    return () => {
      wide.removeEventListener('change', choose)
      calm.removeEventListener('change', choose)
    }
  }, [])

  useEffect(() => {
    if (mode !== '3d') return undefined
    const node = canvas.current
    const story = wrap.current
    let scene = null
    let cancelled = false
    let visible = false
    const seen = new Set()

    const update = (instant) => {
      const progress = pinProgress(story)
      // The words change as the camera goes through the gate, just before the
      // next stop begins.
      const index = Math.min(leadStops.length - 1, Math.floor(progress * leadStops.length + 0.08))
      setActive(index)
      if (progress > 0 && !seen.has(index)) {
        seen.add(index)
        track('story_step', { step: index + 1 })
      }
      scene?.setProgress(progress, instant === true)
    }
    const onScroll = () => visible && update()
    const onResize = () => scene?.resize()
    // If the graphics card drops the canvas, show the list instead of a hole.
    const onLost = () => !cancelled && setMode('list')
    node.addEventListener('webglcontextlost', onLost)

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import('../three/leadScene.js')
          .then(({ createLeadScene }) => {
            if (cancelled) return
            scene = createLeadScene(node, {
              images: leadStops.map((stop) => [stop.before, stop.after]),
              onReady: () => !cancelled && setReady(true),
            })
            update(true)
            scene.setActive(visible)
          })
          .catch(onLost)
      },
      { rootMargin: '60% 0px' },
    )
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      scene?.setActive(visible)
      if (visible) update()
    })
    near.observe(story)
    onScreen.observe(story)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      cancelled = true
      near.disconnect()
      onScreen.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      node.removeEventListener('webglcontextlost', onLost)
      scene?.dispose()
      setReady(false)
    }
  }, [mode])

  // Middle of a stop's stretch: the screen has changed and the gate is shut.
  const show = (index) => scrollToPin(wrap.current, (index + 0.5) / leadStops.length)

  return (
    <section className="ls wf-band is-ink" id="follow-one-lead" aria-labelledby="ls-title" data-place="story">
      <div className="page-frame ls-head">
        <h2 className="wf-title is-wide" id="ls-title">
          {leadStory.title}
        </h2>
        <div>
          <p className="wf-lede">{mode === '3d' ? leadStory.copy3d : leadStory.copy}</p>
          <p className="wf-note">{mode === '3d' ? leadStory.note3d : leadStory.note}</p>
        </div>
      </div>

      {mode === '3d' ? (
        <div className="ls-pin" ref={wrap} style={{ '--stops': leadStops.length }}>
          <div className="ls-stage">
            <canvas ref={canvas} className="ls-canvas" aria-hidden="true" />
            {ready ? null : <img className="ls-waiting" src={leadStops[active].before} alt="" width="900" height="1200" />}
            <div className="page-frame ls-words">
              <div className="ls-stops">
                {leadStops.map((stop, index) => (
                  <div
                    className={`ls-stop ${index === active ? 'is-active' : ''}`}
                    key={stop.label}
                    // Tabbing into a stop that is not showing brings it up.
                    onFocus={() => index !== active && show(index)}
                  >
                    <StopCopy stop={stop} />
                    {/* What the canvas shows, for people who cannot see it. */}
                    <p className="sr-only">{stop.alt}</p>
                  </div>
                ))}
              </div>
              <ol className="ls-times" aria-label="Stops in the story">
                {leadStops.map((stop, index) => (
                  <li key={stop.label}>
                    <button
                      type="button"
                      className={index <= active ? 'is-done' : ''}
                      aria-current={index === active ? 'step' : undefined}
                      onClick={() => show(index)}
                    >
                      <span>{stop.time}</span>
                      {stop.label}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : (
        <ol className="page-frame ls-list">
          {leadStops.map((stop) => (
            <li key={stop.label}>
              <img src={stop.small} alt={stop.alt} width="520" height="693" loading="lazy" decoding="async" />
              <div>
                <p className="ls-time">
                  <span className="wf-dot" aria-hidden="true" /> {stop.time} p.m.
                </p>
                <StopCopy stop={stop} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
