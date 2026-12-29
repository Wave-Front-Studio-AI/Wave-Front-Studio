import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import { pagePictures } from '../data/pagePictures.js'
import PageOpen from '../components/PageOpen.jsx'
import { CtaBand, EnquiryForm, FaqAccordion, SectionHeading, Testimonials } from '../components/shared.jsx'
import { Actions, Links, ServicePlans, TierTable, tierPrice, tierValue } from './ServicePage.jsx'
import { siteOrigin } from '../data/site.js'
import { breadcrumbs, offersFor, pageGraph, serviceNode, webPage } from '../data/seo.js'
import { DETAILS, SERVICES } from '../data/generated/packages.js'
import { sizeOf } from '../data/imageSizes.js'
import SampleCalculator from '../components/SampleCalculator.jsx'

// The AI chatbot page ships no photography, so its entry panel lists what the
// first plan includes, straight from the package data.
function FirstPlan({ pack, rows }) {
  const [tier] = pack.tiers
  const included = rows
    .map((label) => DETAILS[pack.id].find((entry) => entry[0] === label))
    .filter((row) => row && row[1] !== '—')
  return (
    <div className="sp-record">
      <h2 className="sp-record-head">What the {tier.n} plan includes</h2>
      <dl>
        {included.map((row) => (
          <div key={row[0]}><dt>{row[0]}</dt><dd>{tierValue(row[1])}</dd></div>
        ))}
        <div><dt>Price</dt><dd>{tierPrice(tier)}</dd></div>
      </dl>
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
    <ul className={`sp-points cols-${columns}`}>
      {items.map((item) => (
        <li key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.copy}</p>
        </li>
      ))}
    </ul>
  )
}

// Questions a buyer opens one at a time. The answers are in the page either way.
function Disclosures({ items }) {
  return (
    <div className="sp-disclose">
      {items.map((item, index) => (
        <details key={item.title} open={index === 0}>
          <summary><h3>{item.title}</h3></summary>
          <p>{item.copy}</p>
        </details>
      ))}
    </div>
  )
}

function Head({ title, copy }) {
  return (
    <div className="sp-head">
      <h2 className="wf-title is-wide">{title}</h2>
      {copy ? <p className="wf-lede">{copy}</p> : null}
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

// The customer's photo with the product laid over it. The whole picture is the
// slider: drag it, or use the arrow keys.
function CompareSlider({ showcase }) {
  const [revealed, setRevealed] = useState(55)
  const { before, after } = showcase
  return (
    <figure className="compare" style={{ '--reveal': `${revealed}%` }}>
      <div className="compare-stage">
        <img src={before.image} alt={before.caption} loading="eager" {...sizeOf(before.image)} />
        <img className="compare-after" src={after.image} alt={after.caption} loading="eager" fetchPriority="high" {...sizeOf(after.image)} />
        <span className="compare-divider" aria-hidden="true" />
        <input
          type="range"
          min="0"
          max="100"
          value={revealed}
          onChange={(event) => setRevealed(Number(event.target.value))}
          aria-label="Show more or less of the product on the photo"
        />
      </div>
      <figcaption>
        <span><strong>{after.label}</strong> on the left</span>
        <span><strong>{before.label}</strong> on the right</span>
      </figcaption>
      <p className="wf-note">{showcase.copy}</p>
    </figure>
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

  let entryVisual = <FirstPlan pack={pack} rows={work.priceRows} />
  if (work.showcase) entryVisual = <CompareSlider showcase={work.showcase} />
  if (work.demo) entryVisual = <SampleCalculator {...work.demo} />

  const [launch] = pack.tiers
  const price = launch.s && launch.m
    ? `A first version starts at $${launch.s.toLocaleString('en-US')} setup, then $${launch.m} a month.`
    : `A first version starts at $${launch.s.toLocaleString('en-US')}.`

  return (
    <Layout className="sp-page custom-work-page" seo={{ title: work.metaTitle, description: work.metaDescription, canonical, schema }}>
      <PageOpen {...pagePictures[work.slug]} trail={trail} title={work.name}>
        <p className="wf-answer">{work.intro} {price}</p>
        <Actions form="service-form" />
      </PageOpen>

      <section className="wf-band is-white" id="try" aria-label={work.demo || work.showcase ? 'Try it' : 'Plans'}>
        <div className="page-frame">{entryVisual}</div>
      </section>

      {work.steps ? (
        <section className="wf-band is-white">
          <div className="page-frame">
            <SectionHeading title={work.steps.title} copy={work.steps.copy} />
            <ProcessTimeline items={work.steps.items} />
          </div>
        </section>
      ) : null}

      {/* One dark band a page: the guide where there is one, else this. */}
      <section className={`wf-band ${work.guide ? 'is-mist' : 'is-ink'}`}>
        <div className="page-frame">
          <Head title={work.features.title} copy={work.features.copy} />
          <PointList items={work.features.items} columns={3} />
        </div>
      </section>

      {work.guide ? (
        <section className="wf-band is-ink">
          <div className="page-frame sp-two">
            <Head title={work.guide.title} copy={work.guide.copy} />
            <Disclosures items={work.guide.items} />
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
        <section className="wf-band is-paper">
          <div className="page-frame">
            <Head title={work.integrations.title} copy={work.integrations.copy} />
            <ul className="wf-rows sp-rows">
              {work.integrations.items.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.copy}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {work.audience ? (
        <section className="wf-band is-white">
          <div className="page-frame">
            <Head title={work.audience.title} copy={work.audience.copy} />
            <PointList items={work.audience.items} columns={4} />
          </div>
        </section>
      ) : null}

      {work.faqs ? (
        <FaqAccordion
          items={work.faqs}
          heading={{ title: `Questions about ${work.faqAbout}`, copy: 'Worth settling before you decide what to do next.' }}
        />
      ) : null}

      <section className="wf-band is-white" id="service-form">
        <div className="page-frame sp-two">
          <div className="sp-head">
            <h2 className="wf-title">Rather just ask?</h2>
            <p className="wf-lede">A few lines about your business and the problem is enough.</p>
          </div>
          <EnquiryForm
            heading="Tell us what you need"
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
