import { useCallback, useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import ServiceVideo from '../components/ServiceVideo.jsx'
import UpgradePicker from '../components/UpgradePicker.jsx'
import { DealBar, DealProvider, useDeal } from '../components/DealProvider.jsx'
import { contact } from '../data/site.js'
import { dealAmount } from '../lib/pageDeal.js'
import { money } from '../packageQuote.js'
import { customDesign, extraPages, basicDemo, customDesignExample, hostingNote, moreUpgrades, packageVideos, resinRockPro, seoPlans, standardIncludes, upgradeSeo, upgradeVideos } from '../data/websiteUpgrade.js'

// Hash links other pages and emails use to land on an upgrade.
const ANCHORS = { '#upgrade-seo': 'seo', '#upgrade-chatbot': 'bot', '#upgrade-more-pages': 'pages' }

// The price on the right of a row. While the 25% deal is live the deal price is the large one and the normal price sits
// under it, struck through. The server-rendered page only ever has the normal price.
function Price({ amounts }) {
  const { live } = useDeal()
  const { s = 0, m = 0, from = false, unit = '' } = amounts
  const show = (n) => money(live ? dealAmount(n) : n)
  return (
    <p className="uw-price">
      <span className="uw-now">
        {live ? <span className="sr-only">25% price </span> : null}
        {from ? <span>From </span> : null}
        {s > 0 ? <strong>{show(s)}</strong> : null}{' '}
        {s > 0 && m > 0 ? <span>setup + </span> : null}
        {m > 0 ? <strong>{show(m)}</strong> : null}{' '}
        {m > 0 ? <span>a month</span> : null}
        {unit ? <span>{unit}</span> : null}
      </span>
      {live ? (
        <span className="uw-was">
          <span className="sr-only">Regular price </span>
          <s>
            {s > 0 ? money(s) : null}
            {s > 0 && m > 0 ? ' setup + ' : null}
            {m > 0 ? `${money(m)} a month` : null}
          </s>
          {m > 0 ? <span>Monthly discount lasts 6 months</span> : null}
        </span>
      ) : null}
    </p>
  )
}

const sentence = (lines) => `${lines.map((line, i) => (i ? line.charAt(0).toLowerCase() + line.slice(1) : line)).join(', ')}.`

function PlanRows({ plans }) {
  return (
    <ul className="wf-rows uw-rows">
      {plans.map((plan) => (
        <li key={plan.name} className="wu-plan">
          <div>
            <h4>
              {plan.name}
              {plan.recommended ? <span className="wu-badge">Recommended</span> : null}
            </h4>
            <p className="uw-kind">{plan.note}</p>
            <p>{sentence(plan.lines)}</p>
          </div>
          <Price amounts={plan.amounts} />
        </li>
      ))}
    </ul>
  )
}

// One of the upgrades that has no band of its own: a row. The clip only loads once What's this? is pressed.
function MoreRow({ item, onAsk }) {
  const [open, setOpen] = useState(false)
  const row = useRef(null)
  const id = `upgrade-${item.id === 'bot' ? 'chatbot' : item.id}`
  // Opening a row makes it taller, so bring it into view and the clip can start.
  const toggle = () => {
    setOpen((now) => !now)
    if (open) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    requestAnimationFrame(() => row.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }))
  }
  return (
    <li ref={row} id={id} className="uw-more-row">
      <h3 id={`${id}-name`}>{item.name}</h3>
      <div className="uw-more-words">
        <p>{item.line}</p>
        <div className="uw-more-actions">
          {item.video ? (
            <button type="button" className="uw-text-button" aria-expanded={open} aria-describedby={`${id}-name`} onClick={toggle}>
              {open ? 'Hide the clip' : 'What\u2019s this?'}
            </button>
          ) : null}
          <button type="button" className="uw-text-button" aria-describedby={`${id}-name`} onClick={() => onAsk([item.id])}>
            Ask about this
          </button>
        </div>
      </div>
      <Price amounts={item.amounts} />
      {open && item.video ? <ServiceVideo {...item.video} /> : null}
    </li>
  )
}

// The offer, said once: the bar with its clock, or the note that it has ended.
function Offer() {
  const { live } = useDeal()
  return (
    <div className="uw-offer">
      <DealBar />
      {live ? <p>Upgrade prices on this page already include it. On monthly prices it covers the first 6 months.</p> : null}
    </div>
  )
}

