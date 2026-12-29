// The blog index and the four topic pages.
import Layout from '../components/Layout.jsx'
import { Breadcrumbs } from '../components/shared.jsx'
import { blogTopics } from '../data/blogTopics.js'
import { postIndex } from '../data/generated/split/index.js'
import { absoluteUrl, blogSeo, breadcrumbs, byOrganization, pageGraph, webPage, withBrand } from '../data/seo.js'
import { ClosingBand, Cover, PostRows, formatDate, topicBySlug } from './Longform.jsx'

const inTopic = (slug) => postIndex.filter((post) => post.topic === slug)

// Every post as a plain titled link under its topic, so all of them are linked
// from one page and can be scanned by eye.
export function Archive({ posts, level: Heading = 'h3' }) {
  return (
    <div className="bl-archive">
      {blogTopics.map((topic) => {
        const items = posts.filter((post) => post.topic === topic.slug)
        if (!items.length) return null
        return (
          <section key={topic.slug} aria-labelledby={`bl-archive-${topic.slug}`}>
            <Heading id={`bl-archive-${topic.slug}`}>
              <a href={`/blog/${topic.slug}/`}>{topic.name}</a>
            </Heading>
            <ul>
              {items.map((post) => (
                <li key={post.slug}><a href={`/${post.slug}/`}>{post.title}</a></li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

const itemList = (posts) => ({
  '@type': 'ItemList',
  itemListElement: posts.map((post, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: post.title,
    url: absoluteUrl(`/${post.slug}/`),
  })),
})

/* ------------------------------------------------------------------ */
/* Index                                                               */
/* ------------------------------------------------------------------ */

const TOPIC_LINES = {
  websites: 'Your site gets visits and the phone stays quiet.',
  'getting-found': 'People nearby search for your work and find someone else.',
  'answering-leads': 'Inquiries arrive while you are on the job.',
  marketing: 'Money goes out every month and you cannot say what it brought in.',
}

export function BlogIndex() {
  const [lead, ...rest] = postIndex
  const latest = rest.slice(0, 8)
  const newest = postIndex.reduce((date, post) => ((post.updated || post.date) > date ? post.updated || post.date : date), '')
  const schema = pageGraph(
    {
      '@type': 'Blog',
      '@id': `${absoluteUrl('/blog/')}#blog`,
      url: absoluteUrl('/blog/'),
      name: 'Wavefront Studio Blog',
      description: blogSeo.description,
      publisher: byOrganization,
      inLanguage: 'en-US',
      blogPost: postIndex.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        url: absoluteUrl(`/${post.slug}/`),
        datePublished: post.date,
      })),
    },
    breadcrumbs([['Home', '/'], ['Blog', '/blog/']]),
  )

  return (
    <Layout className="bl-page bl-index" seo={{ ...blogSeo, canonical: '/blog/', schema, modified: newest }}>
      <section className="wf-band is-paper is-tight bl-front">
        <div className="page-frame">
          <div className="wf-split">
            <h1 className="wf-title">Fix the leak between a search and a booked job</h1>
            <p className="wf-lede">
              Plain advice from our Sarasota studio for roofers, pavers, HVAC shops and other local businesses: what to fix on your website, your Google listing and your follow-up, and in what order.
            </p>
          </div>

          <article className="bl-lead">
            <a href={`/${lead.slug}/`}>
              <Cover post={lead} eager />
              <span className="bl-lead-text">
                <span className="bl-meta">
                  <time dateTime={lead.date}>{formatDate(lead.date)}</time>
                  <span>{lead.minutes} min read</span>
                  <span>{topicBySlug[lead.topic].short}</span>
                </span>
                <h2>{lead.title}</h2>
                <span className="bl-row-excerpt">{lead.excerpt}</span>
                <span className="bl-more">Read the newest article</span>
              </span>
            </a>
          </article>
        </div>
      </section>

      <section className="wf-band is-ink is-tight">
        <div className="page-frame bl-topics">
          <h2 className="wf-title">Start with the problem you have</h2>
          <ul className="wf-rows">
            {blogTopics.map((topic) => (
              <li key={topic.slug}>
                <a href={`/blog/${topic.slug}/`}>
                  <span className="bl-topic-line">{TOPIC_LINES[topic.slug]}</span>
                  <span className="bl-topic-name">
                    {topic.name}, {inTopic(topic.slug).length} articles
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wf-band is-white is-tight">
        <div className="page-frame">
          <div className="bl-band-head">
            <h2 className="wf-subtitle">Recently published</h2>
            <a href="#every-article">See every article</a>
          </div>
          <PostRows items={latest} covers className="is-two" />
        </div>
      </section>

      <section className="wf-band is-paper is-tight" id="every-article">
        <div className="page-frame">
          <div className="bl-band-head">
            <h2 className="wf-subtitle">Every article, by topic</h2>
            <a href="/rss.xml">Follow by RSS</a>
          </div>
          <Archive posts={postIndex} />
        </div>
      </section>

      <ClosingBand
        title="Find your own weak spot first"
        copy="Seven questions about how leads reach you. You see an estimate from your own numbers before we ask who you are."
      />
    </Layout>
  )
}

/* ------------------------------------------------------------------ */
/* Topic pages                                                         */
/* ------------------------------------------------------------------ */

// Each introduction answers the topic's question first, then points to the
// service that does the work and to the Growth Audit.
export const TOPICS = {
  websites: {
    seoTitle: 'Small Business Website Advice for Local Service Firms',
    description: 'What a local service business website has to do, what to fix first, and how to check your own site on a phone before paying anyone.',
    answer: 'A website wins work when a stranger on a phone can tell within seconds what you do, where you do it and how to reach you, and then reaches you without a fight.',
    body: (
      <>
        Start there before you think about a redesign. Open your own site on your phone and try to call yourself. Send your own quote form and time how long it takes to arrive. Those two tests find more lost jobs than a new color scheme will. The articles below cover pages, speed, forms, hosting and ownership, with checks you can run yourself. When the fix is bigger than an evening, see <a href="/web-development/">how we build websites</a>. If you are unsure whether the site is the weak spot at all, <a href="/growth-audit/">run the Growth Audit</a> first.
      </>
    ),
  },
  'getting-found': {
    seoTitle: 'Getting Found on Google and AI Search: Local Guides',
    description: 'How local businesses get found on Google Search, Google Maps and AI answers: listings, reviews, pages and the checks that come first.',
    answer: 'Local customers find you when Google can read your pages, your business profile matches them, and recent reviews from real customers back both up.',
    body: (
      <>
        Fix those in that order. A new page nobody can index will not rank however well it is written, and a profile with an old phone number sends calls nowhere. AI answer tools read much of the same public information, so the same housekeeping helps there too. Nobody can promise you a position, and you should walk away from anyone who does. The articles below explain what you can check for free. For hands-on help, see our <a href="/seo-service/">search engine optimization service</a>. To see how much being found would matter to your numbers, <a href="/growth-audit/">run the Growth Audit</a>.
      </>
    ),
  },
  'answering-leads': {
    seoTitle: 'Lead Follow-Up Advice for Local Service Businesses',
    description: 'How to answer calls, forms and messages quickly when you are on the job: what to automate, what stays human and the consent rules to check.',
    answer: 'Answer every inquiry quickly, tell the person what happens next, and write it down somewhere you will look tomorrow.',
    body: (
      <>
        Most missed work is not a marketing problem. The call came while you were on a roof, the form went to an inbox nobody opens, or the second follow-up never happened. You can close much of that gap with habits that cost nothing, and software can cover nights and weekends. Automated texts and calls come with consent rules, so read those before switching anything on. See our <a href="/lead-capture/">lead capture systems</a> for the version we build, or <a href="/growth-audit/">run the Growth Audit</a> to estimate what slow replies may be costing you.
      </>
    ),
  },
  marketing: {
    seoTitle: 'Marketing You Can Measure for Local Businesses',
    description: 'Set a marketing budget from what a customer is worth, track where inquiries come from, and read a monthly report that shows leads.',
    answer: 'Measure marketing by the inquiries and booked jobs it produces, and set the budget from what a customer is worth to you.',
    body: (
      <>
        Views, likes and impressions can help explain a result, but they are not the result. Keep one list of inquiries with a column for where each person heard of you. After a few months you will know which spend to keep and which to stop, without buying any software. The articles below cover budgets, ads, social posts, email and the reports you should expect from anyone you pay. When you want a partner for it, see <a href="/digital-marketing/">our digital marketing work</a>: website, marketing and follow-up run together. Or <a href="/growth-audit/">run the Growth Audit</a> for a starting estimate.
      </>
    ),
  },
}

export function BlogTopic({ slug }) {
  const topic = topicBySlug[slug]
  const copy = TOPICS[slug]
  const [first, ...rest] = inTopic(slug)
  const path = `/blog/${slug}/`
  const trail = [['Home', '/'], ['Blog', '/blog/'], [topic.short, path]]
  const posts = inTopic(slug)
  const title = withBrand(copy.seoTitle)
  const schema = pageGraph(
    webPage({
      type: 'CollectionPage',
      path,
      name: topic.name,
      description: copy.description,
      mainEntity: itemList(posts),
    }),
    breadcrumbs(trail),
  )

  return (
    <Layout className="bl-page bl-topic" seo={{ title, description: copy.description, canonical: path, schema }}>
      <header className="wf-band is-ink is-tight bl-head">
        <div className="page-frame">
          <Breadcrumbs trail={trail} />
          <h1>{topic.name}</h1>
          <div className="bl-intro">
            <div>
              <p className="bl-answer">{copy.answer}</p>
              <p className="wf-body">{copy.body}</p>
            </div>
            <nav aria-labelledby="bl-other-topics">
              <h2 id="bl-other-topics">Other topics</h2>
              <ul className="wf-rows">
                {blogTopics.filter((other) => other.slug !== slug).map((other) => (
                  <li key={other.slug}><a href={`/blog/${other.slug}/`}>{other.name}</a></li>
                ))}
                <li><a href="/blog/">All of the blog</a></li>
              </ul>
            </nav>
          </div>
        </div>
      </header>

      {first ? (
        <section className="wf-band is-white is-tight">
          <div className="page-frame">
            <h2 className="wf-subtitle">{posts.length} articles, newest first</h2>
            <article className="bl-lead is-second">
              <a href={`/${first.slug}/`}>
                <Cover post={first} eager />
                <span className="bl-lead-text">
                  <span className="bl-meta">
                    <time dateTime={first.date}>{formatDate(first.date)}</time>
                    <span>{first.minutes} min read</span>
                  </span>
                  <h3>{first.title}</h3>
                  <span className="bl-row-excerpt">{first.excerpt}</span>
                </span>
              </a>
            </article>
            <PostRows items={rest} className="is-two" />
          </div>
        </section>
      ) : null}

      <ClosingBand
        title="Find out which fix comes first"
        copy="The Growth Audit works from your own numbers. A teardown is us looking at your actual website."
      />
    </Layout>
  )
}
