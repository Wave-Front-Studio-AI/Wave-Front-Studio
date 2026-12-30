import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { endedOffers, routes, staticPages } from '../src/routes.js'
import { contact, siteOrigin } from '../src/data/site.js'
import { waitingPictures, waitingVideos } from '../src/lib/pending.js'
import { services } from '../src/data/services.js'
import { postIndex as posts } from '../src/data/generated/split/index.js'
import { blogSeo, organization, postShareImage } from '../src/data/seo.js'

// A post is never live before its date: a future date would show on the page,
// in the feed and in the sitemap. blog-agent/publish-post.mjs holds such drafts
// back; this catches one added by hand.
const buildDate = process.env.BUILD_DATE || new Date().toISOString().slice(0, 10)
const early = posts.filter((post) => post.date > buildDate)
if (early.length) {
  throw new Error(`Posts dated after the build date ${buildDate}: ${early.map((post) => `${post.slug} (${post.date})`).join(', ')}`)
}

const root = resolve(import.meta.dirname, '..')
const dist = resolve(root, 'dist')
const ssrEntry = pathToFileURL(resolve(root, 'dist-ssr/entry-server.js')).href

const { render } = await import(ssrEntry)

// Content Security Policy. It goes in a <meta> tag rather than a header so it
// can name each inline script by its hash, worked out here from the HTML being
// shipped: an edit to an inline script in index.html updates the policy with
// it, instead of the script being silently blocked. Nothing else inline runs.
// frame-ancestors cannot be set from a meta tag; it is a header in vercel.json.
const inlineScriptHashes = (html) =>
  [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter(([, attributes]) => !/application\/ld\+json/.test(attributes))
    .map(([, , body]) => `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`)

function withCsp(html, policy) {
  const directives = { ...policy, 'script-src': [...policy['script-src'], ...inlineScriptHashes(html)] }
  const content = Object.entries(directives)
    .map(([name, sources]) => [name, ...sources].join(' '))
    .join('; ')
  const tag = `<meta http-equiv="Content-Security-Policy" content="${content}" />`
  // Straight after the charset, ahead of every script it governs.
  const out = html.replace(/<meta charset="[^"]*"\s*\/?>/i, (charset) => `${charset}\n    ${tag}`)
  if (out === html) throw new Error('CSP: no <meta charset> to place the policy after')
  return out
}

// A lead endpoint on another host (VITE_LEAD_ENDPOINT) has to be allowed too.
const leadOrigin = /^https:\/\//.test(process.env.VITE_LEAD_ENDPOINT || '') ? [new URL(process.env.VITE_LEAD_ENDPOINT).origin] : []

// Google Analytics 4 (gtag.js) and the Meta Pixel are the only third parties;
// the hosts are the ones Google and Meta document for their tags. Reviewer
// photos come from Google. Everything else is this site.
//
// The pixel's own config (connect.facebook.net/signals/config/<pixel id>) also
// sends events to two gateway hosts set up on the Meta side. If Meta moves
// them, the console shows a connect-src violation naming the new host; the
// standard /tr beacon keeps working meanwhile.
const metaGateways = [
  'https://od-18c216b54e2045bdbb2d2f70bc4834b0.ecs.us-east-2.on.aws',
  'https://bded8a3c6ae-1-1053047382554.us-central1.run.app',
]
// The AI Teammate chat bubble: embed.js is loaded from this app; the chat is drawn on the page and talks to the same address.
const aiTeammate = 'https://wavefront-studio-ai-teammate-3f599094.base44.app'
const sitePolicy = {
  'default-src': ["'self'"],
  'script-src': ["'self'", 'https://www.googletagmanager.com', 'https://connect.facebook.net', aiTeammate],
  // React sets style attributes (custom properties for animation delays).
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': [
    "'self'", 'data:', 'blob:', 'https://lh3.googleusercontent.com', 'https://www.facebook.com',
    'https://*.google-analytics.com', 'https://*.googletagmanager.com', 'https://*.g.doubleclick.net', 'https://*.google.com',
  ],
  'font-src': ["'self'"],
  'connect-src': [
    "'self'", ...leadOrigin, 'https://www.facebook.com', 'https://connect.facebook.net', ...metaGateways,
    'https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com',
    'https://*.g.doubleclick.net', 'https://*.google.com',
    aiTeammate,
    // The trade show page (/lost-leads/) sends its answers to the studio's app.
    'https://wavefrontstudiostaff.com',
    // Job photos on /free-ads/ go to the ad team's file store (src/lib/adFiles.js).
    'https://resinrockpro.app',
    // Teardown requests also go to the studio's Google Sheet (src/formSubmission.js).
    'https://script.google.com',
    'https://script.googleusercontent.com',
  ],
  'media-src': ["'self'"],
  // The booking calendar is the studio's own app; the pixel posts larger events
  // through a hidden form into an iframe.
  'frame-src': ["'self'", 'https://meeting-center.com', 'https://www.facebook.com', 'https://www.googletagmanager.com', 'https://td.doubleclick.net'],
  'worker-src': ["'self'", 'blob:'],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'", 'https://www.facebook.com'],
  'upgrade-insecure-requests': [],
}

