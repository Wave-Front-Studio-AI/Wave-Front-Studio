import Layout from '../components/Layout.jsx'
import { CtaBand } from '../components/shared.jsx'
import { PlaceLinks, liveLocations, liveStates, placeName } from './PlacePage.jsx'
import { Actions } from './ServicePage.jsx'
import { locationsHub } from '../data/generated/locations.js'
import { publishDates } from '../data/schedule.js'
import { absoluteUrl, locationsHubTitle, pageGraph, webPage } from '../data/seo.js'

// Pre-cleaned HTML from the content pipeline, styled by the .longform rules.
function Prose({ html }) {
  return <div className="longform" dangerouslySetInnerHTML={{ __html: html }} />
}

/* ------------------------------------------------------------------ */
/* Locations hub                                                       */
/* ------------------------------------------------------------------ */

export function LocationsPage() {
  // National city guides are the scheduled location pages; the local and
  // remote-metro pages are already described in the hub copy above them.
  const remoteCities = liveLocations.filter((item) => item.slug in publishDates)
  const guides = [
    ...liveStates.map((item) => ({ slug: item.slug, name: item.state })),
    ...remoteCities.map((item) => ({ slug: item.slug, name: placeName(item.title) })),
  ]
  const schema = pageGraph(
    webPage({
      type: 'CollectionPage',
      path: '/locations/',
      name: locationsHub.title,
      description: locationsHub.description,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: liveLocations.length + liveStates.length,
        itemListElement: [...liveLocations, ...liveStates].map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.title,
          url: absoluteUrl(`/${item.slug}/`),
        })),
      },
    }),
  )

  return (
    <Layout
      className="sp-page locations-page"
      seo={{ title: locationsHubTitle, description: locationsHub.description, canonical: '/locations/', schema }}
    >
      <section className="wf-band is-tight is-paper sp-hero">
        <div className="page-frame">
          <h1 className="sp-h1">{locationsHub.title}</h1>
          <Actions />
        </div>
      </section>

      <section className="wf-band is-white">
        <div className="page-frame sp-prose">
          <Prose html={locationsHub.content} />
        </div>
      </section>

      <PlaceLinks
        title="State guides"
        copy="Florida is home. Each guide covers what changes for a business there."
        items={guides}
      />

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
