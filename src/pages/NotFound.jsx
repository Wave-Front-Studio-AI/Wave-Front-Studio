import Layout from '../components/Layout.jsx'
import PageOpen from '../components/PageOpen.jsx'
import { contact, primaryNav } from '../data/site.js'

export default function NotFound() {
  return (
    <Layout className="notfound-page" seo={{ title: 'Page not found | Wavefront Studio', description: 'That page could not be found.' }}>
      <PageOpen title="That page has moved on">
        <p className="wf-lede">The link is broken or the page no longer exists. Start again from the homepage, call us, or pick a page below.</p>
        <div className="wf-actions">
          <a className="kinetic-button group" href="/">
            <span>Go to the homepage</span>
          </a>
          <a className="text-link" href={contact.phoneHref}>
            Or call {contact.phone}
          </a>
        </div>
      </PageOpen>

      <section className="chapter">
        <div className="page-frame">
          <div className="related-links">
            {primaryNav.flatMap((item) => [
              ...(item.href ? [[item.label, item.href]] : []),
              ...(item.children || []),
              ...(item.secondary?.links || []),
            ]).map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  )
}