// Browsers read \r\n as \n before they hash an inline script, so a build made on
// Windows has to do the same or every script is refused.
const template = withCsp((await readFile(resolve(dist, 'index.html'), 'utf8')).replace(/\r\n/g, '\n'), sitePolicy)

const escape = (value) =>
  String(value ?? '').replace(/[&<>'"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[ch])

// A purpose-built 1200x630 card, regenerated by scripts/make-og-card.mjs. PNG
// rather than the site's webp because LinkedIn's crawler does not render webp,
// and 1.91:1 so platforms show it whole instead of cropping the logo. Posts
// swap in their own card (see postShareImage), converted below.
const defaultImage = { path: '/og-card.png', type: 'image/png', alt: 'Wavefront Studio' }
const OG_IMAGE_WIDTH = 1200
const OG_IMAGE_HEIGHT = 630

function buildHead({ title, description, canonical, schema, ogType = 'website', published, modified, image, imageType, imageAlt, preloadImage }) {
  const url = `${siteOrigin}${canonical || '/'}`
  const share = image ? { path: image, type: imageType || 'image/jpeg', alt: imageAlt || title } : defaultImage
  const imageUrl = `${siteOrigin}${share.path}`
  const parts = [
    '<meta property="og:site_name" content="Wavefront Studio" />',
    '<meta property="og:locale" content="en_US" />',
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:image" content="${imageUrl}" />`,
    // Stated up front so a card renders at the right size before the crawler
    // has finished fetching the image.
    `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />`,
    `<meta property="og:image:type" content="${share.type}" />`,
    `<meta property="og:image:alt" content="${escape(share.alt)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escape(title)}" />`,
    `<meta name="twitter:description" content="${escape(description)}" />`,
    `<meta name="twitter:image" content="${imageUrl}" />`,
  ]
  // The page's own largest image, fetched at high priority so it paints early.
  if (preloadImage) parts.push(`<link rel="preload" as="image" href="${escape(preloadImage)}" fetchpriority="high" />`)
  if (ogType === 'article') {
    if (published) parts.push(`<meta property="article:published_time" content="${published}" />`)
    if (modified) parts.push(`<meta property="article:modified_time" content="${modified}" />`)
  }
  if (schema) {
    // The id matters: the browser-side useSeo looks for it and updates this
    // script in place. Without it the page ends up with two copies once the
    // app loads, and Search Console reports duplicate FAQPage markup.
    parts.push(`<script type="application/ld+json" id="route-jsonld">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`)
  }
  return parts.join('')
}

// Social cards for posts: a 1200x630 JPEG beside each 2400x1260 webp card.
for (const post of posts) {
  const share = postShareImage(post)
  if (!share) continue
  const target = resolve(dist, `.${share}`)
  await mkdir(dirname(target), { recursive: true })
  await sharp(resolve(root, `public${post.image}`))
    .resize(OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT)
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(target)
}

const pages = []

for (const route of routes) {
  let rendered
  try {
    rendered = await render(route.path)
  } catch (error) {
    // Usually a scheduled page whose date has arrived before its content was
    // added (src/data/schedule.js). Failing the build keeps the last good
    // deploy live instead of publishing a broken page.
    throw new Error(`Could not render ${route.path}: ${error.message}`)
  }
  const { html, seo } = rendered
  const title = seo.title || 'Wavefront Studio LLC'
  const description = seo.description || ''
  const canonical = seo.canonical || route.path

  // The social tags and JSON-LD go straight after the canonical link, ahead of
  // the tracking scripts. Google stops reading <head> at the first element it
  // does not expect there, so anything important sits as early as possible.
  // Replacement functions, not strings: page text containing $& or $' would
  // otherwise be expanded by String.replace.
  const page = template
    .replace(/<title>.*?<\/title>/s, () => `<title>${escape(title)}</title>`)
    .replace(/<meta name="description" content=".*?"\s*\/>/s, () => `<meta name="description" content="${escape(description)}" />`)
    .replace(
      /<link rel="canonical" href=".*?"\s*\/>/s,
      // A noindex route (routes.js) is a page for people who were sent a link,
      // not one to be found: robots says so, and it stays out of the sitemap.
      () => route.noindex
        ? `<meta name="robots" content="noindex, follow" />${buildHead({ ...seo, title, description, canonical })}`
        : `<link rel="canonical" href="${siteOrigin}${canonical}" />${buildHead({ ...seo, title, description, canonical })}`,
    )
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)

  const target = route.path === '/' ? resolve(dist, 'index.html') : resolve(dist, `.${route.path}index.html`)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, page)
  pages.push({ path: route.path, kind: route.kind, title, description, modified: seo.modified, noindex: !!route.noindex, sitemapVideo: seo.sitemapVideo })
}

