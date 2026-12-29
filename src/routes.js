import { isLive } from './data/schedule.js'
import { TEMPLATES } from './templates/list.js'

// True for builds made from 2027-01-01 05:00Z (the $1 Website and 15% off pages). Only scripts/prerender.mjs
// (Node) sets BUILD_TIME; in the browser there is no process, so it is false.
const blackFridayRetired = () => {
  const built = globalThis.process?.env?.BUILD_TIME
  return Boolean(built) && Date.parse(built) >= Date.parse('2027-01-01T05:00:00Z')
}

const newYearRetired = () => {
  const built = globalThis.process?.env?.BUILD_TIME
  return Boolean(built) && Date.parse(built) >= Date.parse('2027-02-01T05:00:00Z')
}

// Route metadata stays deliberately lightweight. Page content is loaded only by
// the matching route family, so the home page does not download every location
// and article merely to decide which URL is active.
// Must match the slugs in src/data/tradePages.js (kept here so the home page does not load that file's price data).
const tradeSlugs = ['concrete-surfacing-contractor-websites', 'home-service-contractor-websites', 'distributor-websites']
const serviceSlugs = [
  'web-development', 'seo-service', 'mobile-app-development', 'social-media-strategy',
  'graphic-design', 'digital-marketing', 'lead-capture',
]
const customWorkSlugs = ['ai-chatbot', 'live-visualizer', 'custom-calculators']
const locationSlugs = [
  'web-design-phoenix-az', 'web-design-jacksonville-fl', 'web-design-ponte-vedra-fl', 'web-design-denver-co',
  'web-design-las-vegas-nv', 'web-design-charlotte-nc', 'web-design-sarasota-fl',
  'web-design-lakewood-ranch-fl', 'web-design-bradenton-fl', 'web-design-venice-fl',
  'web-design-north-port-fl', 'web-design-palmetto-fl', 'web-design-osprey-nokomis-fl',
  'web-design-englewood-fl', 'web-design-port-charlotte-fl', 'web-design-punta-gorda-fl',
  'web-design-parrish-ellenton-fl', 'web-design-anna-maria-island-fl', 'web-design-longboat-key-fl',
  'web-design-tampa-fl', 'web-design-st-petersburg-fl',
  'web-design-fort-myers-fl', 'web-design-cape-coral-fl', 'web-design-naples-fl', 'web-design-clearwater-fl',
  'web-design-brandon-fl', 'web-design-wesley-chapel-fl', 'web-design-lakeland-fl', 'web-design-winter-haven-fl',
  'web-design-kissimmee-fl',
  'web-design-charleston-sc', 'web-design-nashville-tn', 'web-design-raleigh-nc',
  // National city guides, released on the dates in src/data/schedule.js.
  'web-design-miami-fl', 'web-design-orlando-fl', 'web-design-houston-tx', 'web-design-dallas-tx',
  'web-design-austin-tx', 'web-design-san-antonio-tx', 'web-design-los-angeles-ca', 'web-design-san-diego-ca',
  'web-design-new-york-ny', 'web-design-atlanta-ga',
]
// State guides, also released on scheduled dates.
const stateSlugs = [
  'web-design-florida', 'web-design-texas', 'web-design-california', 'web-design-new-york',
  'web-design-georgia', 'web-design-north-carolina', 'web-design-arizona', 'web-design-tennessee',
  'web-design-colorado', 'web-design-south-carolina',
]
const legalSlugs = ['terms-of-use', 'privacy-policy', 'cookie-policy', 'sms-policy', 'accessibility']
const postSlugs = [
  'website-making-or-costing-you-money', 'do-you-need-a-mobile-app',
  'why-ai-follow-up-beats-working-harder', 'what-does-a-lead-actually-cost-you',
  'build-a-calculator-that-sells-for-you', 'seo-keeps-working-after-you-stop-paying',
  'posting-is-not-a-social-media-strategy', 'let-them-see-it-before-they-buy-it',
  'why-cheap-design-costs-more',
  'google-business-profile-does-more-than-your-website',
  'nobody-waits-for-a-slow-website',
  'who-owns-your-website',
  'redesign-starts-with-your-enquiries',
  'your-contact-form-is-losing-enquiries',
  'seo-company-that-guarantees-page-one',
  'what-a-monthly-marketing-report-should-show',
  'a-chatbot-that-guesses-is-worse-than-none',
  'check-whether-chatgpt-or-google-ai-names-your-business',
  'homepage-first-screen',
  'which-ai-bots-to-allow-in-robots-txt',
  'brand-is-more-than-a-logo',
  'answer-leads-within-minutes',
  'how-to-ask-for-google-reviews',
  'do-you-need-an-llms-txt-file',
  'title-tags-and-meta-descriptions',
  'about-page-is-not-about-you',
  'colours-and-fonts-guide',
  'one-page-per-service',
  'what-a-chatbot-should-never-say',
  'reply-to-a-bad-review',
  'test-your-site-on-a-phone',
  'search-console-in-fifteen-minutes',
  'pick-one-social-platform',
  'internal-links-for-small-sites',
  'contact-form-fields',
  'five-accessibility-fixes',
  'start-an-email-list',
  'service-area-business-profile',
  'schema-markup-what-it-does',
  'heavy-images-slow-your-site',
  'google-ads-or-seo',
  'missed-call-text-back',
  'profile-photos-that-help',
  'wordpress-builder-or-custom',
  'red-flags-in-an-agency-contract',
  'quote-request-questions',
  'is-a-business-blog-worth-it',
  'how-long-a-website-takes',
  'landing-page-one-goal',
  'name-address-phone-consistency',
  'business-email-on-your-own-domain',
  'three-numbers-in-analytics',
  'a-spreadsheet-is-a-fine-crm',
  'redesign-without-losing-rankings',
  'not-secure-warning',
  'year-end-website-checklist',
  'free-keyword-research-for-local-business',
  'click-to-call-buttons',
  'website-maintenance-basics',
  'a-marketing-budget-without-a-percentage',
  'why-a-page-is-not-on-google',
]

