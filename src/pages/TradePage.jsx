import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { Breadcrumbs, CtaBand, EnquiryForm, FaqAccordion, SectionHeading } from '../components/shared.jsx'
import { contact, siteOrigin } from '../data/site.js'
import { breadcrumbs, pageGraph } from '../data/seo.js'
import { tradePages } from '../data/tradePages.js'

// A landing page for one kind of business (src/data/tradePages.js). The layout is the
// same on all three: the problem and the form first, then the leaks, what we build with
// the prices from the package builder, a worked example, and questions.
export default function TradePage({ page }) {
  const canonical = `/${page.slug}/`
  const trail = [['Home', '/'], ['Our Services', '/services/'], [page.short.charAt(0).toUpperCase() + page.short.slice(1), canonical]]
  const others = tradePages.filter((item) => item.slug !== page.slug)

  const schema = pageGraph(
    {
      '@type': 'WebPage',
      '@id': `${siteOrigin}${canonical}#webpage`,
      url: `${siteOrigin}${canonical}`,
      name: page.metaTitle,
      description: page.metaDescription,
    },
    breadcrumbs(trail),
    {
      '@type': 'FAQPage',
      '@id': `${siteOrigin}${canonical}#faq`,
      url: `${siteOrigin}${canonical}`,
      mainEntity: page.faqs.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
    },
  )

  return (
    <Layout className="trade-page" seo={{ title: page.metaTitle, description: page.metaDescription, canonical, schema }}>
      <section className="offer-hero ny-hero">
        <div className="page-frame ny-hero-grid">
          <div className="ny-copy">
            <Breadcrumbs trail={trail} />
            <h1>{page.h1}</h1>
            <p className="ny-lede">{page.lede}</p>
            <p className="trade-actions">
              <a className="kinetic-button group" href="/free-website-audit/">
                <span>Get the free website audit</span>
                <span className="button-island">
                  <ArrowIcon className="size-4" />
                </span>
              </a>
              <a className="text-link" href={contact.booking} target="_blank" rel="noreferrer noopener">
                Or book a 20 minute call
              </a>
            </p>
          </div>

          <EnquiryForm
            heading="Tell us what is happening"
            copy="A few lines is enough. We reply within 4 business hours."
            subjectDefault={`Enquiry from the ${page.short} page`}
            source={page.slug}
            essentialOnly
          />
        </div>
      </section>

      <section className="chapter">
        <div className="page-frame">
          <SectionHeading title={page.leaksHeading} />
          <div className="point-list cols-3">
            {page.leaks.map(([title, body]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="chapter">
        <div className="page-frame">
          <SectionHeading title={page.buildsHeading} copy="Prices are the same ones in our package builder, so you can check them yourself." />
          <ul className="trade-builds">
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
          <p className="trade-note">
            <a className="text-link" href="/package-builder/">
              Build your own package and see the total <ArrowIcon />
            </a>
          </p>
        </div>
      </section>

      <section className="chapter">
        <div className="page-frame service-single">
          <div>
            <h2>{page.payback.title}</h2>
            {page.payback.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <FaqAccordion items={page.faqs} heading={{ title: 'Questions we get asked' }} />

      <section className="chapter">
        <div className="page-frame">
          <SectionHeading title="Other businesses we build for" />
          <div className="related-links">
            {others.map((item) => (
              <a href={`/${item.slug}/`} key={item.slug}>
                {item.short.charAt(0).toUpperCase() + item.short.slice(1)}
                <ArrowIcon />
              </a>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Start with the free website audit"
        copy="We look at your site on a phone, your Google profile and your contact form, and tell you what is leaking. You keep the audit whether or not you hire us."
        label="Get the free audit"
        href="/free-website-audit/"
      />
    </Layout>
  )
}
