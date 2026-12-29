import Layout from '../components/Layout.jsx'
import { pagePictures } from '../data/pagePictures.js'
import PageOpen from '../components/PageOpen.jsx'
import ConceptHomepages from '../components/ConceptHomepages.jsx'
import PfShot from '../components/PfShot.jsx'
import { CtaBand, EnquiryForm, FaqAccordion, Testimonials } from '../components/shared.jsx'
import { ActionLink, BookingPanel } from '../components/ui.jsx'
import { aiSite, blogAuthor, contact, promise, siteOrigin } from '../data/site.js'
import { siteFaqs as faqItems } from '../data/faqs.js'
import { ourSites } from '../data/ourSites.js'
import { pageGraph } from '../data/seo.js'
import { showElevated } from '../lib/pending.js'

function TwoActions() {
  return (
    <div className="wf-actions">
      <ActionLink href="/growth-audit/" cta="Run my Growth Audit">
        Run my Growth Audit
      </ActionLink>
      <a className="text-link" href="/free-website-audit/" data-cta="Get a free teardown">
        Get a free teardown
      </a>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

const JOB = [
  ['First look', 'Run the Growth Audit or send us your web address.', `We send a teardown by email within 48 hours, Monday to Friday.`],
  ['The call', 'Tell us about the business and what a good lead looks like.', 'We look at your numbers and website beforehand. The call is 30 minutes.'],
  ['The price', 'Decide with the figures in front of you.', 'We quote the setup and any monthly fee in writing before work starts.'],
  ['The build', 'Send photos and details, then check what we show you.', 'We design and build, then test on phones and computers.'],
  ['After launch', 'Tell us what changed in the business.', 'We handle updates, fixes, SEO and new features.'],
]

export function AboutPage() {
  return (
    <Layout
      className="pf-about"
      seo={{
        title: 'About Wavefront Studio, a Web and SEO Studio in Sarasota',
        description:
          'Who does what when you work with Wavefront Studio in Sarasota, Florida: the websites, SEO and lead follow-up we build, and the companies related to us.',
        canonical: '/about/',
      }}
    >
      <PageOpen {...pagePictures.about} title="Built on Independence Court in Sarasota, by the people you talk to">
        <p className="wf-lede">
          Wavefront Studio is a web and marketing studio in Sarasota, Florida. We build websites, marketing and lead follow-up for local service businesses,
          and we keep looking after them once they are live.
        </p>
        <TwoActions />
      </PageOpen>

      <section className="wf-band is-white" aria-labelledby="pf-job-title">
        <div className="page-frame">
          <div className="pf-head">
            <h2 className="wf-title" id="pf-job-title">
              Who does what
            </h2>
            <p className="wf-body">A normal job, from the first look to the months after launch.</p>
          </div>
          <ol className="wf-rows pf-job">
            {JOB.map(([stage, you, we]) => (
              <li key={stage}>
                <h3>{stage}</h3>
                <p>
                  <span>You</span>
                  {you}
                </p>
                <p>
                  <span>We</span>
                  {we}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wf-band is-mist" aria-labelledby="pf-where-title">
        <div className="page-frame wf-split is-top">
          <div>
            <h2 className="wf-title" id="pf-where-title">
              Where to find us
            </h2>
            <p className="wf-body">
              We meet in person across Sarasota, Manatee and Tampa Bay, and work remotely with everyone else. <a href="/locations/">See the areas we serve</a>.
            </p>
          </div>
          <dl className="wf-rows pf-facts-list">
            <div>
              <dt>Studio</dt>
              <dd>
                <a href={contact.maps} target="_blank" rel="noreferrer noopener">
                  {contact.address}
                </a>
              </dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>{contact.hours}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={contact.phoneHref}>{contact.phone}</a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={contact.emailHref}>{contact.email}</a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="wf-band is-paper" aria-labelledby="pf-related-title">
        <div className="page-frame wf-split is-top pf-flip">
          <div>
            <h2 className="wf-title" id="pf-related-title">
              The companies related to us
            </h2>
            <p className="wf-body">
              Resin Rock is our sister company, and its lead system is the <a href="/resin-rock-case-study/">largest thing we show</a>. Resin Rubber, Glow
              Surfaces, Resin Rock Leads and Epitrite are related companies too. When our work for one of them appears on this site, we say so.
            </p>
          </div>
          <ul className="wf-rows pf-links">
            <li>
              <a href={blogAuthor.path}>
                {blogAuthor.name}, who writes our guides
              </a>
            </li>
            <li>
              <a href={aiSite.href} target="_blank" rel="noreferrer noopener">
                Our AI work, at wavefrontstudio.ai
              </a>
            </li>
            <li>
              <a href="/portfolio/">
                Work we have built
              </a>
            </li>
          </ul>
        </div>
      </section>

      <CtaBand />
    </Layout>
  )
}

/* ------------------------------------------------------------------ */
/* Portfolio                                                           */
/* ------------------------------------------------------------------ */

export function PortfolioPage() {
  return (
    <Layout
      className="pf-portfolio"
      seo={{
        title: 'Our Work: Websites and Lead Systems | Wavefront Studio',
        description:
          'Live websites, two apps and a lead routing system built by Wavefront Studio, with a case study on our sister company Resin Rock.',
        canonical: '/portfolio/',
      }}
    >
      <PageOpen {...pagePictures.portfolio} title="Work you can open right now">
        <p className="wf-lede">Everything here is live and we built it. Each website says how that company relates to us, and our apps are marked as apps.</p>
        <div className="wf-actions">
          <ActionLink href="#sites" cta="See the sites">See the work</ActionLink>
        </div>
      </PageOpen>

      <section className="wf-band is-white" id="sites" aria-label="Sites and apps we built">
        <div className="page-frame">
          <ul className="pf-wall">
            {ourSites.map((site, index) => (
              <li key={site.name}>
                <figure>
                  <img
                    className={index ? 'wf-glide' : undefined}
                    src={site.image}
                    srcSet={`${site.small} 720w, ${site.image} 1080w, ${site.large} 2160w`}
                    sizes={index ? '(max-width: 860px) calc(100vw - 36px), 46vw' : '(max-width: 860px) calc(100vw - 36px), (max-width: 1700px) 96vw, 1640px'}
                    width="1080"
                    height="675"
                    alt={site.alt}
                    decoding="async"
                    loading="lazy"
                  />
                  <figcaption>
                    <a href={site.href} data-cta={site.cta || `Open ${site.name}`} rel={site.href.startsWith('http') ? 'noopener' : undefined}>
                      {site.name}
                    </a>
                    <span>{site.tie}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wf-band is-ink" aria-labelledby="pf-rr">
        <div className="page-frame pf-feature">
          <div>
            <h2 className="wf-title" id="pf-rr">
              Resin Rock: many websites, one lead system
            </h2>
            <p className="wf-body">
              For our sister company we built a set of connected websites, their material calculators and the system that passes each homeowner to an
              installer nearby.
            </p>
            <ActionLink href="/resin-rock-case-study/" cta="Read the Resin Rock case study">
              Read the case study
            </ActionLink>
          </div>
          <PfShot
            name="rr-find"
            alt="The find an installer page on resinrock.com, with a driveway photo and the request form"
            sizes="(max-width: 860px) 100vw, 60vw"
          />
        </div>
      </section>

      {showElevated ? (
        <section className="wf-band is-white" aria-labelledby="pf-el">
          <div className="page-frame">
            <div className="wf-split">
              <h2 className="wf-title" id="pf-el">
                Elevated: one contractor, two trades
              </h2>
              <div>
                <p className="wf-body">A curbing site and a resin surfacing site for a business in Menasha, Wisconsin.</p>
                <a className="text-link" href="/elevated-case-study/">
                  Read the Elevated case study
                </a>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="wf-band is-mist" aria-labelledby="pf-sa">
        <div className="page-frame wf-split is-top">
          <PfShot name="sa-ar" alt="The Arabic version of the Resin Rock Saudi homepage" sizes="(max-width: 860px) 100vw, 700px" />
          <div>
            <h2 className="wf-title" id="pf-sa">
              English and Arabic for Saudi Arabia
            </h2>
            <p className="wf-body">
              For Resin Rock Saudi Arabia, a distributor of our sister company. Every page has a matching Arabic version that reads right to left, the major
              cities have their own pages, and we handle the technical SEO.
            </p>
            <a className="text-link" href="https://resinrocksaudi.com/" target="_blank" rel="noreferrer noopener">
              Visit resinrocksaudi.com
            </a>
          </div>
        </div>
      </section>

      <ConceptHomepages />

      <Testimonials />

      <CtaBand />
    </Layout>
  )
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export function ContactPage() {
  return (
    <Layout
      className="pf-contact"
      seo={{
        title: 'Contact Wavefront Studio in Sarasota | Call, Book or Write',
        description: `Book a 30 minute call, send a message or phone Wavefront Studio in Sarasota, Florida. ${promise.reply}`,
        canonical: '/contact/',
      }}
    >
      <PageOpen {...pagePictures.about} short title="Book a time or send a message">
        <p className="wf-lede">{promise.reply}</p>
        <div className="wf-actions">
          <ActionLink href={contact.booking} cta="Contact: book a call" target="_blank" rel="noreferrer noopener">
            Book a 30 minute call
          </ActionLink>
          <a className="text-link" href={contact.phoneHref}>
            Call {contact.phone}
          </a>
        </div>
      </PageOpen>

      <section className="wf-band is-tight is-paper">
        <div className="page-frame pf-ways">
          <div className="contact-form-shell">
            <EnquiryForm heading="Send a message" copy="A few lines about the business and what you need is enough to start." source="contact" />
          </div>
          <div>
            <BookingPanel place="contact" />
            <dl className="wf-rows pf-facts-list">
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={contact.phoneHref}>{contact.phone}</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={contact.emailHref}>{contact.email}</a>
                </dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>
                  <a href={contact.maps} target="_blank" rel="noreferrer noopener">
                    {contact.address}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>{contact.hours}</dd>
              </div>
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={contact.instagram} target="_blank" rel="noreferrer noopener">
                    {contact.instagramHandle}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <Testimonials />
    </Layout>
  )
}

/* ------------------------------------------------------------------ */
/* FAQs                                                                */
/* ------------------------------------------------------------------ */

export function FaqsPage() {
  const schema = pageGraph({
    '@type': 'FAQPage',
    '@id': `${siteOrigin}/faqs/#faq`,
    url: `${siteOrigin}/faqs/`,
    mainEntity: faqItems.map(([name, text]) => ({
      '@type': 'Question',
      name,
      acceptedAnswer: { '@type': 'Answer', text },
    })),
  })

  return (
    <Layout
      className="pf-faqs"
      seo={{
        title: 'Website and SEO Questions, Answered | Wavefront Studio',
        description: 'Answers to what people ask Wavefront Studio before a project starts: how long a website takes, platforms, support, chatbots, calculators and remote work.',
        canonical: '/faqs/',
        schema,
      }}
    >
      <PageOpen {...pagePictures.about} short title="Questions people ask before we start">
        <p className="wf-lede">
          Not here? Call <a href={contact.phoneHref}>{contact.phone}</a> or <a href="/contact/">send a message</a>.
        </p>
      </PageOpen>

      <FaqAccordion items={faqItems} heading={{ title: 'Before a project starts' }} />

      <CtaBand />
    </Layout>
  )
}

export { siteOrigin }
