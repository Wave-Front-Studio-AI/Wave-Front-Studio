// The blog's post page and the pieces the other blog pages share. This file must
// not import the post index: a post page downloads only its own module
// (BlogRoute.jsx), which already carries its related posts.
import Layout from '../components/Layout.jsx'
import { ActionLink } from '../components/ui.jsx'
import { Breadcrumbs } from '../components/shared.jsx'
import { blogAuthor, promise } from '../data/site.js'
import { blogTopics } from '../data/blogTopics.js'
import * as seoData from '../data/seo.js'

const { absoluteUrl, breadcrumbs, byOrganization, pageGraph, postShareImage } = seoData

export const authorPerson = seoData.authorPerson ?? {
  '@type': 'Person',
  '@id': `${absoluteUrl(blogAuthor.path)}#person`,
  name: blogAuthor.name,
  url: absoluteUrl(blogAuthor.path),
  worksFor: byOrganization,
}

export const topicBySlug = Object.fromEntries(blogTopics.map((topic) => [topic.slug, topic]))

export const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })

// The article body arrives as pre-cleaned HTML from the content pipeline, so it
// is inserted directly and styled by the .longform rules.
export function Prose({ html }) {
  return <div className="longform" dangerouslySetInnerHTML={{ __html: html }} />
}

export function Avatar({ large = false }) {
  const size = large ? 168 : 44
  const className = `bl-avatar${large ? ' is-large' : ''}`
  if (blogAuthor.photo) return <img className={className} src={blogAuthor.photo} alt="" width={size} height={size} />
  return (
    <span className={className} aria-hidden="true">
      {blogAuthor.name.split(' ').map((word) => word[0]).join('')}
    </span>
  )
}

