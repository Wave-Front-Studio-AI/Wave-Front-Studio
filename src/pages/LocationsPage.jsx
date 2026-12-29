import Layout from '../components/Layout.jsx'
import { CtaBand } from '../components/shared.jsx'
import { liveLocations, liveStates, placeName, plainText } from './PlacePage.jsx'
import { Actions } from './ServicePage.jsx'
import { locationsHub } from '../data/generated/locations.js'
import { contact } from '../data/site.js'
import { absoluteUrl, locationsHubTitle, pageGraph, webPage } from '../data/seo.js'

/* ------------------------------------------------------------------ */
/* Locations hub                                                       */
/* ------------------------------------------------------------------ */

// The hub's words come from the content pipeline as one article. They are read
// into lists here, so the page can set them by county and by state. Every link
// in the article is carried over, and any live place page the article does not
// mention yet (scheduled cities) is added under its state.
function cityOf(name) {
  const cut = name.lastIndexOf(', ')
  return { city: name.slice(0, cut), state: name.slice(cut + 2) }
}

function readHub(html) {
  const [intro, ...parts] = html.split('<h2>')
  const sections = parts.map((part) => {
    const [title, body] = part.split('</h2>')
    return { title: plainText(title), body: body.replace(/<hr\s*\/?>/g, '') }
  })
  const counties = sections
    .map(({ title, body }) => ({
      title,
      note: plainText(body.match(/^\s*<p>([\s\S]*?)<\/p>/)?.[1] ?? ''),
      places: [...body.matchAll(/<h3><a href="([^"]+)">([\s\S]*?)<\/a><\/h3>\s*<p>([\s\S]*?)<\/p>/g)]
        .map(([, href, name, copy]) => ({ href, name: plainText(name), copy: plainText(copy) })),
    }))
    .filter((county) => county.places.length)
  const metros = sections.flatMap(({ body }) =>
    [...body.matchAll(/<h3>([^<]+)<\/h3>\s*<p>([\s\S]*?)<a href="([^"]+)">([\s\S]*?)<\/a>\.?<\/p>/g)]
      .map(([, heading, copy, href, label]) => ({ href, ...cityOf(plainText(heading)), copy: plainText(copy), label: plainText(label) })))
  const rest = sections.find(({ title }) => title === 'Not on the list?')
  return { lede: [...intro.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([, text]) => plainText(text)), counties, metros, rest }
}

const hub = readHub(locationsHub.content)
const linked = new Set([...hub.counties.flatMap((county) => county.places), ...hub.metros].map(({ href }) => href))
const scheduled = liveLocations
  .filter((item) => !linked.has(`/${item.slug}/`))
  .map((item) => {
    const place = cityOf(placeName(item.title))
    return { href: `/${item.slug}/`, ...place, copy: '', label: `Web design and SEO for ${place.city}` }
  })
const remote = [...hub.metros, ...scheduled]
const states = [...new Set([...remote.map((item) => item.state), ...liveStates.map((item) => item.state)])].sort()
const stateGuide = (state) => liveStates.find((item) => item.state === state)
const anchor = (state) => `state-${state.toLowerCase().replace(/\s+/g, '-')}`
// Florida is always listed here when it has places too far away to drive to.
const remoteStates = states.filter((state) => state !== 'Florida' || remote.some((item) => item.state === 'Florida'))

const HOME_COUNTIES = ['Sarasota County', 'Manatee County', 'Charlotte County']
const home = hub.counties.filter((county) => HOME_COUNTIES.includes(county.title))
const farther = hub.counties.filter((county) => !HOME_COUNTIES.includes(county.title))

function Counties({ items }) {
  return (
    <div className="sp-counties">
      {items.map((county) => (
        <div key={county.title}>
          <h3>{county.title}</h3>
          {county.note ? <p className="sp-county-note">{county.note}</p> : null}
          <ul className="sp-places">
            {county.places.map((place) => (
              <li key={place.href}>
                <h4><a className="sp-link" href={place.href}>{place.name}</a></h4>
                <p>{place.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export function LocationsPage() {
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
  const florida = stateGuide('Florida')

  return (
    <Layout
      className="sp-page locations-page"
      seo={{ title: locationsHubTitle, description: locationsHub.description, canonical: '/locations/', schema }}
    >
      <section className="wf-band is-tight is-paper sp-hero">
        <div className="page-frame sp-hero-grid">
          <div className="sp-hero-copy">
            <h1 className="sp-h1">Where we work from our Sarasota studio</h1>
            <p className="wf-answer">{hub.lede[0]}</p>
            <Actions />
          </div>
          <div className="sp-hero-side">
            {hub.lede[1] ? <p className="wf-body">{hub.lede[1]}</p> : null}
            <nav aria-labelledby="sp-jump-title">
              <h2 className="sp-jump-title" id="sp-jump-title">Jump to a state</h2>
              <ul className="sp-jump">
                <li><a href="#florida">Florida</a></li>
                {states.filter((state) => state !== 'Florida').map((state) => (
                  <li key={state}><a href={`#${anchor(state)}`}>{state}</a></li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      <section className="wf-band is-ink sp-anchor" id="florida">
        <div className="page-frame">
          <div className="wf-split sp-head">
            <h2 className="wf-title">Close enough to meet in person</h2>
            <p className="wf-lede">
              Our studio is at {contact.address.replace(', United States', '')}. Call{' '}
              <a className="sp-link" href={contact.phoneHref}>{contact.supportPhone}</a>, {contact.hours}.
            </p>
          </div>
          <Counties items={home} />
        </div>
      </section>

      <section className="wf-band is-white">
        <div className="page-frame">
          <div className="sp-head">
            <h2 className="wf-title is-wide">Tampa Bay, Southwest Florida and the I-4 corridor</h2>
            {florida ? <a className="sp-link" href={`/${florida.slug}/`}>Florida guide: web design and SEO across the state</a> : null}
          </div>
          <Counties items={farther} />
        </div>
      </section>

      <section className="wf-band is-paper">
        <div className="page-frame">
          <div className="sp-head">
            <h2 className="wf-title is-wide">Too far to drive: phone, email and video</h2>
            <p className="wf-lede">We have no office in any of these places, no local phone number and no local mailing address. We work with businesses there remotely, from Sarasota.</p>
          </div>
          <div className="sp-states">
            {remoteStates.map((state) => {
              const guide = state === 'Florida' ? null : stateGuide(state)
              return (
                <div className="sp-state sp-anchor" key={state} id={anchor(state)}>
                  <h3>{state}</h3>
                  {guide ? <a className="sp-link" href={`/${guide.slug}/`}>{state} guide</a> : null}
                  <ul className="sp-places">
                    {remote.filter((item) => item.state === state).map((item) => (
                      <li key={item.href}>
                        <h4>
                          <a className="sp-link" href={item.href}>
                            {/* The link keeps the words it had; only the city is shown. */}
                            <span className="sr-only">{item.label.slice(0, item.label.indexOf(' for ') + 5)}</span>
                            {item.city}
                          </a>
                        </h4>
                        {item.copy ? <p>{item.copy}</p> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {hub.rest ? (
        <section className="wf-band is-tight is-white">
          <div className="page-frame sp-two">
            <h2 className="wf-subtitle">{hub.rest.title}</h2>
            <div className="sp-rest" dangerouslySetInnerHTML={{ __html: hub.rest.body }} />
          </div>
        </section>
      ) : null}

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
