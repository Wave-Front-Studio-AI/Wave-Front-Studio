import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import ConceptHomepages from '../components/ConceptHomepages.jsx'
import LeadStory from '../components/LeadStory.jsx'
import PfShot from '../components/PfShot.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { Testimonials } from '../components/shared.jsx'
import { ActionLink, BookingPanel, ReplyPromise } from '../components/ui.jsx'
import { engineParts, homeElevated, homeResinRock } from '../data/home.js'
import { byOrganization, homeSeo, pageGraph, webPage } from '../data/seo.js'
import { saveAuditStart } from '../lib/auditStart.js'
import { showElevated } from '../lib/pending.js'

// The home page follows the plan the studio approved on December 28, 2026: see
// where leads are lost, answer one question, see real work, then book a call or
// ask for a teardown. DESIGN.md has the rules. No offers and no prices with a
// deadline live here.

function Hero() {
  return (
    <section className="hm-hero wf-band is-ink" data-place="hero">
      <div className="page-frame">
        <h1 className="wf-display" aria-label="See where your business loses leads. Then fix it.">
          See where your business loses{' '}
          <span className="hm-word">
            leads<span className="hm-stop is-lost" aria-hidden="true" />
          </span>
          <span className="sr-only">.</span>{' '}
          <span className="hm-second">
            Then fix{' '}
            <span className="hm-word">
              it<span className="hm-stop is-kept" aria-hidden="true" />
            </span>
            <span className="sr-only">.</span>
          </span>
        </h1>
        <div className="hm-hero-foot">
          <p className="wf-lede">
            Wavefront builds the website, the marketing and the follow-up system for local service businesses. Based in Sarasota, Florida.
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
      </div>
      <div className="page-frame hm-path" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <img key={n} src={`/images/story/${n}b-520.webp`} alt="" width="520" height="693" decoding="async" fetchPriority="low" />
        ))}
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
    <section className="hm-ask wf-band is-white" aria-labelledby="hm-ask-title" data-place="first-question">
      <form className="page-frame hm-ask-grid" onSubmit={start} action="/growth-audit/">
        <div>
          <h2 className="wf-title" id="hm-ask-title">
            How many people asked you for work last month?
          </h2>
          <p className="wf-body" id="hm-ask-help">
            Calls, texts, forms and messages. A guess is fine. Six more short questions and you will see which step loses you the most work and roughly what it costs, before we ask who you are.
          </p>
        </div>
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
          <button type="submit" className="kinetic-button group is-large signal" data-cta="Start the audit from home">
            <span>See what happens to them</span>
            <span className="button-island">
              <ArrowIcon className="size-4" />
            </span>
          </button>
        </div>
      </form>
    </section>
  )
}

function ResinRock() {
  return (
    <section className="hm-proof wf-band is-ink" aria-labelledby="hm-proof-title" data-place="resin-rock">
      <div className="page-frame">
        <div className="wf-split is-top">
          <h2 className="wf-title" id="hm-proof-title">
            {homeResinRock.title}
          </h2>
          <div>
            <p className="wf-lede">{homeResinRock.copy}</p>
            <div className="wf-actions">
              <ActionLink href="/resin-rock-case-study/" tone="light" cta="Resin Rock case study">
                See how it was built
              </ActionLink>
            </div>
          </div>
        </div>
      </div>
      <div className="hm-sites">
        {homeResinRock.sites.map((site) => (
          <figure className="wf-shot" key={site.image}>
            <img src={site.image} alt={site.alt} width={site.width} height={site.height} loading="lazy" decoding="async" />
            <figcaption>{site.caption}</figcaption>
          </figure>
        ))}
      </div>
      <ol className="page-frame hm-flow">
        {homeResinRock.flow.map(([title, copy]) => (
          <li key={title}>
            <h3 className="wf-subtitle">{title}</h3>
            <p>{copy}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Engine() {
  return (
    <section className="hm-engine wf-band is-paper" aria-labelledby="hm-engine-title" data-place="engine">
      <div className="page-frame">
        <div className="wf-split">
          <h2 className="wf-title" id="hm-engine-title">
            One growth engine. Three parts you can buy separately.
          </h2>
          <p className="wf-lede">
            “Growth engine” is our name for the full package: a website, the marketing that sends people to it, and a system that answers them. Start with the part that is leaking.
          </p>
        </div>
        <ul className="hm-parts">
          {engineParts.map((part) => (
            <li key={part.name}>
              <a href={part.href} data-cta={part.name}>
                <div className="hm-part-words">
                  <h3>{part.name}</h3>
                  <p>{part.copy}</p>
                  <p className="hm-price">{part.price}</p>
                  <span className="text-link">
                    {part.label} <ArrowIcon />
                  </span>
                </div>
                <img src={part.image} alt={part.alt} width={part.width} height={part.height} loading="lazy" decoding="async" className={part.fit} />
              </a>
            </li>
          ))}
        </ul>
        <p className="wf-note">
          Those are our published prices. <a href="/package-builder/">Build your own package</a> and the total changes as you pick.
        </p>
      </div>
    </section>
  )
}

function Elevated() {
  const [curbs, resin] = homeElevated.sites
  return (
    <section className="hm-elevated wf-band is-white" aria-labelledby="hm-elevated-title" data-place="elevated">
      <div className="page-frame hm-elevated-grid">
        <PfShot name={curbs.image} alt={curbs.alt} caption={curbs.caption} sizes="(max-width: 860px) 100vw, 760px" className="is-first" />
        <div className="hm-elevated-words">
          <h2 className="wf-title" id="hm-elevated-title">
            {homeElevated.title}
          </h2>
          <p className="wf-body">{homeElevated.copy}</p>
          <a className="text-link" href="/elevated-case-study/" data-cta="Elevated case study">
            See both sites up close <ArrowIcon />
          </a>
        </div>
        <PfShot name={resin.image} alt={resin.alt} caption={resin.caption} sizes="(max-width: 860px) 100vw, 620px" className="is-second" />
      </div>
    </section>
  )
}

function Close() {
  return (
    <section className="hm-close wf-band is-ink" aria-labelledby="hm-close-title" data-place="close">
      <div className="page-frame">
        <h2 className="wf-title is-wide" id="hm-close-title">
          Thirty minutes on the phone, or a list of fixes in your inbox.
        </h2>
        <div className="hm-close-grid">
          <BookingPanel place="home" autoLoad title="Talk it through" copy="Bring your website address and one number: how many people contacted you last month. We will tell you where we would start, and if that is something you can do yourself, we will say so." />
          <div className="hm-teardown">
            <h3 className="wf-subtitle">Not ready to talk?</h3>
            <p>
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
      <LeadStory />
      <FirstQuestion />
      <ResinRock />
      <Engine />
      {showElevated ? <Elevated /> : null}
      <ConceptHomepages
        title="How we would lay out yours"
        copy="Four homepages we drew up for four trades. The businesses are made up, the pages are real, and you can click around in them."
      />
      <Testimonials />
      <Close />
    </Layout>
  )
}
