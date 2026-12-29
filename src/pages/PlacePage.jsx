import Layout from '../components/Layout.jsx'
import { Breadcrumbs, CtaBand, EnquiryForm, FaqAccordion, Testimonials } from '../components/shared.jsx'
import { Actions, ServiceHeroMedia, Shot, usd } from './ServicePage.jsx'
import VideoTranscript from '../components/VideoTranscript.jsx'
import { locations } from '../data/generated/locations.js'
import { services } from '../data/services.js'
import { statePages } from '../data/states.js'
import { isLive, publishDates } from '../data/schedule.js'
import { contact, offerings, promise } from '../data/site.js'
import { SERVICES } from '../data/generated/packages.js'
import {
  LOCAL_PLACES,
  absoluteUrl,
  breadcrumbs,
  byOrganization,
  locationDescriptions,
  locationHeadlines,
  locationSeoTitle,
  locationSeoTitles,
  pageGraph,
  placeFromTitle,
  placeHeadline,
  webPage,
} from '../data/seo.js'

// Scheduled pages sit in the data before their date (src/data/schedule.js).
// Everything that lists or links places works from the live set only, so no
// page ever points at one that is not published yet.
export const liveLocations = locations.filter((item) => isLive(item.slug))
export const liveStates = statePages.filter((item) => isLive(item.slug))
export const placeName = (title) => title.replace(/^Web Design (?:&|and) SEO (?:for|in|on) /, '')

// Every place page opens on the studio's web design video, the same one the
// Web Development page plays.
const placeHero = services.find((service) => service.slug === 'web-development').hero

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', middot: '·', hellip: '…' }
export const plainText = (html) => html
  .replace(/<[^>]+>/g, '')
  .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
  .replace(/&([a-z]+);/g, (match, name) => ENTITIES[name] ?? match)
  .replace(/\s+/g, ' ')
  .trim()

// Each guide is written as one article with its own call-to-action boxes,
// question list and contact details. The service-page layout supplies those,
// so they are lifted out here: the opening paragraph becomes the hero line and
// the questions become the FAQ section. The guide's own "What we build"
// section stays, since it says how the services fit that market.
function splitGuide(html) {
  let body = html
    .replace(/^\s*<p>[\s\S]*?<\/p>/, '')
    .replace(/<div class="lf-cta">[\s\S]*?<\/div><\/div><\/div>/g, '')
    .replace(/<h2>Talk to us<\/h2>[\s\S]*$/, '')
  const block = body.match(/<h2>Common questions<\/h2>([\s\S]*?)(?=<h2|$)/)
  const faqs = block
    ? [...block[1].matchAll(/<p><strong>([\s\S]*?)<\/strong>\s*([\s\S]*?)<\/p>/g)].map(([, question, answer]) => [plainText(question), plainText(answer)])
    : []
  if (block) body = body.replace(block[0], '')
  return { body: body.trim(), faqs }
}

function Prose({ html }) {
  return <div className="longform" dangerouslySetInnerHTML={{ __html: html }} />
}

