import { useCallback, useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import ServiceVideo from '../components/ServiceVideo.jsx'
import UpgradePicker from '../components/UpgradePicker.jsx'
import { DealBar, DealPrice, DealProvider, useDeal } from '../components/DealProvider.jsx'
import { SectionHeading } from '../components/shared.jsx'
import { contact } from '../data/site.js'
import { customDesign, extraPages, basicDemo, customDesignExample, hostingNote, moreUpgrades, packageVideos, resinRockPro, seoPlans, standardIncludes, upgradeSeo, upgradeVideos } from '../data/websiteUpgrade.js'

// A price that shows the 25% deal (regular price slashed in red, then the deal price) while the deal is live.
// Hash links other pages and emails use to land on an upgrade.
const ANCHORS = { '#upgrade-seo': 'seo', '#upgrade-chatbot': 'bot', '#upgrade-more-pages': 'pages' }

function PlanPrice({ plan, per = '' }) {
  const { live } = useDeal()
  if (live) {
    return (
      <p className="wu-price">
        <DealPrice amounts={plan.amounts} />
      </p>
    )
  }
  return (
    <p className="wu-price">
      <strong>{plan.price}</strong>
      {per ? <span>{per}</span> : null}
    </p>
  )
}

function PlanRows({ plans, per = '' }) {
  return (
    <div className="wu-plans">
      {plans.map((plan) => (
        <article key={plan.name} className={`wu-plan ${plan.recommended ? 'is-recommended' : ''}`}>
          <h4>
            {plan.name}
            {plan.recommended ? <span className="wu-badge">Recommended</span> : null}
          </h4>
          <PlanPrice plan={plan} per={per} />
          <p className="wu-plan-note">{plan.note}</p>
          <ul>
            {plan.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}

// One of the upgrades that has no section of its own: a short card. The clip only loads once What's this? is pressed.
function MoreCard({ item, onAsk }) {
  const { live } = useDeal()
  const [open, setOpen] = useState(false)
  const card = useRef(null)
  // Opening a card makes it taller, so bring it into view and the clip can start.
  const toggle = () => {
    setOpen((now) => !now)
    if (!open) requestAnimationFrame(() => card.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  }
  return (
    <article ref={card} id={`upgrade-${item.id === 'bot' ? 'chatbot' : item.id}`} className={`wu-more-card ${open ? 'is-open' : ''}`}>
      <h3>{item.name}</h3>
      <p>{item.line}</p>
      <p className="wu-more-price">{live ? <DealPrice amounts={item.amounts} /> : item.price}</p>
      <div className="wu-more-actions">
        {item.video ? (
          <button type="button" className="up-what" aria-expanded={open} onClick={toggle}>
            {open ? 'Hide the clip' : 'What\u2019s this?'}
          </button>
        ) : null}
        <button type="button" className="wu-ask-link" onClick={() => onAsk([item.id])}>
          Ask about this
        </button>
      </div>
      {open && item.video ? <ServiceVideo {...item.video} /> : null}
    </article>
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
    <div className="wu-package" id="your-package">
      <div>
        <div className="wu-package-head">
          <h2>What your package includes</h2>
          <div className="wu-switch" role="group" aria-label="Which package">
            {Object.entries(packageVideos).map(([id, item]) => (
              <button key={id} type="button" aria-pressed={brand === id} onClick={() => setBrand(id)}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <ServiceVideo key={brand} {...video} bakedPoster onEnded={onEnded} />
      </div>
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const close = useCallback(() => setPicker((now) => ({ ...now, open: false })), [])
  return (
    <Layout className="wu-page" seo={upgradeSeo}>
      <DealBar />
      <section className="wu-hero">
        <div className="page-frame wu-hero-grid">
          <div className="wu-hero-intro">
            <h1>Your package website, and what you can add to it</h1>
            <p className="wu-lead">
              Your package came with a finished website built for your business. Here is what it already has, and what you can add if you
              want more.
            </p>
          </div>
          <PackageVideo onEnded={packageEnded} />
          <div className="wu-hero-details">
            <p className="wu-hosting">{hostingNote}.</p>
            <div className="hero-actions">
              <AskButton onClick={() => ask()}>Ask about an upgrade</AskButton>
            </div>
          </div>
        </div>
      </section>

      <section className="chapter wu-basic">
        <div className="page-frame">
          <div className="wu-basic-card">
            <div className="wu-basic-shots">
              <a className="wu-basic-desktop" href={basicDemo.href} tabIndex={-1} aria-hidden="true">
                <span className="wu-frame-bar">
                  <i />
                  <i />
                  <i />
                </span>
                <img src={basicDemo.desktop} alt="" width="1200" height="750" loading="lazy" />
              </a>
              <a className="wu-basic-phone" href={basicDemo.href}>
                <img src={basicDemo.phone} alt={basicDemo.alt} width="780" height="1688" loading="lazy" />
              </a>
            </div>
            <div className="wu-basic-text">
              <h2>Your basic site</h2>
              <p>{basicDemo.caption}</p>
              <ul className="tick-list">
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

      <section className="chapter wu-adds">
        <div className="page-frame">
          <SectionHeading title="What an upgrade adds" copy="Pick one, or all of them. Prices are the same as in the package builder." />

          <div className="wu-block">
            <div>
              <h3>A custom design</h3>
              <p>We design your site from scratch around your business instead of starting from the standard layout.</p>
              <p className="wu-example">
                <a className="text-link" href={customDesignExample.href} target="_blank" rel="noopener noreferrer">
                  {customDesignExample.text} <ArrowIcon />
                </a>
              </p>
              <AskButton className="kinetic-button group wu-ask-this" onClick={() => ask(['web'])}>Ask about this</AskButton>
            </div>
            <PlanRows plans={customDesign} />
            <ServiceVideo {...upgradeVideos.design} />
          </div>

          <div className="wu-block" id="upgrade-more-pages">
            <div>
              <h3>More pages</h3>
              <p>Add pages for a service, a place, a project type or anything else you want people to find.</p>
              <AskButton className="kinetic-button group wu-ask-this" onClick={() => ask(['pages'])}>Ask about this</AskButton>
            </div>
            <div className="wu-plans">
              <article className="wu-plan">
                <PlanPrice plan={extraPages} per={extraPages.label} />
              </article>
            </div>
            <ServiceVideo {...upgradeVideos.pages} />
          </div>

          <div className="wu-block" id="upgrade-seo">
            <div>
              <h3>Monthly SEO</h3>
              <p>Ongoing work to get your site found on Google. Prices are per month.</p>
              <AskButton className="kinetic-button group wu-ask-this" onClick={() => ask(['seo'])}>Ask about this</AskButton>
            </div>
            <PlanRows plans={seoPlans} per="a month" />
            <ServiceVideo {...upgradeVideos.seo} />
          </div>
        </div>
      </section>

      <section className="chapter wu-more">
        <div className="page-frame">
          <SectionHeading title="More upgrades for your site" copy="Pick any of these too. Press What’s this? to watch a short clip." />
          <div className="wu-more-grid">
            {moreUpgrades.map((item) => (
              <MoreCard key={item.id} item={item} onAsk={ask} />
            ))}
          </div>
          <article className="wu-pro" id="resinrock-pro">
            <div className="wu-pro-intro">
              <h3>
                {resinRockPro.name} <span className="wu-badge wu-badge-plain">{resinRockPro.tag}</span>
              </h3>
              <p>{resinRockPro.line}</p>
              <a className="wu-outline-button" href={resinRockPro.link.href} target="_blank" rel="noopener noreferrer">
                {resinRockPro.link.text} <ArrowIcon />
              </a>
            </div>
            <ul className="wu-pro-plans">
              {resinRockPro.plans.map((plan) => (
                <li key={plan.name}>
                  <strong>{plan.name}</strong>
                  <span className="wu-pro-price">{plan.price} a month</span>
                  <span>{plan.logins}</span>
                </li>
              ))}
            </ul>
            <p className="wu-pro-note">{resinRockPro.note}</p>
          </article>
        </div>
      </section>

      <section className="chapter wu-strip">
        <div className="page-frame">
          <p>Would you rather talk it through?</p>
          <ul className="wu-links">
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
