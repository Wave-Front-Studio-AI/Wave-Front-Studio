// The blog's topics. Kept to names and addresses because routes.js reads this on
// every page; which post belongs to which topic is in src/data/blogPostTopics.js.
export const blogTopics = [
  { slug: 'websites', name: 'Websites that win work', short: 'Websites' },
  { slug: 'getting-found', name: 'Getting found on Google and AI search', short: 'Getting found' },
  { slug: 'answering-leads', name: 'Answering and following up leads', short: 'Answering leads' },
  { slug: 'marketing', name: 'Marketing you can measure', short: 'Marketing' },
]

// Unpublished drafts that a preview build also serves, for reading before
// approval (scripts/split-posts.mjs). Vite bakes the list into the bundles; in
// Node, scripts/build.mjs passes it through DRAFT_SLUGS. Empty in production.
/* global __DRAFT_SLUGS__ */
export const draftSlugs =
  typeof __DRAFT_SLUGS__ === 'object' ? __DRAFT_SLUGS__ : JSON.parse(globalThis.process?.env?.DRAFT_SLUGS || '[]')