// One list of every URL the site answers on. The router and the prerenderer
// both read it, so a new page can never exist in one and not the other.
// Pages served as plain HTML from public/ rather than rendered by the app. They
// are real URLs: internal links may point at them, and they are in the sitemap.
export const staticPages = ['/free-website-audit/', '/black-friday/']

export const routes = [
  { path: '/', kind: 'home' },
  // Guide pages, not blog posts (src/data/guides.js). First, the AI search pillar.
  { path: '/ai-search-visibility/', kind: 'guide', slug: 'ai-search-visibility' },
  // The cost guide, built from the package builder's own data (src/data/websiteCostGuide.js).
  { path: '/website-design-cost/', kind: 'guide', slug: 'website-design-cost' },
  { path: '/about/', kind: 'about' },
  { path: '/portfolio/', kind: 'portfolio' },
  { path: '/contact/', kind: 'contact' },
  { path: '/faqs/', kind: 'faqs' },
  { path: '/blog/', kind: 'blog' },
  { path: '/lost-lead-calculator/', kind: 'calculator' },
  // The trade show QR codes' page (the app's Lost Lead Analysis). Out of search
  // and the sitemap: /lost-lead-calculator/ is the page for that.
  { path: '/lost-leads/', kind: 'lost-leads', noindex: true },
  { path: '/free-setup/', kind: 'free-setup' },
  { path: '/package-builder/', kind: 'packages' },
  // For people who bought a package website. Linked from their emails, so it stays out of search and the sitemap.
  { path: '/website-upgrade/', kind: 'website-upgrade', noindex: true },
  // The $1 Website: the 15 designs and an intake form, then one preview page for each design.
  // From 2027-01-01 05:00Z (builds only) the ended offer page leaves search.
  { path: '/1-dollar-website/', kind: 'one-dollar', ...(blackFridayRetired() ? { noindex: true } : {}) },
  { path: '/1-dollar-website/terms/', kind: 'one-dollar-terms' },
  ...TEMPLATES.map(({ slug }) => ({ path: `/1-dollar-website/${slug}/`, kind: 'one-dollar-template', slug, noindex: true })),
  // 15% off paid ads and brand design: same Black Friday window and same retirement date as the $1 page.
  { path: '/15-off/', kind: 'fifteen-off', ...(blackFridayRetired() ? { noindex: true } : {}) },
  // Sent by Resin Rock reps with ?ref=james or ?ref=joe (src/pages/RepReferral.jsx). For people who were sent the link, so out of search and the sitemap.
  { path: '/marketing-help/', kind: 'rep-referral', noindex: true },
  // New Year 20% off, book by Dec 31, 2026. Indexable while it runs; from 2027-02-01 05:00Z (builds only) the ended page leaves search.
  { path: '/new-year/', kind: 'new-year', ...(newYearRetired() ? { noindex: true } : {}) },
  // The $199 a month website. Indexed from Dec 22, 2026 (Danny). The list of what it includes is still marked as proposed in src/data/websitePlan.js.
  { path: '/website-plan/', kind: 'website-plan' },
  // Landing pages for one kind of business each (src/data/tradePages.js).
  ...tradeSlugs.map((slug) => ({ path: `/${slug}/`, kind: 'trade', slug })),
  // Draft case study. Out of search and unlinked until Tony supplies the facts listed in src/data/caseStudy.js.
  { path: '/resin-rock-case-study/', kind: 'case-study', noindex: true },
  { path: '/locations/', kind: 'locations' },
  { path: '/services/', kind: 'services-hub' },
  { path: '/platform/', kind: 'platform' },
  { path: '/do-not-sell/', kind: 'do-not-sell' },
  { path: '/data-deletion/', kind: 'data-deletion' },
  { path: '/custom-works/', kind: 'custom-works-hub' },
  ...serviceSlugs.map((slug) => ({ path: `/${slug}/`, kind: 'service', slug })),
  ...customWorkSlugs.map((slug) => ({ path: `/${slug}/`, kind: 'custom-work', slug })),
  ...locationSlugs.filter(isLive).map((slug) => ({ path: `/${slug}/`, kind: 'location', slug })),
  ...stateSlugs.filter(isLive).map((slug) => ({ path: `/${slug}/`, kind: 'state', slug })),
  ...legalSlugs.map((slug) => ({ path: `/${slug}/`, kind: 'legal', slug })),
  ...postSlugs.map((slug) => ({ path: `/${slug}/`, kind: 'post', slug })),
]

export const routeByPath = Object.fromEntries(routes.map((route) => [route.path, route]))

export function matchRoute(pathname) {
  const slug = pathname.replace(/^\/+|\/+$/g, '').toLowerCase()
  return routeByPath[slug ? `/${slug}/` : '/'] || null
}
