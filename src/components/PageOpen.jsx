import { Breadcrumbs } from './shared.jsx'
import { pictureAlt } from '../data/pagePictures.js'

// The first screen of every page but the home page: one picture edge to edge,
// the page's name, its answer and one button. The picture is a still from the
// films (public/images/film), so it costs one image and never moves.
//
//   picture  the still's name
//   trail    breadcrumbs, when the page has them
//   title    the h1
//   side     a form or a tool that belongs on the first screen
//   note     whose screen the picture shows
//   short    pages people come to read or to use, not to look at
export default function PageOpen({ picture = 'leather', trail, title, side, note, short = false, className = '', children }) {
  const still = (tall, width) => `/images/film/${picture}${tall ? '-m' : ''}-${width}.webp ${width}w`
  const long = typeof title === 'string' && title.length > 44
  return (
    <section className={`po wf-band is-ink ${short ? 'is-short' : ''} ${side ? 'has-side' : ''} ${className}`.replace(/\s+/g, ' ').trim()} data-place="hero">
      <picture>
        <source media="(max-width: 760px), (max-aspect-ratio: 1/1)" srcSet={`${still(true, 720)}, ${still(true, 1080)}`} sizes="100vw" width="1080" height="1920" />
        <img src={`/images/film/${picture}-1440.webp`} srcSet={`${still(false, 1440)}, ${still(false, 2560)}`} sizes="100vw" width="2560" height="1440" alt={pictureAlt[picture] ?? ''} fetchPriority="high" decoding="async" />
      </picture>
      <div className="po-shade" />
      <div className="po-top" data-open />
      <div className="page-frame po-grid">
        <div className="po-words">
          {trail ? <Breadcrumbs trail={trail} /> : null}
          <h1 className={long ? 'is-long' : undefined}>{title}</h1>
          {children}
        </div>
        {side ? <div className="po-side">{side}</div> : null}
      </div>
      {note ? <p className="fm-note">{note}</p> : null}
    </section>
  )
}
