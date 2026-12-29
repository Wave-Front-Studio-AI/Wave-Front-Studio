import { useState } from 'react'
import { conceptHomepages } from '../data/conceptHomepages.js'

// Four sample homepages as a list of large names. On a wide screen the picture
// beside the list belongs to the name under the pointer or the keyboard; on a
// phone every picture sits over its own name. Safe to drop on any page.
export default function ConceptHomepages({
  title = 'Sample homepages for four trades',
  copy = 'We designed these to show how we would lay out a trade homepage. The businesses in them are made up. The pages are real, so click around.',
}) {
  const [on, setOn] = useState(conceptHomepages[0].slug)
  return (
    <section className="wf-band is-paper cx" aria-labelledby="cx-title" data-place="concepts">
      <div className="page-frame">
        <h2 className="wf-title" id="cx-title">
          {title}
        </h2>
        <p className="wf-lede">{copy}</p>
        <ul className="cx-list">
          {conceptHomepages.map((item) => (
            <li key={item.slug} className={item.slug === on ? 'is-on' : undefined}>
              <a href={item.href} data-cta="Open concept homepage" onPointerEnter={() => setOn(item.slug)} onFocus={() => setOn(item.slug)}>
                <span className="cx-name">{item.trade}</span>
                <figure>
                  <img
                    src={item.image}
                    srcSet={`${item.small} 760w, ${item.image} 1440w`}
                    sizes="(max-width: 860px) 100vw, 60vw"
                    width="1440"
                    height="900"
                    loading="lazy"
                    decoding="async"
                    alt={item.alt}
                  />
                  <figcaption>{item.note}</figcaption>
                </figure>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
