import Layout from '../components/Layout.jsx'
import { Breadcrumbs, CtaBand } from '../components/shared.jsx'
import { Actions, Links } from './ServicePage.jsx'
import { comparePage as page } from '../data/comparePage.js'
import { breadcrumbs, pageGraph, webPage } from '../data/seo.js'

const trail = [['Home', '/'], ['Services', '/services/'], ['Builder, freelancer or agency', page.path]]

export default function ComparePage() {
  const schema = pageGraph(
    webPage({ path: page.path, name: page.h1, description: page.metaDescription, dateModified: page.updated }),
    breadcrumbs(trail),
  )

  return (
    <Layout className="sp-page compare-page" seo={{ title: page.metaTitle, description: page.metaDescription, canonical: page.path, schema, modified: page.updated }}>
      <section className="wf-band is-tight is-paper sp-hero">
        <div className="page-frame">
          <Breadcrumbs trail={trail} />
          <h1 className="sp-h1">{page.h1}</h1>
          <p className="wf-answer">{page.answer}</p>
          <Actions />
          <p className="wf-note">Updated {page.updatedLabel}. We are one of the three options below, so check what we say against your own quotes.</p>
        </div>
      </section>

      <section className="wf-band is-white">
        <div className="page-frame">
          <div className="sp-head"><h2 className="wf-title">Side by side</h2><p className="wf-note sp-swipe">Swipe the table sideways to see all three.</p></div>
          <div className="sp-scroll" role="region" aria-label="Comparison table, scrolls sideways on small screens" tabIndex={0}>
            <table className="sp-table">
              <caption className="sr-only">Website builder, freelancer and agency compared</caption>
              <thead>
                <tr>
                  <td />
                  {page.columns.map((column) => <th key={column} scope="col">{column}</th>)}
                </tr>
              </thead>
              <tbody>
                {page.rows.map(([label, ...cells]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {cells.map((cell, index) => <td key={page.columns[index]}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="wf-band is-mist">
        <div className="page-frame">
          <div className="sp-head"><h2 className="wf-title">A short way to decide</h2></div>
          <ul className="wf-rows sp-rows">
            {page.options.map((option) => (
              <li key={option.title}>
                <h3>{option.title}</h3>
                <ul className="sp-bullets">{option.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wf-band is-ink">
        <div className="page-frame sp-two">
          <h2 className="wf-title">{page.notUs.title}</h2>
          <ul className="sp-bullets">{page.notUs.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      <section className="wf-band is-paper">
        <div className="page-frame sp-two">
          <div>
            <h2 className="wf-subtitle">{page.builders.title}</h2>
            <p className="wf-body sp-gap">{page.builders.squarespace} <a className="sp-link" href={page.builders.squarespaceHref} target="_blank" rel="noreferrer noopener">Squarespace pricing</a></p>
            <p className="wf-body sp-gap">{page.builders.wix} <a className="sp-link" href={page.builders.wixHref} target="_blank" rel="noreferrer noopener">Wix plans</a></p>
            <p className="wf-note">{page.builders.note}</p>
          </div>
          <div>
            <h2 className="wf-subtitle">{page.ask.title}</h2>
            <ul className="sp-bullets">{page.ask.items.map((item) => <li key={item}>{item}</li>)}</ul>
            <Links links={[['Our full prices', '/website-design-cost/'], ['Website design and build', '/web-development/'], ['Why cheap design can cost more', '/why-cheap-design-costs-more/'], ['Web design in Sarasota', '/web-design-sarasota-fl/']]} />
          </div>
        </div>
      </section>

      <CtaBand
        title="Still not sure which you need?"
        copy="The free Growth Audit shows where your business is losing inquiries. If a builder would fix it, we will say so."
        label="Run my Growth Audit"
        href="/growth-audit/"
        secondary={['Get a free teardown', '/free-website-audit/']}
      />
    </Layout>
  )
}