export function Cover({ post, eager = false, className = '' }) {
  if (!post.image) return null
  // The cards are drawn motifs with no words in them, and the title is always
  // beside them, so they are decoration to a screen reader.
  return (
    <img
      className={`bl-cover ${className}`.trim()}
      src={post.image}
      alt=""
      width="1200"
      height="630"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

// A ruled list of posts: the blog's default way to show more than one.
export function PostRows({ items, level: Heading = 'h3', excerpts = true, covers = false, className = '' }) {
  return (
    <ul className={`wf-rows bl-rows ${className}`.trim()}>
      {items.map((post) => (
        <li key={post.slug}>
          <a className={covers && post.image ? 'has-cover' : ''} href={`/${post.slug}/`}>
            {covers ? <Cover post={post} /> : null}
            <span className="bl-row-text">
              <Heading>{post.title}</Heading>
              {excerpts ? <span className="bl-row-excerpt">{post.excerpt}</span> : null}
              <span className="bl-meta">
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <span>{post.minutes} min read</span>
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function ClosingBand({ title, copy }) {
  return (
    <section className="wf-band is-ink is-tight bl-closing">
      <div className="page-frame wf-split">
        <h2 className="wf-title">{title}</h2>
        <div>
          <p className="wf-lede">{copy}</p>
          <div className="wf-actions">
            <ActionLink href="/growth-audit/" tone="signal" cta="Blog: Growth Audit">Run my Growth Audit</ActionLink>
            <ActionLink href="/free-website-audit/" tone="outline" cta="Blog: teardown">Get a free teardown</ActionLink>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* One post                                                            */
/* ------------------------------------------------------------------ */

const ACTIONS = {
  audit: {
    title: 'See what a missed lead may be costing you',
    copy: 'The Growth Audit asks seven questions and shows an estimate built only from your own numbers, with the sums written out.',
    href: '/growth-audit/',
    label: 'Run my Growth Audit',
  },
  teardown: {
    title: 'Ask us to go through your own website',
    copy: `We send you what to fix first. ${promise.teardown}`,
    href: '/free-website-audit/',
    label: 'Get a free teardown',
  },
}

const actionFor = (topic) => (topic === 'marketing' || topic === 'answering-leads' ? ACTIONS.audit : ACTIONS.teardown)

// Cuts the body in two at the first section heading past one third of the way,
// so the action sits between sections and never inside one.
export function splitBody(html) {
  const open = '<div class="lf-article">'
  if (!html.startsWith(open)) return [html, '']
  const inner = html.slice(open.length, -'</div>'.length)
  const stop = inner.search(/<div class="lf-cta"|<aside class="lf-related"/)
  const headings = [...inner.matchAll(/<h2[ >]/g)].map((match) => match.index).filter((at) => at > 0 && (stop < 0 || at < stop))
  const at = headings.find((index) => index >= inner.length / 3) ?? headings.at(-1)
  if (!at) return [html, '']
  return [`${open}${inner.slice(0, at)}</div>`, `${open}${inner.slice(at)}</div>`]
}

export function BlogPost({ post }) {
  const topic = topicBySlug[post.topic]
  const canonical = `/${post.slug}/`
  const url = absoluteUrl(canonical)
  const modified = post.updated || post.date
  const topicPath = `/blog/${topic.slug}/`
  const trail = [['Home', '/'], ['Blog', '/blog/'], [topic.short, topicPath], [post.title, canonical]]
  const schema = pageGraph(
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: post.title,
      description: post.excerpt,
      datePublished: post.date,
      dateModified: modified,
      url,
      mainEntityOfPage: url,
      articleSection: topic.name,
      author: authorPerson,
      publisher: byOrganization,
      isPartOf: { '@id': `${absoluteUrl('/blog/')}#blog` },
      inLanguage: 'en-US',
      ...(post.image ? { image: absoluteUrl(post.image) } : {}),
    },
    breadcrumbs(trail),
  )
  const [before, after] = splitBody(post.content)
  const action = actionFor(post.topic)

  return (
    <Layout
      className="bl-page bl-post"
      seo={{
        title: post.seoTitle,
        description: post.seoDescription,
        canonical,
        schema,
        ogType: 'article',
        published: post.date,
        modified,
        image: post.draft ? null : postShareImage(post),
      }}
    >
      {post.draft ? (
        <p className="bl-draft">
          <strong>Draft waiting for approval.</strong> Only preview copies of the site show this page. It is not published and search engines are told to skip it.
        </p>
      ) : null}

      <header className="wf-band is-ink bl-head">
        <div className="page-frame">
          <Breadcrumbs trail={trail} />
          <h1>{post.title}</h1>
          <div className={`bl-head-grid${post.image ? '' : ' is-text'}`}>
            <div>
              <p className="wf-lede">{post.excerpt}</p>
              <div className="bl-byline">
                <Avatar />
                <p>
                  <span>
                    By <a href={blogAuthor.path} rel="author">{blogAuthor.name}</a>
                  </span>
                  <span className="bl-meta">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                    {post.updated ? <span>Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></span> : null}
                    <span>{post.minutes} min read</span>
                    <a href={topicPath}>{topic.short}</a>
                  </span>
                </p>
              </div>
            </div>
            <Cover post={post} eager />
          </div>
        </div>
      </header>

      <div className="wf-band is-white is-tight bl-read">
        <div className="page-frame bl-read-grid">
          <aside className="bl-rail" aria-label="About this article">
            {post.toc.length ? (
              <nav aria-labelledby="bl-contents">
                <h2 id="bl-contents">In this article</h2>
                <ul>
                  {post.toc.map(([id, text]) => (
                    <li key={id}><a href={`#${id}`}>{text}</a></li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <p>
              Filed under <a href={topicPath}>{topic.name}</a>
            </p>
          </aside>

          <article className="bl-article">
            <Prose html={before} />
            <div className="bl-action">
              <div>
                <p className="bl-action-title">{action.title}</p>
                <p>{action.copy}</p>
              </div>
              <ActionLink href={action.href} tone="signal" cta={`Post: ${action.label}`}>{action.label}</ActionLink>
            </div>
            {after ? <Prose html={after} /> : null}
            {post.sources.length ? (
              <section className="bl-sources" aria-labelledby="bl-sources">
                <h2 id="bl-sources">Sources</h2>
                <ul>
                  {post.sources.map((source) => (
                    <li key={source.url}><a href={source.url}>{source.title}</a></li>
                  ))}
                </ul>
              </section>
            ) : null}
          </article>
        </div>
      </div>

      {post.related.length ? (
        <section className="wf-band is-mist is-tight bl-related">
          <div className="page-frame">
            <div className="bl-band-head">
              <h2 className="wf-subtitle">Read next</h2>
              <a href={topicPath}>All articles on {topic.short.toLowerCase()}</a>
            </div>
            <PostRows items={post.related} covers />
          </div>
        </section>
      ) : null}
    </Layout>
  )
}
