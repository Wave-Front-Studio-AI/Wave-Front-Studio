import { useEffect, useRef, useState } from 'react'
import { home, mapDots, pins } from '../data/usOutline.js'
import { canUse3d, pinProgress, scrollToPin } from '../lib/scene.js'

const stops = [
  {
    title: 'A homeowner in Florida asks about a driveway.',
    copy: 'It can come from any of the main Resin Rock sites. The system gets the name, what they want and where they live, in one record.',
  },
  {
    title: 'The system looks for who works near them.',
    copy: 'It checks where the homeowner is against the installers who cover that area. No one opens a spreadsheet or a map.',
  },
  {
    title: 'The nearest installer gets the job.',
    copy: 'The details arrive while the homeowner is still thinking about it, so the first call is about their driveway and not about who they are.',
  },
  {
    title: 'No answer? It moves to the next one.',
    copy: 'A lead that sits is a lead that is lost. If the first installer goes quiet, the system reminds them, then passes the homeowner on.',
  },
]
const note = 'The places on this map are made up. They are not real homeowners or installers.'

// The same map, flat, for phones, reduced motion and the prerendered page. It
// shows the finished story: nearest installer asked, then the next one.
function FlatMap() {
  const [first, second] = pins
  const curve = (a, b) => `M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2 - 0.2} ${Math.min(a[1], b[1]) - 0.9} ${b[0]} ${b[1]}`
  const dots = mapDots(0.34)
    .map(([x, y]) => `M${x.toFixed(2)} ${y.toFixed(2)}h0`)
    .join('')
  return (
    <svg className="rt-map" viewBox="-8.7 -5.6 17.6 11.4" role="img" aria-label="A dot map of the United States. A lead in Florida goes to the nearest installer, then to the next one along.">
      <path d={dots} className="rt-land" />
      {pins.slice(2).map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="0.13" className="rt-pin" />
      ))}
      <path d={curve(home, first)} className="rt-hop" />
      <path d={curve(first, second)} className="rt-hop" />
      <circle cx={first[0]} cy={first[1]} r="0.2" className="rt-pin is-asked" />
      <circle cx={second[0]} cy={second[1]} r="0.24" className="rt-pin is-won" />
      <circle cx={home[0]} cy={home[1]} r="0.24" className="rt-pin is-won" />
    </svg>
  )
}

// The Resin Rock case study's story: how one lead finds an installer. Pinned and
// drawn with three.js on larger screens, a map and a list everywhere else.
export default function RoutingStory() {
  const [mode, setMode] = useState('list')
  const [active, setActive] = useState(0)
  const wrap = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 960px) and (min-height: 560px)')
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
    const update = (instant) => {
      const progress = pinProgress(story)
      setActive(Math.min(stops.length - 1, Math.floor(progress * stops.length)))
      scene?.setProgress(progress, instant === true)
    }
    const onScroll = () => visible && update()
    const onResize = () => scene?.resize()
    const onLost = () => !cancelled && setMode('list')
    node.addEventListener('webglcontextlost', onLost)
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import('../three/routingScene.js')
          .then(({ createRoutingScene }) => {
            if (cancelled) return
            scene = createRoutingScene(node)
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
    }
  }, [mode])

  if (mode === '3d') {
    return (
      <section className="rt" aria-labelledby="rt-title" ref={wrap} style={{ '--stops': stops.length }} data-place="routing-story">
        <div className="rt-stage">
          <div className="rt-words">
            <h2 className="wf-subtitle" id="rt-title">
              Follow one homeowner
            </h2>
            <div className="rt-stops">
              {stops.map((stop, index) => (
                <div className={`rt-stop ${index === active ? 'is-active' : ''}`} key={stop.title}>
                  <h3>{stop.title}</h3>
                  <p>{stop.copy}</p>
                </div>
              ))}
            </div>
            <div className="rt-nav">
              {stops.map((stop, index) => (
                <button
                  type="button"
                  key={stop.title}
                  className={index <= active ? 'is-done' : ''}
                  aria-label={`Step ${index + 1}: ${stop.title}`}
                  aria-current={index === active ? 'step' : undefined}
                  onClick={() => scrollToPin(wrap.current, (index + 0.55) / stops.length)}
                />
              ))}
            </div>
            <p className="wf-note">{note}</p>
          </div>
          <canvas ref={canvas} aria-hidden="true" />
        </div>
      </section>
    )
  }

  return (
    <section className="rt-flat wf-band is-ink" aria-labelledby="rt-title" data-place="routing-story">
      <div className="page-frame">
        <h2 className="wf-title" id="rt-title">
          Follow one homeowner
        </h2>
        <FlatMap />
        <ol className="rt-list">
          {stops.map((stop) => (
            <li key={stop.title}>
              <h3 className="wf-subtitle">{stop.title}</h3>
              <p>{stop.copy}</p>
            </li>
          ))}
        </ol>
        <p className="wf-note">{note}</p>
      </div>
    </section>
  )
}
