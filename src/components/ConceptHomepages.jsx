import { conceptHomepages } from '../data/conceptHomepages.js'
import { ArrowIcon } from './Icons.jsx'

// Four whole screens, deliberately uneven so they read as four designs and not as
// a product grid. Safe to drop on any page: no page-specific assumptions.
export default function ConceptHomepages({
  title = 'Concept homepages',
  copy = 'We designed these to show how we would lay out a trade homepage. The businesses in them are made up.',
  className = 'is-paper',
}) {
  return (
    <section className={`wf-band pf-concepts ${className}`} aria-labelledby="pf-concepts-title" data-place="concepts">
      <div className="page-frame">
        <div className="pf-head">
          <h2 className="wf-title" id="pf-concepts-title">
            {title}
          </h2>
          <p className="wf-body">{copy}</p>
        </div>
        <ul className="pf-concept-list">
          {conceptHomepages.map((item) => (
            <li key={item.slug}>
              <a href={item.href} data-cta="Open concept homepage">
                <span className="pf-screen">
                  <img
                    src={item.image}
                    srcSet={`${item.small} 760w, ${item.image} 1440w`}
                    sizes="(max-width: 860px) 100vw, 720px"
                    width="1440"
                    height="900"
                    loading="lazy"
                    alt={item.alt}
                  />
                </span>
                <span className="pf-concept-name">
                  {item.title} <ArrowIcon />
                </span>
              </a>
              <p className="wf-note">{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
