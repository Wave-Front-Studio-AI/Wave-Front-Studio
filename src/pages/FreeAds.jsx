import FreeAdsForm from '../components/FreeAdsForm.jsx'
import Layout from '../components/Layout.jsx'
import PageOpen from '../components/PageOpen.jsx'
import { FaqAccordion } from '../components/shared.jsx'
import { FREE_ADS_FAQ, FREE_ADS_PATH, FREE_ADS_STEPS } from '../data/freeAds.js'

// Sent to people we have already spoken to, so it is out of search and the menu (routes.js).
export default function FreeAds() {
  return (
    <Layout
      className="fa-page"
      seo={{
        title: '90 Days of Free Ad Management | Wavefront Studio',
        description: 'We run your Facebook and Instagram ads for 90 days and do not charge for our work. You pay only the ad budget, which goes to Meta. Sign up in about 5 minutes.',
        canonical: FREE_ADS_PATH,
      }}
    >
      <PageOpen
        title="90 days of free ad management"
        side={
          <div className="td-panel" id="sign-up" data-place="free-ads-form">
            <FreeAdsForm />
          </div>
        }
      >
        <p className="wf-lede">
          We run your Facebook and Instagram ads for 90 days and do not charge for our work. We build them from photos of your own jobs and show them in the towns you pick.
        </p>
        <p>You pay only the ad budget, which goes to Meta.</p>
      </PageOpen>

      <section className="wf-band is-white">
        <div className="page-frame wf-split is-top">
          <h2>How it works</h2>
          <ol className="fifteen-off-steps fa-steps">
            {FREE_ADS_STEPS.map((text, index) => (
              <li key={text}>
                <span aria-hidden="true">{index + 1}</span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FaqAccordion items={FREE_ADS_FAQ} heading={{ title: 'Before you sign up' }} />
    </Layout>
  )
}
