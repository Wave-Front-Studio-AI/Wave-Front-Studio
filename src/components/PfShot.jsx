import { sizeOf } from '../data/imageSizes.js'

// A real screen with its 760px copy, for the case study and portfolio pages.
export default function PfShot({ name, alt, caption, sizes = '(max-width: 860px) 100vw, 720px', eager = false, className = '' }) {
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
      />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}
