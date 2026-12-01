import { useState } from 'react'
import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import ServiceVideo from '../components/ServiceVideo.jsx'
import { Honeypot, SectionHeading, SmsConsentField } from '../components/shared.jsx'
import { contact } from '../data/site.js'
import { customDesign, extraPages, upgradeVideos, hostingNote, seoPlans, standardIncludes, upgradeChoices, upgradeSeo } from '../data/websiteUpgrade.js'
import { deliverLead } from '../formSubmission.js'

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

function UpgradeForm() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    // A second click while the first is in flight would store the lead twice.
    if (sending) return
    setSending(true)
    setStatus('Sending…')
    try {
      await deliverLead(event.currentTarget, {
        subject: 'Package website upgrade',
        source: 'Package website upgrade',
        fields: [
          ['Name', 'name'],
          ['Business', 'company'],
          ['Email', 'email'],
          ['Phone', 'phone'],
          ['Wants', 'want'],
        ],
      })
      setStatus('Thanks. We read every request ourselves and will come back within two working days.')
    } catch {
      setStatus(`We could not send the form. Please email ${contact.email} or call ${contact.phone}.`)
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="claim-form wu-form" onSubmit={submit} id="upgrade-form">
      <Honeypot />
      <div className="claim-heading">
        <h3>Tell us what you want to add</h3>
        <p>A few details are enough. We reply with a plain answer and a price before anything starts.</p>
      </div>
      <label>
        <span>Your name</span>
        <input required name="name" type="text" autoComplete="name" />
      </label>
      <label>
        <span>Business</span>
        <input required name="company" type="text" autoComplete="organization" />
      </label>
      <label>
        <span>Email</span>
        <input required name="email" type="email" autoComplete="email" />
      </label>
      <label>
        <span>Phone</span>
        <input
          required
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          pattern="(?:[^\d]*\d){7,}[^\d]*"
          title="Enter a phone number with at least 7 digits."
        />
      </label>
      <label>
        <span>What do you want?</span>
        <select required name="want" defaultValue="">
          <option value="" disabled>
            Choose one
          </option>
          {upgradeChoices.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </select>
      </label>
      <SmsConsentField />
      {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
      <button className="kinetic-button group" type="submit" aria-disabled={sending || undefined}>
        <span>{sending ? 'Sending…' : 'Send my request'}</span>
        <span className="button-island">
          <ArrowIcon className="size-4" />
        </span>
      </button>
      <p className="form-status" role="status" aria-live="polite">
        {status}
      </p>
    </form>
  )
}

export default function WebsiteUpgrade() {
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
              <a className="kinetic-button group" href="#upgrade-form">
                <span>Ask about an upgrade</span>
                <span className="button-island">
                  <ArrowIcon className="size-4" />
                </span>
              </a>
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
            </div>
            <PlanRows plans={customDesign} />
            <ServiceVideo {...upgradeVideos.design} />
          </div>

          <div className="wu-block">
            <div>
              <h3>More pages</h3>
              <p>Add pages for a service, a place, a project type or anything else you want people to find.</p>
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
            </div>
            <PlanRows plans={seoPlans} per="a month" />
            <ServiceVideo {...upgradeVideos.seo} />
          </div>
        </div>
      </section>

      <section className="chapter wu-ask">
        <div className="page-frame wu-ask-grid">
          <div>
            <h2>Ask us about it</h2>
            <p>Send the form and we will come back to you. If you would rather talk, call us or use the other links.</p>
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
          <UpgradeForm />
        </div>
      </section>
    </Layout>
  )
}
