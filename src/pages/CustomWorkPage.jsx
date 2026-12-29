import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { Breadcrumbs, CtaBand, EnquiryForm, FaqAccordion, SectionHeading, Testimonials } from '../components/shared.jsx'
import { Actions, Links, ServicePlans, TierTable } from './ServicePage.jsx'
import { siteOrigin } from '../data/site.js'
import { breadcrumbs, offersFor, pageGraph, serviceNode, webPage } from '../data/seo.js'
import { SERVICES } from '../data/generated/packages.js'
import { sizeOf } from '../data/imageSizes.js'

// The AI chatbot page ships no photography, so its entry visual lets a visitor
// step through the assistant's own capability list instead of a stock image.
// It changes only when clicked: nothing here is actually running.
function CapabilityPanel({ items }) {
  const [active, setActive] = useState(0)
  const steps = items.slice(0, 4)

  return (
    <div className="live-panel">
      <div className="live-panel-bar">
        <img src="/wave-logo.webp" alt="Wavefront Studio" {...sizeOf('/wave-logo.webp')} />
        <span>What the assistant handles</span>
      </div>
      <div className="live-panel-body">
        {steps.map((step, index) => (
          <button
            type="button"
            key={step.title}
            className={index === active ? 'is-active' : ''}
            onClick={() => setActive(index)}
            aria-pressed={index === active}
          >
            <strong>{step.title}</strong>
          </button>
        ))}
      </div>
      <div className="live-panel-result" aria-live="polite">
        <p>{steps[active].copy}</p>
      </div>
    </div>
  )
}

function ProcessTimeline({ items }) {
  return (
    <ol className="process-timeline">
      {items.map((step, index) => (
        <li key={step.title}>
          <span className="process-number">{index + 1}</span>
          <h3>{step.title}</h3>
          <p>{step.copy}</p>
        </li>
      ))}
    </ol>
  )
}

// Titled points separated by rules, not boxed cards with an icon tile each.
function PointList({ items, columns = 3 }) {
  return (
    <div className={`point-list cols-${columns}`}>
      {items.map((item) => (
        <div key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.copy}</p>
        </div>
      ))}
    </div>
  )
}

