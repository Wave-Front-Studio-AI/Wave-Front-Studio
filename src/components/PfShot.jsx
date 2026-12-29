import { sizeOf } from '../data/imageSizes.js'

// A real screen with its 760px copy, for the case study and portfolio pages.
// `crop` is how much of the 900px height to show, so a picture never ends halfway
// through a form field or a line of text.
export default function PfShot({ name, alt, caption, sizes = '(max-width: 860px) 100vw, 720px', eager = false, className = '', crop }) {
  const src = `/images/work/${name}.webp`
  return (
    <figure className={`wf-shot ${className}`}>
      <img
        src={src}
        srcSet={`/images/work/${name}-760.webp 760w, ${src} 1440w`}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        alt={alt}
        {...sizeOf(src)}
        style={crop ? { aspectRatio: `1440 / ${crop}`, objectFit: 'cover', objectPosition: 'top' } : undefined}
      />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}
