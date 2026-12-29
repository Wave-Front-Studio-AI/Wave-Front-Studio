// The author page. Only facts that can be stood behind go here: no biography,
// no years, no qualifications.
import Layout from '../components/Layout.jsx'
import { Breadcrumbs } from '../components/shared.jsx'
import { blogAuthor } from '../data/site.js'
import { postIndex } from '../data/generated/split/index.js'
import { breadcrumbs, pageGraph, webPage, withBrand } from '../data/seo.js'
import { Archive } from './BlogHubs.jsx'
import { Avatar, ClosingBand, authorPerson } from './Longform.jsx'

export default function AuthorPage() {
  const path = blogAuthor.path
  const trail = [['Home', '/'], ['Blog', '/blog/'], [blogAuthor.name, path]]
  const title = withBrand(`${blogAuthor.name}, blog author`)
  const description = `${blogAuthor.name} writes the Wavefront Studio blog in Sarasota, Florida, and builds websites and lead systems. Every article is listed here.`
  const schema = pageGraph(
    webPage({ type: 'ProfilePage', path, name: blogAuthor.name, description, mainEntity: { '@id': authorPerson['@id'] } }),
    authorPerson,
    breadcrumbs(trail),
  )

  return (
    <Layout className="bl-page bl-author" seo={{ title, description, canonical: path, schema }}>
      <header className="wf-band is-hero is-paper bl-head">
        <div className="page-frame">
          <Breadcrumbs trail={trail} />
          <div className="bl-profile">
            <Avatar large />
            <div>
              <h1>{blogAuthor.name}</h1>
              <p className="wf-lede">
                Writes the Wavefront Studio blog and works at the studio in Sarasota, Florida, building websites and the lead systems behind them.
              </p>
              <p className="wf-body">
                That work includes the sites and lead system for Resin Rock, our sister company. You can <a href="/portfolio/">see the studio’s work</a> or <a href="/contact/">send a question to the studio</a>.
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="wf-band is-white is-tight">
        <div className="page-frame">
          <div className="bl-band-head">
            <h2 className="wf-subtitle">{postIndex.length} articles by {blogAuthor.name}</h2>
            <a href="/blog/">Go to the blog</a>
          </div>
          <Archive posts={postIndex} />
        </div>
      </section>

      <ClosingBand
        title="Rather see where you stand?"
        copy="Seven questions about how leads reach you, then an estimate from your own numbers."
      />
    </Layout>
  )
}