// "What your package includes": the Rock or the Rubber video. ?brand=resin_rubber (from the email link) picks Rubber,
// anything else is Rock, and the switch changes it.
function PackageVideo({ onEnded }) {
  const [brand, setBrand] = useState('resin_rock')
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('brand')
    if (wanted && packageVideos[wanted]) setBrand(wanted)
  }, [])
  const video = packageVideos[brand]
  return (
    <div className="uw-package" id="your-package">
      <div className="uw-package-head">
        <h2>What your package includes</h2>
        <div className="uw-switch" role="group" aria-label="Which package">
          {Object.entries(packageVideos).map(([id, item]) => (
            <button key={id} type="button" aria-pressed={brand === id} onClick={() => setBrand(id)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <ServiceVideo key={brand} {...video} bakedPoster onEnded={onEnded} />
      <p className="uw-related">Resin Rock and Resin Rubber are related companies of Wavefront Studio.</p>
    </div>
  )
}

function AskButton({ onClick, children, className = 'kinetic-button group' }) {
  return (
    <button className={className} type="button" onClick={onClick}>
      <span>{children}</span>
      <span className="button-island">
        <ArrowIcon className="size-4" />
      </span>
    </button>
  )
}

function UpgradePage() {
  // The pop-up opens with nothing ticked from the top of the page, or with one service ticked from its own section.
  const [picker, setPicker] = useState({ open: false, initial: [], heading: '', expand: '' })
  const everOpened = useRef(false)
  const endShown = useRef(false)
  const ask = (initial = [], extra = {}) => {
    everOpened.current = true
    setPicker({ open: true, initial, heading: extra.heading ?? '', expand: extra.expand ?? '' })
  }
  // When the package video plays to the end, open the picker once per visit, unless the visitor already opened it.
  const packageEnded = () => {
    if (everOpened.current || endShown.current) return
    endShown.current = true
    ask([], { heading: 'Upgrade your site' })
  }
  // Links from emails and the Pro form: #upgrade-seo, #upgrade-chatbot and #upgrade-more-pages open the picker with that
  // upgrade ticked and its clip showing.
  useEffect(() => {
    const open = () => {
      const id = ANCHORS[window.location.hash]
      if (id) ask([id], { expand: id })
    }
    open()
    window.addEventListener('hashchange', open)
    return () => window.removeEventListener('hashchange', open)
  }, [])
  const close = useCallback(() => setPicker((now) => ({ ...now, open: false })), [])
  return (
    <Layout className="uw-page" seo={upgradeSeo}>
      <section className="uw-hero wf-band is-tight is-ink">
        <div className="page-frame uw-hero-grid">
          <div className="wu-hero-intro">
            <h1>Your package site has five pages. Add what your business needs next.</h1>
            <p className="wf-lede">
              Your package came with a finished website built for your business. Here is what it already has, and what you can add if you
              want more.
            </p>
            <Offer />
          </div>
          <PackageVideo onEnded={packageEnded} />
          <div className="wu-hero-details">
            <div className="wf-actions">
              <AskButton onClick={() => ask()}>Ask about an upgrade</AskButton>
            </div>
            <p className="uw-hosting">{hostingNote}.</p>
          </div>
        </div>
      </section>

      <section className="wu-basic wf-band is-white" aria-labelledby="uw-basic">
        <div className="page-frame">
          <div className="wu-basic-card">
            <div className="uw-shots">
              <a className="uw-shot-wide" href={basicDemo.href} tabIndex={-1} aria-hidden="true">
                <img src={basicDemo.desktop} alt="" width="1200" height="750" loading="lazy" />
              </a>
              <a className="uw-shot-phone" href={basicDemo.href}>
                <img src={basicDemo.phone} alt={basicDemo.alt} width="780" height="1688" loading="lazy" />
              </a>
            </div>
            <div>
              <h2 className="wf-title" id="uw-basic">
                Your basic site
              </h2>
              <p className="wf-body">{basicDemo.caption}</p>
              <ul className="wf-rows uw-included">
                {standardIncludes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a className="wu-outline-button" href={basicDemo.href}>
                See the demo <ArrowIcon />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="wf-band is-mist" aria-labelledby="uw-adds">
        <div className="page-frame">
          <div className="uw-head wf-split">
            <h2 className="wf-title" id="uw-adds">
              What an upgrade adds
            </h2>
            <p className="wf-lede">Pick one, or all of them. The regular prices are the ones in the package builder.</p>
          </div>

          <div className="wu-block">
            <div className="uw-words">
              <h3 className="wf-subtitle">A custom design</h3>
              <p className="wf-body">We design your site from scratch around your business instead of starting from the standard layout.</p>
              <p>
                <a className="text-link" href={customDesignExample.href} target="_blank" rel="noopener noreferrer">
                  {customDesignExample.text} <ArrowIcon />
                </a>
              </p>
              <AskButton onClick={() => ask(['web'])}>Ask about this</AskButton>
            </div>
            <ServiceVideo {...upgradeVideos.design} />
            <PlanRows plans={customDesign} />
          </div>
        </div>
      </section>

      <section className="wf-band is-white" id="upgrade-more-pages">
        <div className="page-frame">
          <div className="wu-block">
            <div className="uw-words">
              <h3 className="wf-title">More pages</h3>
              <p className="wf-body">Add pages for a service, a place, a project type or anything else you want people to find.</p>
              <ul className="wf-rows uw-rows">
                <li className="wu-plan">
                  <p>Each page you add to your site.</p>
                  <Price amounts={extraPages.amounts} />
                </li>
              </ul>
              <AskButton onClick={() => ask(['pages'])}>Ask about this</AskButton>
            </div>
            <ServiceVideo {...upgradeVideos.pages} />
          </div>
        </div>
      </section>

      <section className="wf-band is-ink" id="upgrade-seo">
        <div className="page-frame">
          <div className="wu-block">
            <div className="uw-words">
              <h3 className="wf-title">Monthly SEO</h3>
              <p className="wf-body">Ongoing work to get your site found on Google. Prices are per month.</p>
              <AskButton className="kinetic-button group signal" onClick={() => ask(['seo'])}>Ask about this</AskButton>
              <ServiceVideo {...upgradeVideos.seo} />
            </div>
            <PlanRows plans={seoPlans} />
          </div>
        </div>
      </section>

      <section className="wf-band is-white" aria-labelledby="uw-more">
        <div className="page-frame">
          <div className="uw-head wf-split">
            <h2 className="wf-title" id="uw-more">
              More upgrades for your site
            </h2>
            <p className="wf-lede">Pick any of these too. Press What’s this? to watch a short clip.</p>
          </div>
          <ul className="wf-rows uw-more">
            {moreUpgrades.map((item) => (
              <MoreRow key={item.id} item={item} onAsk={ask} />
            ))}
          </ul>
        </div>
      </section>

      <section className="wf-band is-mist">
        <article className="page-frame uw-pro" id="resinrock-pro">
          <div>
            <h2 className="wf-title">{resinRockPro.name}</h2>
            <p className="uw-pro-tag">{resinRockPro.tag} from Resin Rock, a related company.</p>
            <p className="wf-body">{resinRockPro.line}</p>
            <a className="wu-outline-button" href={resinRockPro.link.href} target="_blank" rel="noopener noreferrer">
              {resinRockPro.link.text} <ArrowIcon />
            </a>
          </div>
          <div>
            <ul className="wf-rows uw-pro-plans">
              {resinRockPro.plans.map((plan) => (
                <li key={plan.name}>
                  <strong>{plan.name}</strong>
                  <span>{plan.logins}</span>
                  <span className="uw-pro-price">{plan.price} a month</span>
                </li>
              ))}
            </ul>
            <p className="wf-note">{resinRockPro.note}</p>
          </div>
        </article>
      </section>

      <section className="wf-band is-tight is-white" aria-labelledby="uw-talk">
        <div className="page-frame uw-talk">
          <h2 className="wf-subtitle" id="uw-talk">
            Would you rather talk it through?
          </h2>
          <ul>
            <li>
              <a className="text-link" href={contact.phoneHref}>
                Call {contact.phone} <ArrowIcon />
              </a>
            </li>
            <li>
              <a className="text-link" href="/contact/">
                Speak to the studio <ArrowIcon />
              </a>
            </li>
            <li>
              <a className="text-link" href="/package-builder/">
                Build a package <ArrowIcon />
              </a>
            </li>
          </ul>
        </div>
      </section>
      <UpgradePicker open={picker.open} initial={picker.initial} heading={picker.heading} expand={picker.expand} onClose={close} />
    </Layout>
  )
}

export default function WebsiteUpgrade() {
  return (
    <DealProvider>
      <UpgradePage />
    </DealProvider>
  )
}
