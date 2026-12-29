import { useEffect, useRef, useState } from 'react'
import VideoTranscript from './VideoTranscript.jsx'

// Bump when a clip or poster is re-cut, so returning visitors get the new file.
export const VIDEO_VERSION = 5
const versioned = (url) => `${url}?v=${VIDEO_VERSION}`

// A short explainer clip with the words burned into the picture. It plays muted when it scrolls into view
// (unless the visitor asked for reduced motion), and "Tap for sound" turns the voice on. Nothing but the poster
// image loads until then (preload="none").
export default function ServiceVideo({ src, poster, title, caption, bakedPoster = false, onEnded }) {
  const video = useRef(null)
  const frame = useRef(null)
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(true)
  // Set once the visitor presses play or sound themselves: from then on the page stops starting and pausing the clip.
  const manual = useRef(false)

  useEffect(() => {
    const node = frame.current
    const media = video.current
    if (!node || !media) return undefined
    const calm = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // While a dialog is open (the upgrade picker), only a clip inside the dialog may play: the ones on the page behind it
    // are paused and do not autoplay. Nothing is resumed when it closes; in-view autoplay picks up again as normal.
    const inDialog = Boolean(node.closest('.up-panel'))
    const blocked = () => !inDialog && document.body.classList.contains('modal-open')
    const mutations = new MutationObserver(() => {
      if (blocked() && !media.paused) media.pause()
    })
    mutations.observe(document.body, { attributes: true, attributeFilter: ['class'] })
    // Reduced motion (or no observer support): no autoplay, but a clip the visitor started is still paused behind a dialog.
    if (calm || typeof IntersectionObserver !== 'function') return () => mutations.disconnect()
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (manual.current) return
        // The clip's play button goes away when it starts, so it waits while somebody is on it.
        if (entry.isIntersecting && !blocked() && !node.contains(document.activeElement)) {
          media.muted = true
          media
            .play()
            .then(() => setStarted(true))
            .catch(() => {})
        } else if (!media.paused) {
          media.pause()
        }
      },
      { threshold: 0.6 },
    )
    watcher.observe(node)
    return () => {
      watcher.disconnect()
      mutations.disconnect()
    }
  }, [])

  const play = () => {
    manual.current = true
    const media = video.current
    media.muted = false
    setMuted(false)
    setStarted(true)
    media.play().catch(() => setStarted(false))
    requestAnimationFrame(() => media.focus({ preventScroll: true }))
  }
  const unmute = () => {
    manual.current = true
    video.current.muted = false
    setMuted(false)
    video.current.focus({ preventScroll: true })
  }

  return (
    <figure className={`service-video ${started ? 'is-playing' : ''}`} ref={frame}>
      <div className="service-video-frame">
        <video ref={video} controls={started} playsInline muted preload="none" width="1920" height="1080" aria-label={title} onPlay={() => setStarted(true)} onVolumeChange={(e) => setMuted(e.currentTarget.muted)} onEnded={onEnded}>
          <source src={versioned(src)} type="video/mp4" />
        </video>
        {/* A poster attribute downloads with the page even when the video does not; a lazy image waits until the section is near. */}
        {started ? null : <img className="video-poster" src={versioned(poster)} alt={title ? `Preview of ${title}` : 'Video preview'} width="1280" height="720" loading="lazy" decoding="async" />}
        {started ? null : (
          <button type="button" className={`video-play ${bakedPoster ? 'is-baked' : ''}`} onClick={play} aria-label={`Play the video with sound: ${title}`}>
            <span>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <div className="service-video-bar">
        <figcaption>{caption}</figcaption>
        {started && muted ? (
          <button type="button" className="video-sound" onClick={unmute}>
            Tap for sound
          </button>
        ) : null}
      </div>
      <VideoTranscript video={src} />
    </figure>
  )
}
