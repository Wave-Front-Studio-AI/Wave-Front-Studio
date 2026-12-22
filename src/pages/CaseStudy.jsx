import Layout from '../components/Layout.jsx'
import { Breadcrumbs, CtaBand, SectionHeading } from '../components/shared.jsx'
import { caseStudy } from '../data/caseStudy.js'
import { sizeOf } from '../data/imageSizes.js'

// A draft: see the TODO at the top of src/data/caseStudy.js. The route is noindex and
// no menu or page links to it yet.
export default function CaseStudy() {
  const trail = [['Home', '/'], ['Portfolio', '/portfolio/'], ['Resin Rock network', caseStudy.path]]
  return (
    <Layout className="case-study" seo={{ title: caseStudy.metaTitle, description: caseStudy.metaDescription, canonical: caseStudy.path }}>
      <section className="offer-hero">
        <div className="page-frame">
          <div>
            <Breadcrumbs trail={trail} />
            <h1>{caseStudy.h1}</h1>
            <p>{caseStudy.lede}</p>
          </div>
        </div>
      </section>

      {caseStudy.parts
        .filter((part) => part.project)
        .map(({ key, title, project }) => {
          return (
            <section className="chapter" key={key}>
              <div className="page-frame">
                <SectionHeading title={title} copy={project.portfolio} />
                <figure className="case-figure">
                  <img src={project.image} alt={project.alt} loading="lazy" {...sizeOf(project.image)} />
                  <figcaption>
                    <a href={project.href} target="_blank" rel="noreferrer noopener">
                      {project.client}
                    </a>
                  </figcaption>
                </figure>
              </div>
            </section>
          )
        })}

      <CtaBand
        title="Want a setup like this for your business?"
        copy="Start with the free website audit. We tell you what is leaking, and what we would build."
        label="Get the free audit"
        href="/free-website-audit/"
      />
    </Layout>
  )
}