// A titled row of links to other place pages. Renders nothing when empty, so a
// section never appears before there is something to put in it.
export function PlaceLinks({ title, copy, items }) {
  if (!items.length) return null
  return (
    <section className="wf-band is-tight is-white">
      <div className="page-frame">
        <div className="sp-head">
          <h2 className="wf-subtitle">{title}</h2>
          {copy ? <p className="wf-body">{copy}</p> : null}
        </div>
        <ul className="sp-cols">
          {items.map((item) => (
            <li key={item.slug}><a className="sp-link" href={`/${item.slug}/`}>{item.name}</a></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const starting = (id) => SERVICES.find((item) => item.id === id).tiers[0]

const offerCatalog = {
  '@type': 'OfferCatalog',
  name: 'Wavefront Studio services',
  itemListElement: offerings.map((item) => ({
    '@type': 'Offer',
    itemOffered: { '@type': 'Service', name: item.name, url: absoluteUrl(item.href) },
  })),
}

// The place layout: headline and actions first, then the guide itself, with the
// form, video and links after the main content.
function PlaceLayout({ slug, title, heading, place, reach, description, content, areaServed, modified, children }) {
  const canonical = `/${slug}/`
  const url = absoluteUrl(canonical)
  const { body, faqs } = splitGuide(content)
  const trail = [['Home', '/'], ['Where we work', '/locations/'], [heading, canonical]]
  const schema = pageGraph(
    webPage({ path: canonical, name: heading, description }),
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: heading,
      serviceType: 'Web design, SEO and marketing',
      description,
      url,
      provider: byOrganization,
      areaServed,
      hasOfferCatalog: offerCatalog,
    },
    breadcrumbs(trail),
    faqs.length
      ? {
          '@type': 'FAQPage',
          '@id': `${url}#faq`,
          url,
          mainEntity: faqs.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })),
        }
      : null,
  )

  return (
    <Layout
      className="sp-page place-page"
      seo={{ title: locationSeoTitles[slug] || locationSeoTitle(title), description, canonical, schema, modified }}
    >
      <section className="wf-band is-tight is-paper sp-hero">
        <div className="page-frame sp-hero-grid">
          <div className="sp-hero-copy">
            <Breadcrumbs trail={trail} />
            <h1 className="sp-h1">{heading}</h1>
            <p className="wf-answer">{description}</p>
            <Actions />
          </div>
          <div className="sp-hero-side">
            <Shot
              eager
              image="/images/work/rr-find.webp"
              crop={664}
              alt="The installer search page on resinrock.com, with a photo of a finished surface and a request form"
              caption="Resin Rock is a related company. We built this installer search page for it."
            />
          </div>
        </div>
      </section>

      <section className="wf-band is-white">
        <div className="page-frame sp-article">
          <div className="sp-prose"><Prose html={body} /></div>
          <aside className="sp-side" aria-labelledby="sp-side-title">
            <h2 id="sp-side-title">Our Sarasota studio</h2>
            <dl className="sp-facts is-stacked">
              <div><dt>Address</dt><dd>{contact.address.replace(', United States', '')}</dd></div>
              <div><dt>Phone</dt><dd><a className="sp-link" href={contact.phoneHref}>{contact.supportPhone}</a></dd></div>
              <div><dt>Hours</dt><dd>{contact.hours}</dd></div>
              <div><dt>Reply</dt><dd>Within 4 business hours, Monday to Friday</dd></div>
              <div><dt>How we work with you</dt><dd>{reach}</dd></div>
              <div><dt>Prices</dt><dd>Websites from {usd(starting('web').s)}. SEO from {usd(starting('seo').m)} a month.</dd></div>
            </dl>
            <a className="sp-link" href="#service-form">Send us a note</a>
          </aside>
        </div>
      </section>

      {faqs.length ? <FaqAccordion items={faqs} heading={{ title: `Questions from ${place} businesses` }} /> : null}

      <Testimonials />

      <section className="wf-band is-white" id="service-form">
        <div className="page-frame sp-two">
          <div className="sp-head">
            <h2 className="wf-title">Tell us about your {place} business</h2>
            <p className="wf-lede">{promise.reply}</p>
          </div>
          <EnquiryForm
            heading="What do you want to fix?"
            copy="A few lines is enough."
            subjectDefault={`${place} project`}
            source={slug}
            websiteField
          />
        </div>
      </section>

      <section className="wf-band is-paper">
        <div className="page-frame sp-build">
          <div>
            <div className="sp-head">
              <h2 className="wf-title">How we build a website</h2>
              <p className="wf-lede">A short video, and each service with its own page.</p>
            </div>
            <ul className="sp-cols is-two">
              {offerings.map((item) => (
                <li key={item.href}><a className="sp-link" href={item.href}>{item.name}</a></li>
              ))}
            </ul>
          </div>
          <div className="sp-video">
            <div className="service-media">
              <ServiceHeroMedia hero={placeHero} autoPlay={false} />
            </div>
            <VideoTranscript video={placeHero.video} />
          </div>
        </div>
      </section>

      {children}

      <CtaBand
        title="Find where your inquiries are going"
        copy="Seven questions, answered with your own numbers. You see the result before we ask for a name."
        label="Run my Growth Audit"
        href="/growth-audit/"
        secondary={['Get a free teardown', '/free-website-audit/']}
      />
    </Layout>
  )
}

export function LocationPage({ location }) {
  const { cities, state } = placeFromTitle(location.title)
  const name = placeName(location.title)
  const place = name.slice(0, name.lastIndexOf(', '))
  const local = LOCAL_PLACES.has(location.slug)
  // Nearby pages first (local with local, remote with remote, same state ahead
  // of the rest), then everything else. Each page starts the list from the one
  // after itself, so every place gets roughly the same number of links instead
  // of the first eleven in the data taking them all. The hub holds the full list.
  const at = liveLocations.findIndex((item) => item.slug === location.slug)
  const others = [...liveLocations.slice(at + 1), ...liveLocations.slice(0, Math.max(at, 0))]
    .map((item, order) => ({
      item,
      order,
      rank: (LOCAL_PLACES.has(item.slug) === local ? 0 : 2) + (item.title.endsWith(`, ${state}`) ? 0 : 1),
    }))
    .sort((a, b) => a.rank - b.rank || a.order - b.order)
    .slice(0, 11)
    .map(({ item }) => ({ slug: item.slug, name: placeName(item.title) }))

  return (
    <PlaceLayout
      slug={location.slug}
      title={location.title}
      heading={locationHeadlines[location.slug] || placeHeadline(location.title)}
      reach={local ? 'In person at our studio, or by phone, email and video' : 'Remotely, by phone, email and video. We have no office there.'}
      modified={['web-design-sarasota-fl', 'web-design-lakewood-ranch-fl', 'web-design-bradenton-fl', 'web-design-venice-fl'].includes(location.slug) ? '2026-12-28' : publishDates[location.slug]}
      place={place}
      description={locationDescriptions[location.slug] || location.description}
      content={location.content}
      // Anna Maria Island is three cities, not one, so it is described as a place.
      areaServed={cities.map((city) => ({
        '@type': /\bIsland\b/.test(city) ? 'Place' : 'City',
        name: city,
        containedInPlace: { '@type': 'State', name: state },
      }))}
    >
      <PlaceLinks
        title="Other places we work"
        items={[...others, { slug: 'locations', name: 'See every location' }]}
      />
    </PlaceLayout>
  )
}

export function StatePage({ page }) {
  const home = page.state === 'Florida'
  const cities = liveLocations.filter((item) => item.title.endsWith(`, ${page.state}`))
  const otherStates = liveStates.filter((item) => item.slug !== page.slug)

  return (
    <PlaceLayout
      slug={page.slug}
      title={page.title}
      heading={placeHeadline(page.title)}
      reach={home ? 'In person near Sarasota, or by phone, email and video' : 'Remotely, by phone, email and video. We have no office there.'}
      modified={home ? '2026-12-28' : publishDates[page.slug]}
      place={page.state}
      description={page.description}
      content={page.content}
      areaServed={{ '@type': 'State', name: page.state }}
    >
      <PlaceLinks
        title="City guides in this state"
        items={cities.map((item) => ({ slug: item.slug, name: placeName(item.title) }))}
      />
      <PlaceLinks
        title="More state guides"
        items={otherStates.map((item) => ({ slug: item.slug, name: item.state }))}
      />
    </PlaceLayout>
  )
}
