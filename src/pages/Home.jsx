import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import ConceptHomepages from '../components/ConceptHomepages.jsx'
import Films from '../components/Films.jsx'
import SiteStrip from '../components/SiteStrip.jsx'
import { Testimonials } from '../components/shared.jsx'
import { ActionLink, BookingPanel, ReplyPromise } from '../components/ui.jsx'
import { engineParts, films, homeTrip } from '../data/home.js'
import { ourSites } from '../data/ourSites.js'
import { promise } from '../data/site.js'
import { byOrganization, homeSeo, pageGraph, webPage } from '../data/seo.js'
import { saveAuditStart } from '../lib/auditStart.js'

// The home page: four full-screen films of the studio's marketing at work, then
// quieter sections. DESIGN.md has the rules. No offers and no prices with a
// deadline live here.

function Prices() {
  return (
    <section className="wf-band fl-prices" aria-labelledby="hm-prices-title" data-place="engine">
      <div className="page-frame">
        <h2 className="wf-title" id="hm-prices-title">
          What it costs
        </h2>
        <ul>
          {engineParts.map((part) => (
            <li key={part.name}>
              <h3>{part.name}</h3>
              <p>{part.price}</p>
              <a className="text-link" href={part.href} data-cta={part.name}>
                {part.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="wf-body">
          Those are our published prices. <a href="/package-builder/">Build your own package</a> and the total changes as you pick.
        </p>
      </div>
    </section>
  )
}

function Work() {
  return (
    <section className="wf-band is-ink fl-work" aria-labelledby="hm-work-title" data-place="work">
      <div className="page-frame fl-head">
        <h2 className="wf-title" id="hm-work-title">
          Sites and apps you can visit today
        </h2>
        <ActionLink href="/portfolio/" tone="outline" cta="See all our work">
          See all our work
        </ActionLink>
      </div>
      <SiteStrip sites={ourSites} />
    </section>
  )
}

// One real lead, on the real screens: the finder on resinrock.com, and the same
// form on a phone.
function LeadTrip() {
  return (
    <section className="wf-band fl-trip" aria-labelledby="hm-trip-title" data-place="resin-rock">
      <div className="page-frame">
        <div className="fl-head">
          <h2 className="wf-title" id="hm-trip-title">
            {homeTrip.title}
          </h2>
          <div>
            <p className="wf-lede">{homeTrip.copy}</p>
            <ActionLink href="/resin-rock-case-study/" cta="Resin Rock case study">
              See how it was built
            </ActionLink>
          </div>
        </div>
        <div className="fl-shots">
          <img
            src="/images/gallery/find-1080.webp"
            srcSet="/images/gallery/find-720.webp 720w, /images/gallery/find-1080.webp 1080w, /images/gallery/find-2160.webp 2160w"
            sizes="(max-width: 620px) 92vw, 70vw"
            width="1080"
            height="675"
            loading="lazy"
            decoding="async"
            alt="The installer finder on resinrock.com, with a headline, a photo of a finished driveway and a short form"
          />
          <img
            src="/images/work/rr-form-m.webp"
            srcSet="/images/work/rr-form-m-400.webp 400w, /images/work/rr-form-m.webp 780w"
            sizes="(max-width: 620px) 52vw, 20vw"
            width="780"
            height="1688"
            loading="lazy"
            decoding="async"
            alt="The same request form on a phone, asking for a name, contact details and an address"
          />
        </div>
        <ol className="fl-steps">
          {homeTrip.steps.map(([title, copy]) => (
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

// The Growth Audit's own first number, asked right here. The answer goes with
// them in this browser tab only (lib/auditStart.js). Without JavaScript the
// button is still a plain link to the audit.
function FirstQuestion() {
  const [value, setValue] = useState('')
  const start = (event) => {
    event.preventDefault()
    if (value !== '') saveAuditStart(value)
    window.location.assign('/growth-audit/')
  }
  return (
    <section className="wf-band is-ink fl-ask" aria-labelledby="hm-ask-title" data-place="first-question">
      <picture>
        <source media="(max-width: 760px)" srcSet="/images/film/leather-m-1080.webp" width="1080" height="1920" />
        <img src="/images/film/leather-1440.webp" srcSet="/images/film/leather-1440.webp 1440w, /images/film/leather-2560.webp 2560w" sizes="100vw" width="2560" height="1440" alt="" loading="lazy" decoding="async" />
      </picture>
      <form className="page-frame" onSubmit={start} action="/growth-audit/">
        <h2 className="wf-title" id="hm-ask-title">
          How many people asked you for work last month?
        </h2>
        <div className="fl-ask-row">
          <label htmlFor="hm-inquiries">Number of people</label>
          <input
            id="hm-inquiries"
            type="number"
            inputMode="numeric"
            min="0"
            max="100000"
            step="1"
            placeholder="40"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-describedby="hm-ask-help"
          />
        </div>
        <button type="submit" className="kinetic-button" data-cta="Start the audit from home">
          <span>See what happens to them</span>
        </button>
        <p className="wf-body" id="hm-ask-help">
          Calls, texts, forms and messages. A guess is fine. Six more short questions and you will see which step loses you the most work and roughly what it costs, before we ask who you are.
        </p>
      </form>
    </section>
  )
}

// Where we are, how long a website takes and what happens after somebody writes.
const towns = [
  ['Sarasota', '/web-design-sarasota-fl/'],
  ['Bradenton', '/web-design-bradenton-fl/'],
  ['Lakewood Ranch', '/web-design-lakewood-ranch-fl/'],
  ['Tampa', '/web-design-tampa-fl/'],
  ['St. Petersburg', '/web-design-st-petersburg-fl/'],
]

function Near() {
  return (
    <section className="wf-band fl-near" aria-labelledby="hm-near-title" data-place="near">
      <div className="page-frame fl-head">
        <h2 className="wf-title" id="hm-near-title">
          Web design in Sarasota, FL
        </h2>
        <div>
          <p className="wf-body">
            Our studio is in Sarasota, and we work with service businesses all over the country. A website usually takes 1 to 8 weeks to build,
            depending on how many pages you need. {promise.reply}
          </p>
          <ul className="fl-towns">
            {towns.map(([name, href]) => (
              <li key={href}>
                <a href={href}>{name}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Close() {
  return (
    <section className="wf-band is-ink fl-close" aria-labelledby="hm-close-title" data-place="close">
      <div className="page-frame">
        <h2 className="wf-title is-wide" id="hm-close-title">
          Thirty minutes on the phone, or a list of fixes in your inbox
        </h2>
        <div className="fl-close-grid">
          <BookingPanel place="home" autoLoad title="Talk it through" copy="Bring your website address and one number: how many people contacted you last month. We will tell you where we would start, and if that is something you can do yourself, we will say so." />
          <div className="fl-teardown">
            <h3>Not ready to talk?</h3>
            <p className="wf-body">
              Send us your website. A person here opens it on a phone, times it, looks you up on Google and checks what happens after somebody presses send. You get the fixes in order, in writing.
            </p>
            <ActionLink href="/free-website-audit/" tone="outline" cta="Get a free teardown">
              Get a free teardown
            </ActionLink>
            <ReplyPromise teardown />
          </div>
        </div>
      </div>
    </section>
  )
}

const schema = pageGraph(webPage({ path: '/', name: homeSeo.title, description: homeSeo.description, about: byOrganization }))

export default function Home() {
  return (
    <Layout className="home-page" seo={{ ...homeSeo, canonical: '/', schema }}>
      <Films items={films} />
      <Prices />
      <Work />
      <Testimonials />
      <LeadTrip />
      <FirstQuestion />
      <ConceptHomepages
        title="How we would lay out yours"
        copy="Four homepages we drew up for four trades. The businesses are made up, the pages are real, and you can click around in them."
      />
      <Near />
      <Close />
    </Layout>
  )
}
