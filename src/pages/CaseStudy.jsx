import { useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout.jsx'
import PfShot from '../components/PfShot.jsx'
import RoutingStory from '../components/RoutingStory.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { Breadcrumbs, CtaBand } from '../components/shared.jsx'
import { ActionLink } from '../components/ui.jsx'
import { caseStudy } from '../data/caseStudy.js'
import { sizeOf } from '../data/imageSizes.js'

// Tabs once the script has run. Before that (and in the prerendered HTML) every
// step is on the page, one under the other.
function Journey({ steps }) {
  const [active, setActive] = useState(0)
  const [ready, setReady] = useState(false)
  const tabs = useRef([])
  useEffect(() => setReady(true), [])

  const onKeyDown = (event) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    const next = move ? (active + move + steps.length) % steps.length : { Home: 0, End: steps.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    setActive(next)
    tabs.current[next].focus()
  }

  return (
    <div className={`pf-journey ${ready ? 'is-ready' : ''}`}>
      {ready ? (
        <div className="pf-tabs" role="tablist" aria-label="Steps on the real screens" aria-orientation="vertical" onKeyDown={onKeyDown}>
          {steps.map((step, index) => (
            <button
              key={step.key}
              ref={(node) => {
                tabs.current[index] = node
              }}
              type="button"
              role="tab"
              id={`pf-tab-${step.key}`}
              aria-controls={`pf-panel-${step.key}`}
              aria-selected={index === active}
              tabIndex={index === active ? 0 : -1}
              onClick={() => setActive(index)}
            >
              <span aria-hidden="true">{index + 1}</span>
              {step.tab}
            </button>
          ))}
        </div>
      ) : null}
      <div className="pf-panels">
        {steps.map((step, index) => (
          <div
            key={step.key}
            className="pf-panel"
            id={`pf-panel-${step.key}`}
            role={ready ? 'tabpanel' : undefined}
            aria-labelledby={ready ? `pf-tab-${step.key}` : undefined}
            hidden={ready && index !== active}
          >
            <div className="pf-panel-text">
              <h3 className="wf-subtitle">{step.title}</h3>
              <p className="wf-body">{step.body}</p>
              <ul className="wf-rows pf-facts">
                {step.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
            {step.phone ? (
              <>
                <PfShot name={step.shot} alt={step.alt} caption={step.source} className="pf-wide-only" sizes="(max-width: 1100px) 100vw, 880px" />
                <figure className="wf-shot pf-phone-only">
                  <img src={`/images/work/${step.phone}.webp`} alt={step.alt} loading="lazy" {...sizeOf(`/images/work/${step.phone}.webp`)} />
                  <figcaption>{step.source}</figcaption>
                </figure>
              </>
            ) : (
              <PfShot name={step.shot} alt={step.alt} caption={step.source} sizes="(max-width: 1100px) 100vw, 880px" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function CaseStudy() {
  const trail = [['Home', '/'], ['Portfolio', '/portfolio/'], ['Resin Rock', caseStudy.path]]
  const figures = caseStudy.figures.filter((item) => item.approvedBy)
  const quotes = caseStudy.quotes.filter((item) => item.approvedBy)

  return (
    <Layout className="pf-case" seo={{ title: caseStudy.metaTitle, description: caseStudy.metaDescription, canonical: caseStudy.path }}>
      <section className="wf-band is-ink pf-hero">
        <div className="page-frame">
          <Breadcrumbs trail={trail} />
          <h1 className="wf-display">
            Many websites.
            <br />
            One lead system<span className="wf-dot pf-dot" aria-hidden="true" />
          </h1>
          <div className="wf-split pf-hero-split">
            <p className="wf-lede">
              Resin Rock is our sister company. It makes resin bound surfacing and trains the people who install it. We built its websites and the system that
              sends each homeowner to an installer near them.
            </p>
            <div className="wf-actions">
              <ActionLink href="/growth-audit/" tone="signal" large cta="Run my Growth Audit">
                Run my Growth Audit
              </ActionLink>
              <a className="text-link on-dark" href="/free-website-audit/" data-cta="Get a free teardown">
                Get a free teardown <ArrowIcon />
              </a>
            </div>
          </div>
          <PfShot
            name="rr-find"
            eager
            className="pf-hero-shot"
            alt="The find an installer page on resinrock.com, with a driveway photo and the request form"
            sizes="(max-width: 1280px) 100vw, 1240px"
          />
        </div>
      </section>

      <RoutingStory />

      <section className="wf-band is-white" aria-labelledby="pf-journey-title">
        <div className="page-frame">
          <div className="pf-head">
            <h2 className="wf-title" id="pf-journey-title">
              The same trip, on the real screens
            </h2>
            <p className="wf-body">Every screen below is from a live public site. Pick a step.</p>
          </div>
          <Journey steps={caseStudy.steps} />
        </div>
      </section>

      <section className="wf-band is-mist" aria-labelledby="pf-sites-title">
        <div className="page-frame">
          <div className="pf-head">
            <h2 className="wf-title" id="pf-sites-title">
              More than 12 connected websites feed it
            </h2>
            <p className="wf-body">
              Product pages, material calculators for trade accounts, a separate site for the rubber division and landing pages for campaigns. Each one is built
              to load fast and to be found on Google.
            </p>
          </div>
          <div className="pf-sites">
            <PfShot
              name="rr-bound"
              alt="The resin bound product page on resinrock.com, with buttons to shop kits or find an installer"
              sizes="(max-width: 860px) 100vw, 720px"
              caption={
                <>
                  <a href="https://resinrock.com/" target="_blank" rel="noreferrer noopener">
                    resinrock.com
                  </a>
                  : the main site, with the product pages, shop and installer request.
                </>
              }
            />
            <PfShot
              name="sa-ar"
              alt="The Arabic version of the Resin Rock Saudi homepage, laid out right to left"
              sizes="(max-width: 860px) 100vw, 480px"
              caption={
                <>
                  <a href="https://resinrocksaudi.com/" target="_blank" rel="noreferrer noopener">
                    resinrocksaudi.com
                  </a>
                  : for a Resin Rock distributor. Every page has an Arabic version that reads right to left.
                </>
              }
            />
          </div>
        </div>
      </section>

      <section className="wf-band is-white" aria-labelledby="pf-search-title">
        <div className="page-frame wf-split is-top">
          <figure className="wf-shot">
            <img
              src="/images/work/resinrock-search-results.webp"
              alt="Brave Search results for resin bound products, with resinrock.com listed between an Amazon listing and AeroMarine"
              loading="lazy"
              {...sizeOf('/images/work/resinrock-search-results.webp')}
            />
            <figcaption>Brave Search, September 2026.</figcaption>
          </figure>
          <div>
            <h2 className="wf-title" id="pf-search-title">
              Then people have to find it
            </h2>
            <p className="wf-body">
              We did the technical fixes, keyword research, page changes and a restructure of the content. This screenshot shows resinrock.com listed for resin
              bound products, alongside Amazon.
            </p>
          </div>
        </div>
      </section>

      {figures.length ? (
        <section className="wf-band is-tight is-paper" aria-label="Figures">
          <dl className="page-frame pf-figures">
            {figures.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
                <dd className="wf-note">
                  {item.source}, {item.dates}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {quotes.length ? (
        <section className="wf-band is-tight is-paper" aria-label="What people said">
          <div className="page-frame">
            {quotes.map((item) => (
              <figure key={item.name}>
                <blockquote className="wf-subtitle">{item.text}</blockquote>
                <figcaption className="wf-note">
                  {item.name}, {item.role}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <CtaBand title="Where do your own inquiries get stuck?" />
    </Layout>
  )
}