// A 404 fallback that still ships the app shell, so a static host can serve it
// for unknown paths and the client router renders the not-found page.
const { html: notFoundHtml, seo: notFoundSeo } = await render('/__not-found__')
await writeFile(
  resolve(dist, '404.html'),
  template
    .replace(/<title>.*?<\/title>/s, () => `<title>${escape(notFoundSeo.title)}</title>`)
    .replace(/<meta name="description" content=".*?"\s*\/>/s, () => `<meta name="description" content="${escape(notFoundSeo.description)}" />`)
    .replace(/<link rel="canonical" href=".*?"\s*\/>/s, '<meta name="robots" content="noindex, follow" />')
    .replace('<div id="root"></div>', () => `<div id="root">${notFoundHtml}</div>`),
)

// lastmod only where the date is real. Stamping every URL with the build date
// teaches Google to ignore the field, so pages without a known date leave it out.
// Pages that carry a promo video also list it, so Google can match the video to
// the page.
const xml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const videoEntries = new Map(services.filter((service) => service.hero.video).map((service) => [`/${service.slug}/`, service.hero]))
const videoTag = (path) => {
  const hero = videoEntries.get(path) || pages.find((page) => page.path === path)?.sitemapVideo
  if (!hero) return ''
  const seconds = Number(/PT(\d+)S/.exec(hero.duration)?.[1])
  return `<video:video><video:thumbnail_loc>${siteOrigin}${hero.poster}</video:thumbnail_loc><video:title>${xml(hero.alt)}</video:title><video:description>${xml(hero.description)}</video:description><video:content_loc>${siteOrigin}${hero.video}</video:content_loc><video:duration>${seconds}</video:duration><video:publication_date>${hero.uploadDate}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>`
}
// The redesign of December 29, 2026 and the changes that followed it that day.
// A fixed date: a page gets a newer one only when somebody changes it.
const CHANGED = '2026-12-29'
const untouched = new Set(['legal', 'platform', 'do-not-sell', 'data-deletion', 'one-dollar-terms'])
const changedPosts = new Set(`
  website-making-or-costing-you-money do-you-need-a-mobile-app why-ai-follow-up-beats-working-harder
  build-a-calculator-that-sells-for-you seo-keeps-working-after-you-stop-paying posting-is-not-a-social-media-strategy
  why-cheap-design-costs-more google-business-profile-does-more-than-your-website nobody-waits-for-a-slow-website
  your-contact-form-is-losing-enquiries seo-company-that-guarantees-page-one what-a-monthly-marketing-report-should-show
  check-whether-chatgpt-or-google-ai-names-your-business homepage-first-screen which-ai-bots-to-allow-in-robots-txt
  brand-is-more-than-a-logo do-you-need-an-llms-txt-file one-page-per-service search-console-in-fifteen-minutes
  pick-one-social-platform contact-form-fields schema-markup-what-it-does google-ads-or-seo missed-call-text-back
  quote-request-questions is-a-business-blog-worth-it how-long-a-website-takes click-to-call-buttons why-a-page-is-not-on-google
`.trim().split(/\s+/))
const lastmod = ({ path, kind, modified }) =>
  (kind === 'post' ? changedPosts.has(path.slice(1, -1)) : !untouched.has(kind)) ? CHANGED : modified
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${[...pages.filter((page) => !page.noindex), ...staticPages.map((path) => ({ path }))]
  .map((page) => {
    const date = lastmod(page)
    return `  <url><loc>${siteOrigin}${page.path}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}${videoTag(page.path)}</url>`
  })
  .join('\n')}
