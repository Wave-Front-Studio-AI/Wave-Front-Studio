import Layout from '../components/Layout.jsx'
import { pagePictures } from '../data/pagePictures.js'
import PageOpen from '../components/PageOpen.jsx'
import { ActionLink } from '../components/ui.jsx'
import { CtaBand } from '../components/shared.jsx'
import { customWorks } from '../data/customWorks.js'
import { services } from '../data/services.js'
import { siteOrigin } from '../data/site.js'
import { pageGraph, webPage } from '../data/seo.js'

// Every row is treated the same: there is no real screenshot for most of these
// services, so none of them carries a picture.
function HubRow({ item }) {
  return (
    <li>
      <a href={item.href || `/${item.slug}/`}>
        <h2>
          {item.nav || item.name}
        </h2>
        <p>{item.metaDescription}</p>
      </a>
    </li>
  )
}

function HubPage({ canonical, title, intro, also, items, columns = 2, seoTitle, seoDescription, cta, children }) {
  const schema = pageGraph(
    webPage({
      type: 'CollectionPage',
      path: canonical,
      name: title,
      description: seoDescription,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.nav || item.name,
          url: `${siteOrigin}${item.href || `/${item.slug}/`}`,
        })),
      },
    }),
  )

  return (
    <Layout className="sp-page hub-page" seo={{ title: seoTitle, description: seoDescription, canonical, schema }}>
      <PageOpen {...pagePictures[canonical.replaceAll('/', '')]} title={title}>
        <p className="wf-lede">{intro}</p>
        <div className="wf-actions">
          <ActionLink href="/growth-audit/" cta="Run my Growth Audit">Run my Growth Audit</ActionLink>
          {also ? <a className="text-link" href={also[1]}>{also[0]}</a> : null}
        </div>
      </PageOpen>

      <section className="wf-band is-paper">
        <div className="page-frame">
          <ul className={`sp-hub cols-${columns}`}>
            {items.map((item) => (
              <HubRow item={item} key={item.slug} />
            ))}
          </ul>
        </div>
      </section>

      {children}

      <CtaBand title={cta.title} copy={cta.copy} label="Run my Growth Audit" href="/growth-audit/" secondary={['Get a free teardown', '/free-website-audit/']} />
    </Layout>
  )
}

export function ServicesHubPage() {
  return (
    <HubPage
      canonical="/services/"
      title="Web, search, design and marketing services"
      intro="Wavefront Studio is a Sarasota, Florida studio. Websites and SEO, marketing, design and the systems that answer leads. Start with one and add the others when you need them."
      also={['Looking for a chatbot, visualizer or calculator? See custom work', '/custom-works/']}
      items={services}
      seoTitle="Web Design, SEO & Marketing Services | Wavefront Studio"
      seoDescription="Websites, SEO, apps, social media, design, digital marketing and lead capture for local service businesses across the United States."
      cta={{
        title: 'Not sure which service you need?',
        copy: 'The free Growth Audit shows which part of your business is losing inquiries.',
      }}
    />
  )
}

export function CustomWorksHubPage() {
  return (
    <HubPage
      canonical="/custom-works/"
      title="Custom tools for the way you sell"
      intro="AI chatbots, live product visualizers and quote calculators, each built around your own products, prices and customer questions."
      items={customWorks}
      columns={3}
      seoTitle="Chatbots, Visualizers & Quote Calculators | Wavefront Studio"
      seoDescription="AI chatbots, live product visualizers and online quote calculators built around your products, prices and customer questions."
      cta={{
        title: 'Start with the problem you want the tool to fix',
        copy: 'Show us the part of your sales process that eats the most time and we will tell you how we would build a tool for it.',
      }}
    >
      <section className="wf-band is-white">
        <div className="page-frame sp-two">
          <h2 className="wf-title">Which tool fits your business?</h2>
          <div className="sp-rest">
            <p>Start with the question your customers ask most. If they want to know how it will look, a <a href="/live-visualizer/">product visualizer</a> lets them upload a photo of their own space and see your colors and materials on it.</p>
            <p>If they want to know roughly what it costs, a <a href="/custom-calculators/">quote calculator</a> works from your own prices. If they keep asking the same things after hours, an <a href="/ai-chatbot/">AI chatbot</a> answers from what you tell it about your business.</p>
          </div>
        </div>
      </section>
    </HubPage>
  )
}
