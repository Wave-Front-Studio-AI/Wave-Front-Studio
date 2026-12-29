import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import ConceptHomepages from '../components/ConceptHomepages.jsx'
import SiteStrip from '../components/SiteStrip.jsx'
import { Testimonials } from '../components/shared.jsx'
import { ActionLink, BookingPanel, ReplyPromise } from '../components/ui.jsx'
import { engineParts, homeTrip } from '../data/home.js'
import { ourSites } from '../data/ourSites.js'
import { byOrganization, homeSeo, pageGraph, webPage } from '../data/seo.js'
import { saveAuditStart } from '../lib/auditStart.js'

// The home page, in the "gallery" direction the studio picked on December 29,
// 2026: large plain words, then the real work as big as it fits. DESIGN.md has
// the rules. No offers and no prices with a deadline live here.

function Hero() {
  return (
    <section className="hm-hero wf-band is-paper" data-place="hero">
      <div className="page-frame">
        <h1 className="wf-display">See where your business loses leads. Then fix it.</h1>
        <div className="hm-foot">
          <p className="wf-lede">Websites, marketing and lead follow{'\u2011'}up for local service businesses. Based in Sarasota, Florida.</p>
          <div className="wf-actions">
            <ActionLink href="/growth-audit/" cta="Run my Growth Audit">
              Run my Growth Audit
            </ActionLink>
            <ActionLink href="/free-website-audit/" tone="outline" cta="Get a free teardown">
              Get a free teardown
            </ActionLink>
          </div>
        </div>
      </div>
      <SiteStrip sites={ourSites} />
    </section>
  )
}

// One real lead, on the real screens: the finder on resinrock.com, and the same
// form on a phone.
function LeadTrip() {
  return (
    <section className="hm-trip wf-band is-ink" aria-labelledby="hm-trip-title" data-place="resin-rock">
      <div className="hm-trip-top">
        <div className="hm-trip-words">
          <h2 className="wf-title" id="hm-trip-title">
            {homeTrip.title}
          </h2>
          <p className="wf-lede">{homeTrip.copy}</p>
          <ActionLink href="/resin-rock-case-study/" cta="Resin Rock case study">
            See how it was built
          </ActionLink>
        </div>
        <div className="hm-trip-shots">
          <div>
            <img
              className="hm-trip-wide wf-glide"
              src="/images/gallery/find-1080.webp"
              srcSet="/images/gallery/find-720.webp 720w, /images/gallery/find-1080.webp 1080w, /images/gallery/find-2160.webp 2160w"
              sizes="(max-width: 860px) 100vw, 69vw"
              width="1080"
              height="675"
              loading="lazy"
              decoding="async"
              alt="The installer finder on resinrock.com, with a headline, a photo of a finished driveway and a short form"
            />
          </div>
          <img
            className="hm-trip-phone"
            src="/images/work/rr-form-m.webp"
            srcSet="/images/work/rr-form-m-400.webp 400w, /images/work/rr-form-m.webp 780w"
            sizes="(max-width: 860px) 36vw, 17vw"
            width="780"
            height="1688"
            loading="lazy"
            decoding="async"
            alt="The same request form on a phone, asking for a name, contact details and an address"
          />
        </div>
      </div>
      <ol className="page-frame hm-steps">
        {homeTrip.steps.map(([title, copy]) => (
          <li key={title}>
            <h3 className="wf-subtitle">{title}</h3>
            <p>{copy}</p>
          </li>
        ))}
      </ol>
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
    <section className="hm-ask wf-band is-white" aria-labelledby="hm-ask-title" data-place="first-question">
      <form className="page-frame" onSubmit={start} action="/growth-audit/">
        <h2 className="wf-title" id="hm-ask-title">
          How many people asked you for work last month?
        </h2>
        <p className="wf-lede" id="hm-ask-help">
          Calls, texts, forms and messages. A guess is fine. Six more short questions and you will see which step loses you the most work and roughly what it costs, before we ask who you are.
        </p>
        <div className="hm-ask-row">
          <label htmlFor="hm-inquiries">Number of people</label>
          <input
            id="hm-inquiries"
            type="number"
            inputMode="numeric"
            min="0"
            max="100000"
            step="1"
            placeholder="e.g. 40"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            aria-describedby="hm-ask-help"
          />
          <button type="submit" className="kinetic-button is-large" data-cta="Start the audit from home">
            <span>See what happens to them</span>
          </button>
        </div>
      </form>
    </section>
  )
}

function Prices() {
  return (
    <section className="wf-band is-paper" aria-labelledby="hm-prices-title" data-place="engine">
      <div className="page-frame">
        <h2 className="wf-title" id="hm-prices-title">
          What we do, and what it costs
        </h2>
        <ul className="hm-tiles">
          {engineParts.map((part) => (
            <li key={part.name}>
              <a className="hm-tile" href={part.href} data-cta={part.name}>
                <h3>{part.name}</h3>
                <p>{part.copy}</p>
                <p className="hm-price">{part.price}</p>
                <span className="text-link">{part.label}</span>
                {part.image ? <img src={part.image} srcSet={`${part.image.replace('.webp', '-400.webp')} 400w, ${part.image} 780w`} sizes="(max-width: 860px) 40vw, 21vw" alt={part.alt} width="780" height="1688" loading="lazy" decoding="async" /> : null}
              </a>
            </li>
          ))}
        </ul>
        <p className="hm-after wf-body">
          Those are our published prices. <a href="/package-builder/">Build your own package</a> and the total changes as you pick.
        </p>
      </div>
    </section>
  )
}

function Close() {
  return (
    <section className="wf-band is-paper" aria-labelledby="hm-close-title" data-place="close">
      <div className="page-frame">
        <h2 className="wf-title is-wide" id="hm-close-title">
          Thirty minutes on the phone, or a list of fixes in your inbox
        </h2>
        <div className="hm-close-grid">
          <BookingPanel place="home" autoLoad title="Talk it through" copy="Bring your website address and one number: how many people contacted you last month. We will tell you where we would start, and if that is something you can do yourself, we will say so." />
          <div className="hm-teardown">
            <h3 className="wf-subtitle">Not ready to talk?</h3>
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
      <Hero />
      <LeadTrip />
      <FirstQuestion />
      <Prices />
      <ConceptHomepages
        title="How we would lay out yours"
        copy="Four homepages we drew up for four trades. The businesses are made up, the pages are real, and you can click around in them."
      />
      <Testimonials />
      <Close />
    </Layout>
  )
}
