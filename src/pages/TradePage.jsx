import Layout from '../components/Layout.jsx'
import { Breadcrumbs, CtaBand, EnquiryForm, FaqAccordion, Testimonials } from '../components/shared.jsx'
import { Actions, Links } from './ServicePage.jsx'
import { contact } from '../data/site.js'
import { breadcrumbs, pageGraph, serviceNode, webPage } from '../data/seo.js'
import { tradePages } from '../data/tradePages.js'

// A landing page for one kind of business (src/data/tradePages.js): the problem
// and the two actions first, then the leaks, what we build with prices from the
// package builder, a worked example, and questions.
export default function TradePage({ page }) {
  const canonical = `/${page.slug}/`
  const name = page.short.charAt(0).toUpperCase() + page.short.slice(1)
  const trail = [['Home', '/'], ['Services', '/services/'], [name, canonical]]
  const others = tradePages.filter((item) => item.slug !== page.slug)

  const schema = pageGraph(
    webPage({ path: canonical, name: page.metaTitle, description: page.metaDescription }),
    serviceNode({ path: canonical, name: `Websites and marketing for ${page.short}`, description: page.metaDescription }),
    breadcrumbs(trail),
    {
      '@type': 'FAQPage',
      mainEntity: page.faqs.map(([question, text]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text } })),
    },
  )

  return (
    <Layout className="sp-page trade-page" seo={{ title: page.metaTitle, description: page.metaDescription, canonical, schema }}>
      <section className="wf-band is-tight is-paper sp-hero">
        <div className="page-frame sp-hero-grid">
          <div className="sp-hero-copy">
            <Breadcrumbs trail={trail} />
            <h1 className="sp-h1">{page.h1}</h1>
            <p className="wf-answer">{page.lede}</p>
            <Actions />
            <p className="wf-note">
              Or <a className="sp-link" href={contact.booking} target="_blank" rel="noreferrer noopener">book a 30 minute call</a>
            </p>
          </div>
          <div className="sp-hero-side">
            <EnquiryForm
              heading="Tell us what is happening"
              copy="A few lines is enough. We reply within 4 business hours."
              subjectDefault={`Inquiry from the ${page.short} page`}
              source={page.slug}
              essentialOnly
            />
          </div>
        </div>
      </section>

      <section className="wf-band is-white">
        <div className="page-frame">
          <div className="sp-head"><h2 className="wf-title is-wide">{page.leaksHeading}</h2></div>
          <ul className="wf-rows sp-rows">
            {page.leaks.map(([title, body]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wf-band is-ink">
        <div className="page-frame">
          <div className="sp-head">
            <h2 className="wf-title is-wide">{page.buildsHeading}</h2>
            <p className="wf-lede">Prices are the ones in our package builder, so you can check them yourself.</p>
          </div>
          <ul className="wf-rows sp-prices">
            {page.builds.map((item) => (
              <li key={item.name}>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.copy}</p>
                </div>
                <strong>{item.price}</strong>
              </li>
            ))}
          </ul>
          <Links links={[['Build a package and see the total', '/package-builder/']]} />
        </div>
      </section>

      <section className="wf-band is-mist">
        <div className="page-frame sp-two">
          <h2 className="wf-title">{page.payback.title}</h2>
          <div>
            {page.payback.body.map((paragraph) => (
              <p key={paragraph} className="wf-body sp-gap">{paragraph}</p>
            ))}
            <Links links={page.links} />
          </div>
        </div>
      </section>

      <FaqAccordion items={page.faqs} heading={{ title: `Questions from ${page.short}` }} />

      <Testimonials />

      <section className="wf-band is-tight is-white">
        <div className="page-frame sp-two">
          <h2 className="wf-subtitle">We also build for</h2>
          <Links links={[...others.map((item) => [item.short.charAt(0).toUpperCase() + item.short.slice(1), `/${item.slug}/`]), ['Web design in Sarasota', '/web-design-sarasota-fl/'], ['What a website costs', '/website-design-cost/']]} />
        </div>
      </section>

      <CtaBand
        title="Find where your inquiries are going"
        copy="The free Growth Audit shows which part of your business is losing them. The free teardown is a written look at your website."
        label="Run my Growth Audit"
        href="/growth-audit/"
        secondary={['Get a free teardown', '/free-website-audit/']}
      />
    </Layout>
  )
}
