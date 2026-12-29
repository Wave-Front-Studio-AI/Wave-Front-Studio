import ConceptHomepages from '../components/ConceptHomepages.jsx'
import { Fragment, useEffect, useRef } from 'react'
import Layout from '../components/Layout.jsx'
import { pagePictures } from '../data/pagePictures.js'
import PageOpen from '../components/PageOpen.jsx'
import { ourApps } from '../data/ourSites.js'
import { CtaBand, EnquiryForm, FaqAccordion, Testimonials, choosePlan } from '../components/shared.jsx'
import { ActionLink } from '../components/ui.jsx'
import VideoTranscript from '../components/VideoTranscript.jsx'
import { DETAILS, SERVICES } from '../data/generated/packages.js'
import { siteOrigin } from '../data/site.js'
import { breadcrumbs, offersFor, pageGraph, serviceNode, videoObject, webPage } from '../data/seo.js'
import { sizeOf, srcSetOf } from '../data/imageSizes.js'

// The studio's own promo videos. With autoPlay off, only the poster loads until
// someone presses play, which keeps a page light on a phone.
export function ServiceHeroMedia({ hero, autoPlay = true }) {
  const videoRef = useRef(null)

  // Playback waits for the page to finish loading, so the video download never
  // competes with the text and images. Data-saver and very slow connections
  // keep the poster; the controls still let the visitor play it.
  useEffect(() => {
    if (!autoPlay || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const connection = navigator.connection
    if (connection?.saveData || /2g/.test(connection?.effectiveType || '')) return undefined
    const play = () => videoRef.current?.play().catch(() => {})
    if (document.readyState === 'complete') {
      play()
      return undefined
    }
    window.addEventListener('load', play, { once: true })
    return () => window.removeEventListener('load', play)
  }, [hero.video, autoPlay])

  return (
    <video
      ref={videoRef}
      className="service-hero-video"
      controls
      loop
      muted
      playsInline
      preload={autoPlay ? 'metadata' : 'none'}
      poster={hero.poster}
      aria-label={hero.alt}
    >
      <source src={hero.video} type="video/mp4" />
      {hero.captions ? <track kind="captions" src={hero.captions} srcLang="en" label="English" /> : null}
    </video>
  )
}

// Plan cards for pages that publish named plans without prices (custom works).
export function ServicePlans({ plans }) {
  return (
    <section className="wf-band is-mist" id="plans">
      <div className="page-frame">
        <h2 className="wf-title is-wide">{plans.title}</h2>
        <p className="wf-lede">{plans.copy}</p>
        <div className="sp-plans">
          {plans.items.map((plan) => (
            <article className="sp-plan" key={plan.name}>
              <h3>{plan.name}{plan.popular ? <span className="sp-plan-note">Most chosen</span> : null}</h3>
              <p>{plan.copy}</p>
              <ul>
                {plan.included.map((item) => (
                  <li key={item}>{item}</li>
                ))}
                {plan.excluded.map((item) => (
                  <li key={item} className="is-no">Not included: {item}</li>
                ))}
              </ul>
              <a className="sp-link" href="#service-form" onClick={() => choosePlan(plan.name)}>Ask about {plan.name} pricing</a>
            </article>
          ))}
        </div>
        {plans.footnote ? <p className="wf-note">{plans.footnote}</p> : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Pieces shared by the service, custom-work and place pages           */
/* ------------------------------------------------------------------ */

export const usd = (n) => `$${n.toLocaleString('en-US')}`

// On a page with its own form (`form` is the form's id), the second action goes there.
export function Actions({ form }) {
  return (
    <div className="wf-actions">
      <ActionLink href="/growth-audit/" cta="Run my Growth Audit">Run my Growth Audit</ActionLink>
      {form ? (
        <a className="text-link" href={`#${form}`} data-cta="Get a quote">Get a quote</a>
      ) : (
        <a className="text-link" href="/free-website-audit/" data-cta="Get a free teardown">Get a free teardown</a>
      )}
    </div>
  )
}

// `crop` is how much of a 1440 by 900 screen to show, so it ends at a clean edge.
export function Shot({ image, large, alt, caption, eager = false, crop }) {
  const size = sizeOf(image)
  return (
    // An upright picture is a phone screen, so it is held to a phone's width.
    <figure className={`wf-shot${size.height > size.width ? ' sp-upright' : ''}`}>
      <img {...(large ? { srcSet: `${image} 1080w, ${large} 2160w`, sizes: '(max-width: 960px) 100vw, 58vw' } : srcSetOf(image))} src={image} alt={alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" {...size} style={crop ? { aspectRatio: `1440 / ${crop}`, objectFit: 'cover', objectPosition: 'top' } : undefined} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  )
}

export function Links({ links }) {
  if (!links?.length) return null
  return (
    <ul className="sp-links">
      {links.map(([label, href]) => (
        <li key={href}>
          <a className="sp-link" href={href} {...(href.startsWith('http') ? { rel: 'noopener' } : {})}>{label}</a>
        </li>
      ))}
    </ul>
  )
}

// Website, marketing, answering system. An illustration in words, so it reads
// the same with no styles at all.
export function Engine() {
  const parts = [
    ['Website', 'Shows the work and asks for the next step'],
    ['Marketing', 'Search, ads, social and email bring people'],
    ['Answering', 'Records each lead and alerts your team'],
  ]
  return (
    <ol className="sp-engine" aria-label="The three connected parts of the growth engine">
      {parts.map(([name, text]) => (
        <li key={name}>
          <strong>{name}</strong>
          <span>{text}</span>
        </li>
      ))}
    </ol>
  )
}

function Record() {
  const rows = [['Job', 'Driveway resurfacing'], ['Town', 'Bradenton'], ['When', 'Next month'], ['Came from', 'Website form'], ['Sent to', 'Estimator, by text']]
  return (
    <figure className="sp-record">
      <p className="sp-record-head">New inquiry</p>
      <dl>
        {rows.map(([term, value]) => (
          <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <figcaption>An illustrated example, not a real customer.</figcaption>
    </figure>
  )
}

export const tierValue = (value) => (value === '—' ? 'Not included' : value === '✓' ? 'Included' : String(value).replace(/–/g, ' to '))
export const tierPrice = ({ s, m }) => (s && m ? `${usd(s)} setup, then ${usd(m)} a month` : m ? `${usd(m)} a month` : usd(s))

// What each tier includes, read from the package data. Wide screens get a real
// table. Under 600px each tier is its own block, so no column is ever cut off.
// Only one of the two is displayed, so a screen reader hears it once.
export function TierTable({ id, rows, caption }) {
  const service = SERVICES.find((item) => item.id === id)
  const lines = rows
    .map((label) => DETAILS[id].find((entry) => entry[0] === label))
    .filter(Boolean)
    .map(([label, ...cells]) => [label.replace('/ mo', 'a month').replace('Est. delivery', 'Usual build time'), cells.map(tierValue)])
  return (
    <>
      <div className="sp-scroll sp-wide" tabIndex={0} role="region" aria-label={caption}>
        <table className="sp-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">What is included</span></th>
              {service.tiers.map((tier) => (
                <th scope="col" key={tier.n}>
                  {tier.n}
                  <span>{tierPrice(tier)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map(([label, cells]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((cell, index) => (
                  <td key={index}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="sp-tiers">
        {service.tiers.map((tier, index) => (
          <div className="sp-tier" key={tier.n}>
            <h3>{tier.n} <span>{tierPrice(tier)}</span></h3>
            <dl>
              {lines.map(([label, cells]) => (
                <div key={label}><dt>{label}</dt><dd>{cells[index]}</dd></div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Bands                                                               */
/* ------------------------------------------------------------------ */

function Rows({ items }) {
  return (
    <ul className="wf-rows sp-rows">
      {items.map(([title, copy, link]) => (
        <li key={title}>
          <h3>{title}</h3>
          <div>
            <p>{copy}</p>
            {link ? <a className="sp-link" href={link[1]}>{link[0]}</a> : null}
          </div>
        </li>
      ))}
    </ul>
  )
}

function Head({ band }) {
  return (
    <div className="sp-head">
      <h2 className="wf-title is-wide">{band.title}</h2>
      {band.lede ? <p className="wf-lede">{band.lede}</p> : null}
    </div>
  )
}

function Band({ band, service, tone }) {
  if (band.type === 'video') {
    return (
      <section className={`wf-band ${tone}`}>
        <div className="page-frame sp-two">
          <Head band={band} />
          <div>
            <ServiceHeroMedia hero={service.hero} autoPlay={false} />
            <VideoTranscript video={service.hero.video} />
          </div>
        </div>
      </section>
    )
  }
  if (band.type === 'limits' || band.type === 'engine') {
    return (
      <section className={`wf-band ${tone}`}>
        <div className="page-frame">
          <Head band={band} />
          {band.type === 'engine' ? <Engine /> : <Rows items={band.items} />}
          <Links links={band.links} />
        </div>
      </section>
    )
  }
  // The path of one lead, a stop per column.
  if (band.type === 'steps' && band.dots) {
    return (
      <section className={`wf-band ${tone}`}>
        <div className="page-frame">
          <Head band={band} />
          <ol className="sp-path">
            {band.items.map(([title, copy]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    )
  }
  // A list about phones sits beside a real phone screen.
  if (band.type === 'rows' && service.slug === 'web-development') {
    return (
      <section className={`wf-band ${tone}`}>
        <div className="page-frame sp-phone">
          <div>
            <Head band={band} />
            <ul className="sp-checks">
              {band.items.map(([title, copy]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </li>
              ))}
            </ul>
            <Links links={band.links} />
          </div>
          <Shot
            image="/images/work/rr-form-m.webp"
            alt="The installer request form on resinrock.com as it appears on a phone"
            caption="A phone screen from resinrock.com, which we built for a related company."
          />
        </div>
      </section>
    )
  }
  // One plain sentence said large, where a list would only repeat itself.
  if (band.type === 'statement') {
    return (
      <section className={`wf-band ${tone}`}>
        <div className="page-frame wf-split">
          <h2 className="wf-title">{band.title}</h2>
          <div>
            <p className="wf-lede">{band.lede}</p>
            <Links links={band.links} />
          </div>
        </div>
      </section>
    )
  }
  if (band.type === 'compare') {
    return (
      <section className={`wf-band is-tight ${tone}`}>
        <div className="page-frame wf-split">
          <h2 className="wf-title">{band.title}</h2>
          <div>
            <p className="wf-lede">{band.lede}</p>
            {band.more ? <p className="wf-body sp-more">{band.more}</p> : null}
            <Links links={band.links} />
          </div>
        </div>
      </section>
    )
  }
  if (band.type === 'split') {
    return (
      <section className={`wf-band ${tone}`}>
        <div className="page-frame sp-two">
          <div>
            <Head band={band} />
            <Links links={band.links} />
          </div>
          <Rows items={band.items} />
        </div>
      </section>
    )
  }
  return (
    <section className={`wf-band ${tone}`}>
      <div className="page-frame">
        <Head band={band} />
        {band.type === 'tiers' ? (
          <>
            <TierTable id={band.service} rows={band.rows} caption={band.title} />
            <Links links={[band.link]} />
          </>
        ) : null}
        {band.type === 'steps' ? (
          <ol className="sp-steps">
            {band.items.map(([title, copy]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        ) : null}
        {band.type === 'rows' ? (
          <>
            <Rows items={band.items} />
            <Links links={band.links} />
          </>
        ) : null}
      </div>
    </section>
  )
}

// The two apps the studio built, on their own home pages.
function AppProof() {
  return (
    <section className="wf-band is-white" aria-labelledby="sp-apps">
      <div className="page-frame">
        <div className="sp-head">
          <h2 className="wf-title is-wide" id="sp-apps">Two apps we built</h2>
          <p className="wf-lede">Both are live. Open them and look around.</p>
        </div>
        <ul className="pf-wall is-pair">
          {ourApps.map((app) => (
            <li key={app.name}>
              <figure>
                <img src={app.image} srcSet={`${app.small} 720w, ${app.image} 1080w, ${app.large} 2160w`} sizes="(max-width: 860px) calc(100vw - 36px), 46vw" width="1080" height="675" alt={app.alt} loading="lazy" decoding="async" />
                <figcaption>
                  <a href={app.href} data-cta={`Open ${app.name}`} rel="noopener">{app.name}</a>
                  <span>{app.about}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function ServicePage({ service }) {
  const canonical = `/${service.slug}/`
  const url = `${siteOrigin}${canonical}`
  const trail = [['Home', '/'], ['Services', '/services/'], [service.nav, canonical]]
  const packageId = service.bands.find((band) => band.type === 'tiers')?.service
  const schema = pageGraph(
    webPage({ path: canonical, name: service.h1, description: service.metaDescription }),
    serviceNode({
      path: canonical,
      name: service.name,
      description: service.metaDescription,
      offers: packageId ? offersFor(SERVICES.find((item) => item.id === packageId).tiers) : undefined,
    }),
    breadcrumbs(trail),
    service.hero.video ? videoObject(service.hero, canonical, service.hero.alt) : null,
    service.faqs && service.faqSchema
      ? {
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          url,
          mainEntity: service.faqs.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
        }
      : null,
  )

  const visual = service.visual?.type === 'shot'
    ? <Shot {...service.visual} />
    : service.visual?.type === 'record'
      ? <Record />
      : service.visual?.type === 'video'
          ? <div><ServiceHeroMedia hero={service.hero} autoPlay={false} /><VideoTranscript video={service.hero.video} /></div>
          : null

  const facts = (
    <dl className="sp-facts">
      {service.facts.map(([term, value]) => (
        <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  )

  // One dark band a page, at most: the first that asks for it.
  const darkBand = service.bands.find((band) => ['limits', 'statement', 'engine'].includes(band.type) || band.dots)

  return (
    <Layout className={`sp-page sp-service-${service.slug}`} seo={{ title: service.metaTitle, description: service.metaDescription, canonical, schema }}>
      <PageOpen {...pagePictures[service.slug]} trail={trail} title={service.h1}>
        <p className="wf-answer">{service.answer}</p>
        <Actions form="service-form" />
      </PageOpen>

      <section className="wf-band is-white">
        <div className={`page-frame ${visual ? 'sp-first' : ''}`}>
          {facts}
          {visual}
        </div>
      </section>

      {service.bands.map((band, index) => (
        <Fragment key={band.title}>
          <Band band={band} service={service} tone={band === darkBand ? 'is-ink' : 'is-paper'} />
          {index === Math.floor((service.bands.length - 1) / 2) ? (
            <div className="wf-band is-paper sp-next" data-place="mid-page">
              <div className="page-frame"><Actions form="service-form" /></div>
            </div>
          ) : null}
        </Fragment>
      ))}

      {service.slug === 'web-development' ? <ConceptHomepages /> : null}
      {service.slug === 'mobile-app-development' ? <AppProof /> : null}

      <Testimonials />

      <section className="wf-band is-mist" id="service-form">
        <div className="page-frame sp-two">
          <div className="sp-head">
            <h2 className="wf-title">Rather just ask?</h2>
            <p className="wf-lede">Send a note and a person replies. {service.form.copy}</p>
          </div>
          <EnquiryForm
            heading={service.form.heading}
            subjectDefault={service.name}
            source={service.slug}
            websiteField
          />
        </div>
      </section>

      {service.faqs ? (
        <FaqAccordion items={service.faqs} heading={{ title: `Questions about ${service.name.toLowerCase().replace('search engine optimization', 'SEO')}` }} />
      ) : null}

      <section className="wf-band is-tight is-white">
        <div className="page-frame sp-two">
          <h2 className="wf-subtitle">Keep reading</h2>
          <Links links={service.related} />
        </div>
      </section>

      <CtaBand title={service.cta.title} copy={service.cta.copy} label="Run my Growth Audit" href="/growth-audit/" secondary={['Get a free teardown', '/free-website-audit/']} />
    </Layout>
  )
}