function ComparisonTable({ comparison }) {
  return (
    <section className="comparison-chapter chapter">
      <div className="page-frame">
        <SectionHeading title={comparison.title} copy={comparison.copy} />
        <p className="comparison-hint">{comparison.swipeHint}</p>
        {/* Focusable so the table can be scrolled sideways from the keyboard;
            it holds no links or buttons of its own to tab to. */}
        <div className="comparison-scroll" tabIndex={0} role="region" aria-label={comparison.title}>
          <table className="comparison-table">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {comparison.columns.map((column) => (
                  <th scope="col" key={column}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            {comparison.groups.map((group) => (
              <tbody key={group.name}>
                <tr className="comparison-group">
                  <th scope="rowgroup" colSpan={comparison.columns.length + 1}>
                    {group.name}
                  </th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={`${group.name}-${row[0]}`}>
                    <th scope="row">{row[0]}</th>
                    {row.slice(1).map((cell, index) => {
                      const yes = cell === '✓'
                      const no = cell === '✗'
                      return (
                        <td key={index} className={yes ? 'is-yes' : no ? 'is-no' : ''}>
                          {/* Read aloud, a tick or a cross is ambiguous, so the meaning is spelled out. */}
                          {yes || no ? (
                            <>
                              <span aria-hidden="true">{cell}</span>
                              <span className="sr-only">{yes ? 'Included' : 'Not included'}</span>
                            </>
                          ) : cell}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </section>
  )
}

function VisualizerShowcase({ showcase }) {
  const [revealed, setRevealed] = useState(60)

  return (
    <section className="showcase-chapter chapter">
      <div className="page-frame">
        <SectionHeading title={showcase.title} copy={showcase.copy} dark />
        <div className="compare-stage">
          <figure>
            <img className="compare-base" src={showcase.before.image} alt={showcase.before.caption} loading="lazy" {...sizeOf(showcase.before.image)} />
            <span className="compare-overlay" style={{ '--reveal': `${revealed}%` }}>
              <img src={showcase.after.image} alt={showcase.after.caption} loading="lazy" {...sizeOf(showcase.after.image)} />
            </span>
            <span className="compare-divider" style={{ left: `${revealed}%` }} aria-hidden="true" />
            <span className="compare-tag is-before">{showcase.before.tag}</span>
            <span className="compare-tag is-after">{showcase.after.tag}</span>
          </figure>
          <label className="compare-control">
            <span className="sr-only">Reveal the product preview</span>
            <input
              type="range"
              min="0"
              max="100"
              value={revealed}
              onChange={(event) => setRevealed(Number(event.target.value))}
              aria-label="Reveal the product preview"
            />
          </label>
          <div className="compare-captions">
            <span>
              <strong>{showcase.before.label}</strong>
              {showcase.before.caption}
            </span>
            <span>
              <strong>{showcase.after.label}</strong>
              {showcase.after.caption}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function CalculatorDemo({ demo }) {
  return (
    <section className="showcase-chapter chapter">
      <div className="page-frame">
        <SectionHeading title={demo.title} copy={demo.copy} dark />
        <div className="calc-demo">
          <div className="calc-demo-panel">
            <header>
              <h3>{demo.panelTitle}</h3>
              <p>{demo.panelCopy}</p>
            </header>
            <div className="calc-fields">
              {demo.inputs.map((field) => (
                <div key={field.label}>
                  <span>{field.label}</span>
                  <b>{field.value}</b>
                </div>
              ))}
            </div>
            <div className="calc-chips">
              <span className="calc-chips-label">Depth</span>
              <div>
                {demo.depths.map((depth) => (
                  <span key={depth} className={depth === demo.depthSelected ? 'is-on' : ''}>
                    {depth}
                  </span>
                ))}
              </div>
            </div>
            <div className="calc-chips">
              <span className="calc-chips-label">Wastage</span>
              <div>
                {demo.wastages.map((item) => (
                  <span key={item} className={item === demo.wastageSelected ? 'is-on' : ''}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <span className="calc-action">{demo.calcLabel}</span>
          </div>

          <div className="calc-demo-result">
            <h3>{demo.breakdownTitle}</h3>
            <dl>
              {demo.lines.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="calc-total">
              <span>{demo.totalLabel}</span>
              <strong>{demo.total}</strong>
            </div>
            <div className="calc-actions">
              {demo.actions.map((action) => (
                <span key={action}>{action}</span>
              ))}
            </div>
            <span className="calc-cart">
              {demo.cartLabel} <ArrowIcon />
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function CustomWorkPage({ work }) {
  const canonical = `/${work.slug}/`
  const url = `${siteOrigin}${canonical}`
  // Named by what the service is (work.nav), not the page headline, which is a
  // slogan such as "Let Your Customers See It Before They Buy It".
  const trail = [['Home', '/'], ['Custom Works', '/custom-works/'], [work.nav, canonical]]
  const pack = SERVICES.find((item) => item.id === work.packageId)
  const schema = pageGraph(
    webPage({ path: canonical, name: work.name, description: work.metaDescription }),
    serviceNode({ path: canonical, name: work.nav, description: work.metaDescription, offers: offersFor(pack.tiers) }),
    breadcrumbs(trail),
    work.faqs
      ? {
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          url,
          mainEntity: work.faqs.map(([name, text]) => ({
            '@type': 'Question',
            name,
            acceptedAnswer: { '@type': 'Answer', text },
          })),
        }
      : null,
  )

  const entryVisual = (() => {
    if (work.showcase) {
      return (
        <div className="service-media is-frame">
          <img src={work.showcase.after.image} alt={work.showcase.after.caption} loading="eager" fetchPriority="high" {...sizeOf(work.showcase.after.image)} />
          <span className="service-media-tag">{work.showcase.after.tag}</span>
        </div>
      )
    }
    if (work.demo) {
      return (
        <div className="service-media is-frame">
          <img src={work.demo.image} alt={work.demo.panelTitle} loading="eager" fetchPriority="high" {...sizeOf(work.demo.image)} />
          <span className="service-media-tag">{work.demo.panelTitle}</span>
        </div>
      )
    }
    return <CapabilityPanel items={work.features.items} />
  })()

  const [launch] = pack.tiers
  const price = launch.s && launch.m
    ? `A first version starts at $${launch.s.toLocaleString('en-US')} setup, then $${launch.m} a month.`
    : `A first version starts at $${launch.s.toLocaleString('en-US')}.`

  return (
    <Layout className="sp-page custom-work-page" seo={{ title: work.metaTitle, description: work.metaDescription, canonical, schema }}>
      <section className="wf-band is-tight is-paper sp-hero">
        <div className="page-frame sp-hero-grid">
          <div className="sp-hero-copy">
            <Breadcrumbs trail={trail} />
            <h1 className="sp-h1">{work.name}</h1>
            <p className="wf-answer">{work.intro} {price}</p>
            <Actions />
          </div>
          <div className="sp-hero-side">{entryVisual}</div>
        </div>
      </section>

      {work.steps ? (
        <section className="wf-band is-white">
          <div className="page-frame">
            <SectionHeading title={work.steps.title} copy={work.steps.copy} />
            <ProcessTimeline items={work.steps.items} />
          </div>
        </section>
      ) : null}

      {work.showcase ? <VisualizerShowcase showcase={work.showcase} /> : null}
      {work.demo ? <CalculatorDemo demo={work.demo} /> : null}

      <section className="wf-band is-mist">
        <div className="page-frame">
          <SectionHeading title={work.features.title} copy={work.features.copy} />
          <PointList items={work.features.items} columns={3} />
        </div>
      </section>

      {work.guide ? (
        <section className="wf-band is-white">
          <div className="page-frame">
            <SectionHeading title={work.guide.title} copy={work.guide.copy} />
            <PointList items={work.guide.items} columns={3} />
          </div>
        </section>
      ) : null}

      <section className="wf-band is-paper">
        <div className="page-frame">
          <div className="sp-head">
            <h2 className="wf-title is-wide">What it costs</h2>
            <p className="wf-lede">From our package builder. Your written quote confirms the scope before you commit.</p>
          </div>
          <TierTable id={work.packageId} rows={work.priceRows} caption={`${work.nav} prices`} />
          <Links links={work.related} />
        </div>
      </section>
      {work.plans ? <ServicePlans plans={work.plans} /> : null}
      {work.comparison ? <ComparisonTable comparison={work.comparison} /> : null}

      {work.integrations ? (
        <section className="integrations-chapter chapter">
          <div className="page-frame">
            <SectionHeading title={work.integrations.title} copy={work.integrations.copy} dark />
            <div className="integration-row">
              {work.integrations.items.map((item) => (
                <div key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {work.audience ? (
        <section className="audience-chapter chapter">
          <div className="page-frame">
            <SectionHeading title={work.audience.title} copy={work.audience.copy} />
            <PointList items={work.audience.items} columns={4} />
          </div>
        </section>
      ) : null}

      {work.faqs ? (
        <FaqAccordion
          items={work.faqs}
          heading={{ title: `Questions about ${work.nav.toLowerCase()}`, copy: 'Worth settling before you decide what to do next.' }}
        />
      ) : null}

      <section className="wf-band is-mist" id="service-form">
        <div className="page-frame sp-two">
          <div className="sp-head">
            <h2 className="wf-title">Rather just ask?</h2>
            <p className="wf-lede">A few lines about your business and the problem is enough.</p>
          </div>
          <EnquiryForm
            heading="Tell us what you need"
            copy="We reply within 4 business hours, Monday to Friday, 8am to 5pm Eastern."
            subjectDefault={work.nav}
            source={work.slug}
            websiteField
          />
        </div>
      </section>

      <Testimonials />

      <CtaBand title={work.cta.title} copy={work.cta.copy} label="Run my Growth Audit" href="/growth-audit/" secondary={['Get a free teardown', '/free-website-audit/']} />
    </Layout>
  )
}
