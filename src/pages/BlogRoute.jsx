import { lazy } from 'react'

// The hubs (blog index, topics, author) read the light index of every post; a
// post page loads one module holding that post alone. Both are written from
// posts.js by scripts/split-posts.mjs.
const BlogIndex = lazy(() => import('./BlogHubs.jsx').then((module) => ({ default: module.BlogIndex })))
const BlogTopic = lazy(() => import('./BlogHubs.jsx').then((module) => ({ default: module.BlogTopic })))
const AuthorPage = lazy(() => import('./AuthorPage.jsx'))

const loaders = import.meta.glob('../data/generated/split/posts/*.js', { import: 'default' })
const pages = new Map()

// One lazy component per post. The server render waits for it, and the browser
// keeps the prerendered article on screen until its module has arrived.
function postPage(slug) {
  if (!pages.has(slug)) {
    pages.set(slug, lazy(async () => {
      const [{ BlogPost }, post] = await Promise.all([
        import('./Longform.jsx'),
        loaders[`../data/generated/split/posts/${slug}.js`](),
      ])
      return { default: () => <BlogPost post={post} /> }
    }))
  }
  return pages.get(slug)
}

export default function BlogRoute({ kind, slug }) {
  if (kind === 'blog') return <BlogIndex />
  if (kind === 'blog-topic') return <BlogTopic slug={slug} />
  if (kind === 'author') return <AuthorPage />
  const Post = postPage(slug)
  return <Post />
}
