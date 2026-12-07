import Layout from '../components/Layout.jsx'
import { ArrowIcon } from '../components/Icons.jsx'
import { Breadcrumbs, CtaBand, SectionHeading } from '../components/shared.jsx'
import { posts } from '../data/generated/posts.js'
import { blogAuthor } from '../data/site.js'
import {
  absoluteUrl,
  blogSeo,
  breadcrumbs,
  byOrganization,
  pageGraph,
  postSeoDescriptions,
  postSeoTitles,
  postShareImage,
  withBrand,
} from '../data/seo.js'

const formatDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })

// The article body arrives as pre-cleaned HTML from the content pipeline, so it
// is inserted directly and styled by the .longform rules.
export function Prose({ html }) {
  return <div className="longform" dangerouslySetInnerHTML={{ __html: html }} />
}

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export function BlogIndex() {
  const newest = posts.reduce((latest, post) => (post.date > latest ? post.date : latest), '')
  const schema = pageGraph(
    {
      '@type': 'Blog',
      '@id': `${absoluteUrl('/blog/')}#blog`,
      url: absoluteUrl('/blog/'),
      name: 'Wavefront Studio Blog',
      description: blogSeo.description,
      publisher: byOrganization,
      inLanguage: 'en-US',
      blogPost: posts.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        url: absoluteUrl(`/${post.slug}/`),
        datePublished: post.date,
      })),
    },
  )

  return (
    <Layout
      className="blog-index"
      seo={{ ...blogSeo, canonical: '/blog/', schema, modified: newest }}
    >
      <section className="page-hero">
        <div className="page-frame">
          <h1>Blog</h1>
        </div>
      </section>

      <section className="chapter">
        <div className="page-frame">
          <div className="post-list">
            {posts.map((post, index) => (
              <article key={post.slug} className="post-row">
                <a href={`/${post.slug}/`}>
                  {post.image ? (
                    <img
                      className="post-row-image"
                      src={post.image}
                      alt={`Cover graphic for ${post.title}`}
                      width="1200"
                      height="630"
                      loading={index < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  ) : null}
                  <div className="post-row-body">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                    <h2>{post.title}</h2>
                    <p>{post.excerpt}</p>
                    <span className="text-link">
                      Read the article <ArrowIcon />
                    </span>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Rather talk than read?"
        copy="Tell us what is slowing your business down and we will tell you what we would fix first."
        label="Contact Us"
      />
    </Layout>
  )
}

export function BlogPost({ post }) {
  // The next three in the list, wrapping round, so every post is linked from three others.
  const at = posts.findIndex((item) => item.slug === post.slug)
  const others = [1, 2, 3]
    .map((step) => posts[(at + step) % posts.length])
    .filter((item) => item.slug !== post.slug)
  const canonical = `/${post.slug}/`
  const url = absoluteUrl(canonical)
  const modified = post.updated || post.date
  const trail = [['Home', '/'], ['Blog', '/blog/'], [post.title, canonical]]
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
      author: { '@type': 'Person', name: blogAuthor.name, worksFor: byOrganization },
      publisher: byOrganization,
      isPartOf: { '@id': `${absoluteUrl('/blog/')}#blog` },
      inLanguage: 'en-US',
      ...(post.image ? { image: absoluteUrl(post.image) } : {}),
    },
    breadcrumbs(trail),
  )

  return (
    <Layout
      className="blog-post"
      seo={{
        title: postSeoTitles[post.slug] ? withBrand(postSeoTitles[post.slug]) : withBrand(post.title),
        description: postSeoDescriptions[post.slug] || post.excerpt,
        canonical,
        schema,
        ogType: 'article',
        published: post.date,
        modified,
        image: postShareImage(post),
      }}
    >
      <section className="article-hero">
        <div className="page-frame">
          <Breadcrumbs trail={trail} />
          <p className="article-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>
              By {blogAuthor.name}, {blogAuthor.role}
            </span>
          </p>
          <h1>{post.title}</h1>
          <p>{post.excerpt}</p>
          {post.image ? (
            // Below the title rather than behind it: the cards vary in contrast,
            // and text over them would be a legibility gamble on every post.
            <img
              className="article-banner"
              src={post.image}
              alt={`Cover graphic for ${post.title}`}
              width="1200"
              height="630"
              loading="eager"
              decoding="async"
            />
          ) : null}
        </div>
      </section>

      <article className="article-body">
        <div className="page-frame">
          <Prose html={post.content} />
        </div>
      </article>

      {others.length ? (
        <section className="chapter related-chapter">
          <div className="page-frame">
            <SectionHeading title="More from the blog." />
            <div className="post-cards">
              {others.map((item) => (
                <a key={item.slug} href={`/${item.slug}/`}>
                  <time dateTime={item.date}>{formatDate(item.date)}</time>
                  <strong>{item.title}</strong>
                  <span className="text-link">
                    Read <ArrowIcon />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CtaBand
        title="Want this done for your business?"
        copy="Tell us your goals, and we’ll handle the rest."
        label="Start Your Project"
      />
    </Layout>
  )
}
