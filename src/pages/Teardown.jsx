import Layout from '../components/Layout.jsx'
import PageOpen from '../components/PageOpen.jsx'
import TeardownForm from '../components/TeardownForm.jsx'
import { FaqAccordion, Testimonials } from '../components/shared.jsx'
import { ActionLink } from '../components/ui.jsx'
import { absoluteUrl, pageGraph, webPage } from '../data/seo.js'

const PATH = '/free-website-audit/'
const TITLE = 'Free Website Audit for Local Businesses | Wavefront Studio'
const DESCRIPTION =
  'A free website audit by a person. We check your site on a phone, its speed, your Google visibility and what happens to a message, then email the fixes.'

const CHECKS = [
  {
    title: 'Your site on a phone',
    text: 'Picture a customer holding one. Can a person tell what you do and where you work from the first screen? Can they tap to call with one thumb, and fill in the form without zooming?',
  },
  {
    title: 'How long it takes to show up',
    text: 'We time how long the page takes to show something and to respond to a tap on a phone connection, then name what is slowing it, such as an oversized photo or a video nobody asked for.',
  },
  {
    title: 'What Google shows for your trade and town',
    text: 'We search the way a customer would. We look at your page titles, your Google Business Profile and whether each main service has a page Google can send someone to.',
  },
  {
    title: 'What happens after someone presses send',
    text: 'Does the customer see that it worked? Does anyone on your side get told, and how soon? A lead can be won on the page and still be lost in an inbox. If we need to send a test message, we ask you first.',
  },
]

const FAQ = [
  [
    'Why would you do this for free?',
    'Because some owners who read it would rather we did the work than do it themselves. Plenty do it themselves, and that is a fair trade for us either way.',
  ],
  [
    'Will I get chased with phone calls?',
    'No. If you leave a number, we make one short call to confirm what to look at, then email the fixes. Leave the phone box empty to keep it to email.',
  ],
]

const schema = pageGraph(
  webPage({ path: PATH, name: 'Free website audit', description: DESCRIPTION, about: { '@id': `${absoluteUrl(PATH)}#teardown` } }),
  {
    '@type': 'Service',
    '@id': `${absoluteUrl(PATH)}#teardown`,
    name: 'Free website audit',
    alternateName: 'Free website teardown',
    url: absoluteUrl(PATH),
    provider: { '@id': absoluteUrl('/#organization') },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  },
)

export default function Teardown() {
  return (
    <Layout className="td-page" seo={{ title: TITLE, description: DESCRIPTION, canonical: PATH, schema }}>
      <PageOpen
        title="See where your website loses the call"
        side={
          <div className="td-panel" id="teardown-form" data-place="teardown-form">
            <h2 className="td-sr">Request your teardown</h2>
            <TeardownForm phoneOptional />
          </div>
        }
      >
        <p className="wf-lede">A free website audit, done by a person on our team and sent by email within 48 hours, Monday to Friday. We call it a teardown.</p>
      </PageOpen>

      <section className="wf-band is-white">
        <div className="page-frame td-after">
          <h2 className="wf-title">What lands in your inbox</h2>
          <ul className="wf-rows">
            <li>What a customer on a phone runs into, in plain words.</li>
            <li>The fixes in order, starting with the one costing you the most.</li>
            <li>Notes you can hand to whoever looks after your site now. You keep them whether or not you hire us.</li>
          </ul>
        </div>
      </section>

      <section className="wf-band is-mist">
        <div className="page-frame">
          <h2 className="wf-title is-wide">Four places a local website drops people</h2>
          <ul className="wf-rows td-checks">
            {CHECKS.map((check) => (
              <li key={check.title}>
                <h3>{check.title}</h3>
                <p>{check.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wf-band is-paper">
        <div className="page-frame td-example-grid">
          <div>
            <h2 className="wf-title">One finding, written the way we write it</h2>
            <p className="wf-lede">What we saw, why it matters to you, and what to do. No score out of 100 and no pile of warnings to decode.</p>
            <p className="wf-note td-example-note">This example was written for this page. It does not describe a real business or a client.</p>
          </div>
          <article className="td-finding" aria-labelledby="td-finding-title">
            <p className="td-finding-tag">Example finding</p>
            <h3 id="td-finding-title">Your quote form sends, but nobody can tell</h3>
            <dl>
              <div>
                <dt>What we saw</dt>
                <dd>On a phone, you press Send and the page comes back with the same empty form. Nothing says the message arrived.</dd>
              </div>
              <div>
                <dt>Why it matters</dt>
                <dd>People send it twice, or decide it is broken and call the next company on the list.</dd>
              </div>
              <div>
                <dt>What to do</dt>
                <dd>Replace the empty form with a thank you that says when you will reply. Text the customer the same thing right away.</dd>
              </div>
              <div>
                <dt>Size of job</dt>
                <dd>Small. Whoever looks after your site can do it.</dd>
              </div>
            </dl>
          </article>
        </div>
      </section>

      <Testimonials />

      <FaqAccordion items={FAQ} heading={{ title: 'Before you send it' }} />

      <section className="cta-band">
        <div className="page-frame">
          <h2>Want the numbers before the website?</h2>
          <p>The Growth Audit asks seven questions and shows what unanswered leads may cost you in a year. No email needed to see it.</p>
          <div className="cta-band-actions">
            <ActionLink href="/growth-audit/" cta="Run my Growth Audit">
              Run my Growth Audit
            </ActionLink>
            <a className="text-link" href="#teardown-form">
              Back to the teardown form
            </a>
          </div>
        </div>
      </section>
    </Layout>
  )
}
