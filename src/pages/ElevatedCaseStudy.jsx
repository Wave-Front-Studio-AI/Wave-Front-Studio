import Layout from '../components/Layout.jsx'
import PfShot from '../components/PfShot.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { Breadcrumbs, CtaBand } from '../components/shared.jsx'
import { elevatedCaseStudy as study } from '../data/elevatedCaseStudy.js'
import { sizeOf } from '../data/imageSizes.js'

export default function ElevatedCaseStudy() {
  const trail = [['Home', '/'], ['Portfolio', '/portfolio/'], ['Elevated', study.path]]
  return (
    <Layout className="pf-elevated" seo={{ title: study.metaTitle, description: study.metaDescription, canonical: study.path }}>
      <section className="wf-band is-tight is-paper pf-hero">
        <div className="page-frame">
          <Breadcrumbs trail={trail} />
          <h1 className="wf-display pf-display-small">Two trades, two websites</h1>
          <p className="wf-lede">
            One contractor in Menasha, Wisconsin pours landscape curbing and installs resin surfaces. Each trade has its own customers and questions, so we built
            each one its own site.
          </p>
        </div>
      </section>

      <section className="wf-band is-white">
        <div className="page-frame pf-pair">
          {study.sites.map((site) => (
            <article key={site.key} aria-labelledby={`pf-${site.key}`}>
              <div className="pf-devices">
                <PfShot name={site.shot} alt={site.alt} sizes="(max-width: 860px) 100vw, 580px" />
                <img
                  className="pf-device-phone"
                  src={`/images/work/${site.phone}.webp`}
                  alt={`${site.name} on a phone`}
                  loading="lazy"
                  {...sizeOf(`/images/work/${site.phone}.webp`)}
                />
              </div>
              <h2 className="wf-subtitle" id={`pf-${site.key}`}>
                {site.name}
              </h2>
              <p className="pf-trade">{site.trade}</p>
              <p className="wf-answer">{site.job}</p>
              <ul className="wf-rows">
                {site.built.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <a className="text-link" href={site.href} target="_blank" rel="noreferrer noopener">
                Visit {site.domain} <ArrowIcon />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="wf-band is-ink" aria-labelledby="pf-details-title">
        <div className="page-frame">
          <h2 className="wf-title" id="pf-details-title">
            Two details worth opening
          </h2>
          <div className="pf-details">
            {study.details.map((item) => (
              <div className="wf-split" key={item.shot}>
                <PfShot name={item.shot} alt={item.alt} sizes="(max-width: 860px) 100vw, 700px" />
                <div>
                  <h3 className="wf-subtitle">{item.title}</h3>
                  <p className="wf-body">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Does your website show the work?" copy="Run the Growth Audit and see which step is losing you jobs." />
    </Layout>
  )
}
