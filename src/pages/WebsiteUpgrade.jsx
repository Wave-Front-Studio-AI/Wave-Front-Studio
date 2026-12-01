import { useCallback, useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import ServiceVideo from '../components/ServiceVideo.jsx'
import UpgradePicker from '../components/UpgradePicker.jsx'
import { SectionHeading } from '../components/shared.jsx'
import { contact } from '../data/site.js'
import { customDesign, extraPages, hostingNote, seoPlans, standardIncludes, upgradeSeo, upgradeVideos } from '../data/websiteUpgrade.js'

function PlanRows({ plans, per = '' }) {
  return (
    <div className="wu-plans">
      {plans.map((plan) => (
        <article key={plan.name} className="wu-plan">
          <h4>{plan.name}</h4>
          <p className="wu-price">
            <strong>{plan.price}</strong>
            {per ? <span>{per}</span> : null}
          </p>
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

export default function WebsiteUpgrade() {
  // The pop-up opens with nothing ticked from the top of the page, or with one service ticked from its own section.
  const [picker, setPicker] = useState({ open: false, initial: [] })
  const ask = (initial = []) => setPicker({ open: true, initial })
  const close = useCallback(() => setPicker((now) => ({ ...now, open: false })), [])
  return (
    <Layout className="wu-page" seo={upgradeSeo}>
      <section className="wu-hero">
        <div className="page-frame wu-hero-grid">
          <div>
            <h1>Your package website, and what you can add to it</h1>
            <p className="wu-lead">
              Your package came with a finished website built for your business. Here is what it already has, and what you can add if you
              want more.
            </p>
            <h2 className="wu-small-heading">Already part of your site</h2>
            <ul className="tick-list">
              {standardIncludes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="wu-hosting">{hostingNote}.</p>
            <div className="hero-actions">
              <AskButton onClick={() => ask()}>Ask about an upgrade</AskButton>
            </div>
          </div>
          <figure className="wu-shot">
            <img
              src="/images/package-website/standard-site-phone.jpg"
              alt="The home page of a package website on a phone: the installer's logo, a headline about resin driveways and a Book a free visit button."
              width="780"
              height="1688"
              loading="eager"
            />
            <figcaption>A package website on a phone: resinboundofnorthernmichigan.com. Yours has your own logo, photos and words.</figcaption>
          </figure>
        </div>
      </section>

      <section className="chapter wu-adds">
        <div className="page-frame">
          <SectionHeading title="What an upgrade adds" copy="Pick one, or all of them. Prices are the same as in the package builder." />

          <div className="wu-block">
            <div>
              <h3>A custom design</h3>
              <p>We design your site from scratch around your business instead of starting from the standard layout.</p>
              <AskButton className="kinetic-button group wu-ask-this" onClick={() => ask(['design'])}>Ask about this</AskButton>
            </div>
            <PlanRows plans={customDesign} />
            <ServiceVideo {...upgradeVideos.design} />
          </div>

          <div className="wu-block">
            <div>
              <h3>More pages</h3>
              <p>Add pages for a service, a place, a project type or anything else you want people to find.</p>
              <AskButton className="kinetic-button group wu-ask-this" onClick={() => ask(['pages'])}>Ask about this</AskButton>
            </div>
            <div className="wu-plans">
              <article className="wu-plan">
                <p className="wu-price">
                  <strong>{extraPages.price}</strong>
                  <span>{extraPages.label}</span>
                </p>
              </article>
            </div>
            <ServiceVideo {...upgradeVideos.pages} />
          </div>

          <div className="wu-block">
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
      <UpgradePicker open={picker.open} initial={picker.initial} onClose={close} />
    </Layout>
  )
}
