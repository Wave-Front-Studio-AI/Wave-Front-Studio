import Layout from '../components/Layout.jsx'
import PageOpen from '../components/PageOpen.jsx'
import { legalDescriptions } from '../data/seo.js'

// Pre-cleaned HTML from the content pipeline, styled by the .longform rules.
function Prose({ html }) {
  return <div className="longform" dangerouslySetInnerHTML={{ __html: html }} />
}

// The offer is closed, but people who signed up must still be able to find what they agreed to.
const oldOfferTerms = '<p>Signed up for the $1 Website? Your terms are in the <a href="/1-dollar-website/terms/">$1 Website Agreement</a>.</p>'

/* ------------------------------------------------------------------ */
/* Legal                                                               */
/* ------------------------------------------------------------------ */

export function LegalPage({ page }) {
  return (
    <Layout
      className="legal-page"
      seo={{
        title: `${page.title} | Wavefront Studio LLC`,
        description: legalDescriptions[page.slug] || page.description,
        canonical: `/${page.slug}/`,
      }}
    >
      <PageOpen short title={page.title} />

      <section className="chapter">
        <div className="page-frame">
          <Prose html={page.content.replace(/<h1>[\s\S]*?<\/h1>/, '') + (page.slug === 'terms-of-use' ? oldOfferTerms : '')} />
        </div>
      </section>
    </Layout>
  )
}