</urlset>
`
await writeFile(resolve(dist, 'sitemap.xml'), sitemap)

// Search engines and AI search (Googlebot, Bingbot, OAI-SearchBot,
// Claude-SearchBot, PerplexityBot...) may crawl everything, so the studio can
// be found and cited. Crawlers that only gather AI training data may not: the
// owner's decision, 2026-10-01, worth revisiting yearly. One group can name
// several agents (RFC 9309); none of them falls back to the * group.
const trainingCrawlers = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Meta-ExternalAgent', 'Bytespider', 'Amazonbot']
await writeFile(
  resolve(dist, 'robots.txt'),
  [
    '# Search engines and AI search tools: welcome.',
    'User-agent: *',
    'Allow: /',
    '# Unlisted demo builds shown to prospects, not part of the site.',
    'Disallow: /demos/',
    '',
    '# Crawlers that collect AI training data: no thanks.',
    ...trainingCrawlers.map((agent) => `User-agent: ${agent}`),
    'Disallow: /',
    '',
    `Sitemap: ${siteOrigin}/sitemap.xml`,
    '',
  ].join('\n'),
)

// RSS for the blog. The old WordPress /feed/ redirects here (vercel.json).
const newestFirst = [...posts].sort((a, b) => b.date.localeCompare(a.date))
const rfc822 = (iso) => new Date(`${iso}T12:00:00Z`).toUTCString()
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Wavefront Studio Blog</title>
<link>${siteOrigin}/blog/</link>
<atom:link href="${siteOrigin}/rss.xml" rel="self" type="application/rss+xml" />
<description>${escape(blogSeo.description)}</description>
<language>en-us</language>
<lastBuildDate>${rfc822(newestFirst[0].date)}</lastBuildDate>
${newestFirst
  .map((post) => {
    const url = `${siteOrigin}/${post.slug}/`
    return `<item><title>${escape(post.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${rfc822(post.date)}</pubDate><description>${escape(post.excerpt)}</description></item>`
  })
  .join('\n')}
</channel>
</rss>
`
await writeFile(resolve(dist, 'rss.xml'), rss)

// llms.txt: a plain map of the site for AI assistants, written from the same
// titles and descriptions the pages carry so it cannot drift out of date.
const byPath = Object.fromEntries(pages.map((page) => [page.path, page]))
const shortTitle = (title) => title.replace(/\s*[|–—-]\s*Wavefront Studio(?: LLC)?$/, '')
const entry = (path, name) => `- [${name || shortTitle(byPath[path].title)}](${siteOrigin}${path}): ${byPath[path].description}`
const ofKind = (kind) => pages.filter((page) => page.kind === kind)
const llms = [
  '# Wavefront Studio LLC',
  '',
  `> ${organization.description}`,
  '',
  `Address: 4363 Independence Ct, Sarasota, FL 34234, United States. Phone: ${contact.supportPhone}. Email: ${contact.email}.`,
  '',
  '## Services',
  '',
  entry('/services/', 'All digital services'),
  ...ofKind('service').map((page) => entry(page.path)),
  '',
  '## Custom tools',
  '',
  entry('/custom-works/', 'All custom works'),
  ...ofKind('custom-work').map((page) => entry(page.path)),
  '',
  '## Free tools and offers',
  '',
  entry('/growth-audit/'),
  entry('/free-website-audit/'),
  entry('/package-builder/'),
  entry('/free-setup/'),
  '',
  '## Service areas',
  '',
  entry('/locations/', 'Where we work'),
  ...ofKind('location').map((page) => entry(page.path)),
  '',
  ...(ofKind('state').length ? ['## State guides', '', ...ofKind('state').map((page) => entry(page.path)), ''] : []),
  '## Guides',
  '',
  entry('/ai-search-visibility/', 'AI search for local businesses'),
  entry('/website-design-cost/', 'What a small business website costs'),
  entry('/compare/agency-freelancer-or-website-builder/', 'Agency, freelancer or website builder'),
  '',
  '## Blog',
  '',
  ...newestFirst.map((post) => entry(`/${post.slug}/`, post.title)),
  '',
  '## Company',
  '',
  entry('/about/', 'About Wavefront Studio'),
  entry('/portfolio/', 'Portfolio'),
  entry('/faqs/', 'Frequently asked questions'),
  entry('/contact/', 'Contact'),
  '',
].join('\n')
await writeFile(resolve(dist, 'llms.txt'), llms)

await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true })

// Vite copies everything in public/. Pictures of work still waiting for a yes
// come back out of a live build (src/lib/pending.js).
for (const folder of waitingPictures.length ? ['images/work', 'images/gallery'] : []) {
  const waiting = (await readdir(resolve(dist, folder))).filter((name) => waitingPictures.some((start) => name.startsWith(start)))
  await Promise.all(waiting.map((name) => rm(resolve(dist, folder, name))))
}

for (const name of waitingVideos.length ? await readdir(resolve(dist, 'videos')) : []) {
  if (waitingVideos.some((start) => name.startsWith(start))) await rm(resolve(dist, 'videos', name))
}

// Offers that have ended (src/routes.js): the old address becomes a page that
// forwards at once, kept out of search, so links in old emails still land.
for (const { path, to } of endedOffers()) {
  const target = resolve(dist, `.${path}index.html`)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(
    target,
    `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>This offer has ended | Wavefront Studio</title><meta name="robots" content="noindex, follow" /><link rel="canonical" href="${siteOrigin}${to}" /><meta http-equiv="refresh" content="0; url=${to}" /></head><body><p>This offer has ended. <a href="${to}">Continue to Wavefront Studio</a>.</p></body></html>\n`,
  )
}

console.log(`Prerendered ${pages.length} pages + 404 + sitemap.xml, rss.xml, llms.txt`)
