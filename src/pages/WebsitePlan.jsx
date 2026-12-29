import Layout from '../components/Layout.jsx'
import PageOpen from '../components/PageOpen.jsx'
import { CtaBand, EnquiryForm, FaqAccordion, Testimonials } from '../components/shared.jsx'
import { useNewYearEnded } from '../components/NewYearDeal.jsx'
import { contact, siteManager } from '../data/site.js'
import {
  FREE_SETUP_ENDS,
  firstYearTotal,
  WEBSITE_PLAN,
  WEBSITE_PLAN_INCLUDES,
  WEBSITE_PLAN_PATH,
  WEBSITE_PLAN_STEPS,
  websitePlanFaq,
} from '../data/websitePlan.js'
import { money } from '../packageQuote.js'

export default function WebsitePlan() {
  // Setup is free until the end of 2026. The price, the total and the FAQ switch by themselves at midnight.
  const freeSetup = !useNewYearEnded()
  const { monthly, setup, minMonths } = WEBSITE_PLAN

  return (
    <Layout
      className="ny-page"
      seo={{
        title: `A Business Website for ${money(monthly)} a Month | Wavefront Studio`,
        description: `A website for your business, built, hosted and looked after by a Sarasota studio for ${money(monthly)} a month. ${minMonths} month minimum.`,
        canonical: WEBSITE_PLAN_PATH,
      }}
    >
      <PageOpen
        title={`A website for your business, ${money(monthly)} a month`}
        side={
          <div id="plan-form">
            <EnquiryForm
              heading={freeSetup ? 'Claim your free setup' : 'Get started'}
              copy="Nothing to pay now."
              subjectDefault={`${money(monthly)} a month website`}
              source="website-plan"
              submitLabel={freeSetup ? 'Claim my free setup' : 'Get started'}
              essentialOnly
              nextStep="Next we talk through your business and send you the agreement. You read and sign it before you pay anything."
              extraFields={[
                ['Plan', `${money(monthly)} a month, ${minMonths} month minimum`],
                ['Setup shown', freeSetup ? `Free (sign up by ${FREE_SETUP_ENDS}, 2026)` : money(setup)],
              ]}
            />
          </div>
        }
      >
        <p className="wf-lede">We build it, host it and keep it up to date. You pay monthly, not thousands of dollars up front.</p>

        <dl className="plan-price">
          <div>
            <dt>Monthly</dt>
            <dd>{money(monthly)}</dd>
          </div>
          <div>
            <dt>Setup</dt>
            <dd>
              {freeSetup ? (
                <>
                  <span className="deal-was">
                    <span className="sr-only">Regular price </span>
                    {money(setup)}
                  </span>{' '}
                  Free
                  <small>when you sign up by {FREE_SETUP_ENDS}, 2026</small>
                </>
              ) : (
                money(setup)
              )}
            </dd>
          </div>
          <div>
            <dt>Minimum</dt>
            <dd>
              {minMonths} months
              <small>{money(firstYearTotal(freeSetup))} in total for the first year</small>
            </dd>
          </div>
        </dl>

        <p className="plan-book">
          Rather talk first?{' '}
          <a href={contact.booking} target="_blank" rel="noreferrer noopener">
            Book a 30 minute call
          </a>
          .
        </p>
      </PageOpen>

      <section className="ny-how chapter">
        <div className="page-frame">
          <h2>What you get</h2>
          <ul className="tick-list is-columns">
            {WEBSITE_PLAN_INCLUDES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ny-how chapter">
        <div className="page-frame">
          <h2>How it works</h2>
          <ol className="ny-steps">
            {WEBSITE_PLAN_STEPS.map((text, index) => (
              <li key={text}>
                <span aria-hidden="true">{index + 1}</span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="plan-book">
            Rather build it yourself?{' '}
            <a href={siteManager.home} data-cta="Build your own website">
              Start free on one of our designs
            </a>{' '}
            and pay the same {money(monthly)} a month when it goes live.
          </p>
        </div>
      </section>

      <Testimonials />

      <FaqAccordion items={websitePlanFaq(freeSetup)} heading={{ title: 'Questions about the plan' }} />

      <CtaBand
        title="Ready for your website"
        copy="Nothing to pay now."
        label={freeSetup ? 'Claim my free setup' : 'Get started'}
        href="#plan-form"
        secondary={['Book a 30 minute call', contact.booking]}
      />
    </Layout>
  )
}
