import { useEffect } from 'react'
import Navigation from './Navigation.jsx'
import StudioHeader from './StudioHeader.jsx'
import SiteFooter from './SiteFooter.jsx'
import SitePopups from './SitePopups.jsx'
import { siteOrigin } from '../data/site.js'
import { pageGraph, webPage } from '../data/seo.js'
import { ssrSeo } from '../routeContext.js'

function upsertMeta(selector, create) {
  let node = document.head.querySelector(selector)
  if (!node) {
    node = create()
    document.head.appendChild(node)
  }
  return node
}

// Keeps the document head in step with the client-side route. The build step
// writes the same values statically so crawlers see them without running JS.
export function useSeo({ title, description, canonical, schema }) {
  useEffect(() => {
    if (title) document.title = title

    if (description) {
      const meta = upsertMeta('meta[name="description"]', () => {
        const el = document.createElement('meta')
        el.setAttribute('name', 'description')
        return el
      })
      meta.setAttribute('content', description)
    }

    if (canonical) {
      const link = upsertMeta('link[rel="canonical"]', () => {
        const el = document.createElement('link')
        el.setAttribute('rel', 'canonical')
        return el
      })
      link.setAttribute('href', `${siteOrigin}${canonical}`)
    }

    // The prerendered page already carries this script under the same id, so it
    // is updated in place. Appending a second copy would hand search engines
    // two identical blocks, which Search Console reports as duplicate FAQPage.
    let script = document.getElementById('route-jsonld')
    if (schema) {
      if (!script) {
        script = document.createElement('script')
        script.id = 'route-jsonld'
        script.type = 'application/ld+json'
        document.head.appendChild(script)
      }
      const text = JSON.stringify(schema).replace(/</g, '\\u003c')
      if (script.textContent !== text) script.textContent = text
    } else {
      script?.remove()
    }
  }, [title, description, canonical, schema])
}

// look="film" is the dark, full-screen look the owner picked on December 29, 2026
// (DESIGN.md). The home page has it first. When the other pages move over, it
// becomes the only look, and Navigation.jsx and this switch go.
export default function Layout({ children, className = '', look = '', seo = {} }) {
  // A page without structured data of its own still describes itself as a page
  // of this site, so every URL carries the business entity.
  const page = seo.schema !== undefined || !seo.canonical
    ? seo
    : { ...seo, schema: pageGraph(webPage({ path: seo.canonical, name: seo.title, description: seo.description })) }

  // Server render only: hand the values to the prerenderer, which writes them
  // into the static <head>. In the browser useSeo does the same job via effects.
  if (typeof window === 'undefined') ssrSeo.current = page
  useSeo(page)
  const film = look === 'film'
  return (
    <div className={film ? 'look-film' : undefined}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {film ? <StudioHeader /> : <Navigation />}
      <main className={`site-main ${className}`} id="main">
        {children}
      </main>
      <SiteFooter />
      <SitePopups />
    </div>
  )
}
