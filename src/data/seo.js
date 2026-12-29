// The search layer that sits on top of the page content: the structured data
// every page shares, and the titles and descriptions that differ from the
// on-page copy. Kept out of src/data/generated/ so the published text stays as
// it is and this file can change without touching it.
import { blogAuthor, contact, siteOrigin } from './site.js'

export const absoluteUrl = (path = '/') => `${siteOrigin}${path}`

export const ORGANIZATION_ID = absoluteUrl('/#organization')
export const WEBSITE_ID = absoluteUrl('/#website')
export const byOrganization = { '@id': ORGANIZATION_ID }

// Carried on every page, so search engines and AI answer engines meet the same
// name, address and phone number wherever they arrive. The street address is
// the one the location pages already publish.
export const organization = {
  '@type': 'ProfessionalService',
  '@id': ORGANIZATION_ID,
  name: 'Wavefront Studio LLC',
  legalName: 'Wavefront Studio LLC',
  alternateName: 'Wavefront Studio',
  description: 'Wavefront Studio LLC is a web design, SEO and marketing studio at 4363 Independence Ct, Sarasota, Florida, working with local service businesses across the United States.',
  url: absoluteUrl('/'),
  logo: { '@type': 'ImageObject', url: absoluteUrl('/wave-logo.webp') },
  image: absoluteUrl('/og-card.png'),
  telephone: '+1-941-415-2595',
  email: contact.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '4363 Independence Ct',
    addressLocality: 'Sarasota',
    addressRegion: 'FL',
    postalCode: '34234',
    addressCountry: 'US',
  },
  sameAs: [contact.instagram, contact.facebook, contact.googleProfile],
  hasMap: contact.maps,
  // Matches the service areas on the Google Business Profile (set 12 Dec 2026):
  // 19 Florida cities plus Sarasota County. Clients further away are still
  // served remotely; the location pages say so.
  areaServed: [
    { '@type': 'City', name: 'Sarasota', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Lakewood Ranch', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Bradenton', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Venice', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'North Port', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Port Charlotte', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Punta Gorda', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Fort Myers', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Cape Coral', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Naples', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Tampa', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'St. Petersburg', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Clearwater', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Brandon', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Wesley Chapel', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Lakeland', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Winter Haven', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Orlando', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'City', name: 'Kissimmee', containedInPlace: { '@type': 'State', name: 'Florida' } },
    { '@type': 'AdministrativeArea', name: 'Sarasota County', containedInPlace: { '@type': 'State', name: 'Florida' } },
  ],
  // Shown on the contact page and in the footer (contact.hours in site.js).
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:00',
      closes: '17:00',
    },
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    telephone: '+1-941-415-2595',
    email: contact.email,
    areaServed: 'US',
    availableLanguage: 'English',
    hoursAvailable: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:00',
      closes: '17:00',
    },
  },
  knowsAbout: [
    'Website development',
    'Search engine optimization',
    'Local search for service businesses',
    'Mobile app development',
    'Digital marketing',
    'Social media strategy',
    'Graphic design',
    'AI chatbots',
    'Lead capture systems',
    'Product visualizers',
    'Custom web calculators',
  ],
}

export const website = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: absoluteUrl('/'),
  name: 'Wavefront Studio',
  alternateName: 'Wavefront Studio LLC',
  publisher: byOrganization,
  inLanguage: 'en-US',
}

// Every page's JSON-LD is one graph that opens with the business and the site,
// then adds whatever the page itself is about. Falsy entries are dropped so a
// page can pass optional nodes inline.
export function pageGraph(...nodes) {
  return { '@context': 'https://schema.org', '@graph': [organization, website, ...nodes.filter(Boolean)] }
}

// A promo video on a page, for Google's video results. Needs the poster as the
// thumbnail and a real upload date and length; hero data carries all three.
export function videoObject(hero, path, name) {
  return {
    '@type': 'VideoObject',
    '@id': `${absoluteUrl(path)}#video`,
    name,
    description: hero.description,
    thumbnailUrl: [absoluteUrl(hero.poster)],
    uploadDate: hero.uploadDate,
    duration: hero.duration,
    contentUrl: absoluteUrl(hero.video),
    inLanguage: 'en-US',
    isFamilyFriendly: true,
    publisher: { '@id': ORGANIZATION_ID },
    mainEntityOfPage: absoluteUrl(path),
  }
}

export function webPage({ type = 'WebPage', path, name, description, ...rest }) {
  return {
    '@type': type,
    '@id': `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    ...(description ? { description } : {}),
    isPartOf: { '@id': WEBSITE_ID },
    inLanguage: 'en-US',
    ...rest,
  }
}

// The person who writes the blog. No photo until there is a real one.
export const authorPerson = {
  '@type': 'Person',
  '@id': `${absoluteUrl(blogAuthor.path)}#person`,
  name: blogAuthor.name,
  url: absoluteUrl(blogAuthor.path),
  worksFor: byOrganization,
}

// Offers from the package builder's tiers ({ n, s, m }): setup or one-time
// price in s, monthly price in m.
export function offersFor(tiers) {
  return tiers.map(({ n, s, m }) => ({
    '@type': 'Offer',
    name: n,
    priceSpecification: [
      ...(s ? [{ '@type': 'PriceSpecification', price: s, priceCurrency: 'USD', name: m ? 'Setup' : 'One-time' }] : []),
      ...(m ? [{ '@type': 'UnitPriceSpecification', price: m, priceCurrency: 'USD', unitCode: 'MON', name: 'Monthly' }] : []),
    ],
  }))
}

// One service the studio sells, offered across the United States.
export function serviceNode({ path, name, description, offers, areaServed = { '@type': 'Country', name: 'United States' } }) {
  return {
    '@type': 'Service',
    '@id': `${absoluteUrl(path)}#service`,
    name,
    serviceType: name,
    ...(description ? { description } : {}),
    url: absoluteUrl(path),
    provider: byOrganization,
    areaServed,
    ...(offers?.length ? { offers } : {}),
  }
}

// trail: [['Home', '/'], ['Blog', '/blog/'], [post.title, '/some-post/']]
export function breadcrumbs(trail) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  }
}

/* ------------------------------------------------------------------ */
/* Titles                                                              */
/* ------------------------------------------------------------------ */

const BRAND = ' | Wavefront Studio'

// Google shows roughly 60 characters of a title. Past that the brand suffix is
// the first thing cut, and Google already names the site above each result, so
// a long title goes out without it rather than ending in "| Wavefr…".
export const withBrand = (title) => (title.length + BRAND.length <= 62 ? `${title}${BRAND}` : title)

const STATE_CODES = {
  Arizona: 'AZ',
  California: 'CA',
  Colorado: 'CO',
  Florida: 'FL',
  Georgia: 'GA',
  'New York': 'NY',
  Texas: 'TX',
  Nevada: 'NV',
  'North Carolina': 'NC',
  'South Carolina': 'SC',
  Tennessee: 'TN',
}

// "Web Design & SEO for Phoenix, Mesa and Chandler, Arizona" → the cities and
// state the page is about. Every location title ends ", <State>".
export function placeFromTitle(title) {
  const place = title.replace(/^Web Design (?:&|and) SEO (?:for|in|on) /, '')
  const cut = place.lastIndexOf(', ')
  const state = place.slice(cut + 2)
  const cities = place.slice(0, cut).split(/,\s*|\s+and\s+/)
  return { cities, state, stateCode: STATE_CODES[state] }
}

// Place pages cover every service, not only web design, so the title names the
// three people search for most. The short state code is how people search
// ("web design tampa fl") and keeps most titles near the length Google shows.
export function locationSeoTitle(title) {
  const broad = title.replace(/^Web Design (?:&|and) SEO /, 'Web Design, SEO & Marketing ')
  const { state, stateCode } = placeFromTitle(title)
  return withBrand(stateCode ? broad.replace(new RegExp(`, ${state}$`), `, ${stateCode}`) : broad)
}

// The on-page heading for a place page: the full range, in plain words.
export const placeHeadline = (title) => title.replace(/^Web Design (?:&|and) SEO /, 'Web design and SEO ').replace(/ Businesses$/, ' businesses')

// Search Console (Sep to Oct 2026) showed these four pages sitting on page two
// or three for the wording below, so each gets its own title and heading in the
// words people type. A slug that is not listed keeps the generic pair above.
export const locationSeoTitles = {
  'web-design-lakewood-ranch-fl': 'Web Design & SEO Company in Lakewood Ranch, FL',
  'web-design-englewood-fl': 'Englewood, FL Web Design and SEO | Wavefront Studio',
  'web-design-sarasota-fl': 'Web Design & Website Development in Sarasota, FL',
  'web-design-north-port-fl': 'Web Design & SEO in North Port and Wellen Park, FL',
  'web-design-florida': 'Florida Web Design and SEO for Service Businesses',
}
export const locationHeadlines = {
  'web-design-lakewood-ranch-fl': 'Web design and SEO in Lakewood Ranch, Florida',
  'web-design-englewood-fl': 'Web design, SEO and marketing in Englewood, Florida',
  'web-design-sarasota-fl': 'Web design in Sarasota for small service businesses',
  'web-design-north-port-fl': 'Web design and SEO for North Port and Wellen Park',
  'web-design-florida': 'Web design and SEO for Florida service businesses',
}

// Places within about an hour of the studio, where we can meet in person. Every
// other place page says plainly that the work happens remotely.
export const LOCAL_PLACES = new Set([
  'web-design-sarasota-fl', 'web-design-lakewood-ranch-fl', 'web-design-bradenton-fl', 'web-design-venice-fl',
  'web-design-north-port-fl', 'web-design-palmetto-fl', 'web-design-osprey-nokomis-fl', 'web-design-englewood-fl',
  'web-design-tampa-fl', 'web-design-st-petersburg-fl', 'web-design-port-charlotte-fl', 'web-design-punta-gorda-fl',
  'web-design-parrish-ellenton-fl', 'web-design-anna-maria-island-fl', 'web-design-longboat-key-fl',
  'web-design-fort-myers-fl', 'web-design-cape-coral-fl', 'web-design-clearwater-fl', 'web-design-brandon-fl',
])

export const homeSeo = {
  title: 'Websites and SEO for Service Businesses | Wavefront Studio',
  description:
    'See where your business loses leads, then fix it. Websites, marketing and lead answering for US service businesses, from a studio in Sarasota, Florida.',
}

export const blogSeo = {
  title: 'Web Design, SEO & Marketing Blog | Wavefront Studio',
  description: 'Practical writing on websites, SEO, marketing and automation for small businesses that sell by inquiry and want the work to pay for itself.',
}

// A shorter search description for posts whose excerpt is too long for a result.
export const postSeoDescriptions = {
  'business-email-on-your-own-domain': 'Your email address is part of your brand. What sending from your own domain changes, and what SPF, DKIM and DMARC mean in plain English.',
  'three-numbers-in-analytics': 'Most owners open Google Analytics, see a wall of charts and close it. Three things to check once a month, and where to find them.',
  'a-marketing-budget-without-a-percentage': 'Percent-of-revenue rules ignore your margins and your capacity. How to set a marketing budget from what one customer is worth.',
  'quote-request-questions': 'The right quote request questions save a site visit and spare the customer a chase. Photos, address, timing and budget, trade by trade.',
  'red-flags-in-an-agency-contract': 'Six things to check before you sign with a marketing agency: who holds the accounts, how long you are tied in, and what reporting you get.',
  'start-an-email-list': 'Social reach and rankings belong to someone else, but your email list is yours. How to start one and what the FTC says to include.',
  'about-page-is-not-about-you': 'People read an About page to decide if it is safe to hire you. What to put on it, what to leave off, and why not to invent a founding story.',
  'homepage-first-screen': 'Visitors judge your homepage before they scroll. The four things the first screen should answer, and the habits that get in the way.',
  'title-tags-and-meta-descriptions': 'The title tag is the headline a stranger reads before clicking. How Google picks it, what goes wrong, and how to write one that earns the visit.',
  'missed-call-text-back': 'A text sent when you miss a call can save an inquiry. How it works, what FCC and CTIA rules say about consent and STOP, and what to ask.',
}

// The headline stays as written; only the search result title is shorter.
export const postSeoTitles = {
  'free-keyword-research-for-local-business': 'Free Keyword Research for a Local Business',
  'why-a-page-is-not-on-google': 'Why Your New Page Is Not on Google: Five Checks',
  'heavy-images-slow-your-site': 'Your Photos Are Probably Slowing Your Website',
  'what-a-chatbot-should-never-say': 'Five Things Your Chatbot Should Never Say',
  'three-numbers-in-analytics': 'Three Google Analytics Numbers to Check Every Month',
  'a-spreadsheet-is-a-fine-crm': 'When a Spreadsheet Stops Working as Your CRM',
  'redesign-without-losing-rankings': 'How to Redesign a Website Without Losing Rankings',
  'not-secure-warning': 'How to Fix the “Not Secure” Warning on Your Website',
  'year-end-website-checklist': 'A Year-End Website Checklist for One Hour',
  'a-marketing-budget-without-a-percentage': 'Set a Marketing Budget From What a Customer Is Worth',
  'wordpress-builder-or-custom': 'WordPress, Site Builder or Custom Code: How to Choose',
  'quote-request-questions': 'What Your Quote Request Form Should Ask',
  'colours-and-fonts-guide': 'Two Colors and Two Fonts Beat a Clever Palette',
  'reply-to-a-bad-review': 'How to Reply to a Bad Review',
  'brand-is-more-than-a-logo': 'Name, Promise and Voice Come Before a Logo',
  'how-to-ask-for-google-reviews': 'How to Ask for Google Reviews Without Breaking Rules',
  'service-area-business-profile': 'Service Area Business? Hide Your Address on Google',
  'search-console-in-fifteen-minutes': 'Google Search Console in Fifteen Minutes',
  'red-flags-in-an-agency-contract': 'Six Clauses to Check in a Marketing Agency Contract',
  'schema-markup-what-it-does': 'What Schema Markup Does and Does Not Do',
  'one-page-per-service': 'Why Each Service Needs Its Own Page',
  'answer-leads-within-minutes': 'Answer New Inquiries in Minutes: What to Automate',
  'internal-links-for-small-sites': 'Internal Links: A Cheap Fix for Small Websites',
  'contact-form-fields': 'How Many Fields Should a Contact Form Have?',
  'start-an-email-list': 'How to Start an Email List for Your Business',
  'about-page-is-not-about-you': 'What to Put on Your About Page',
  'how-long-a-website-takes': 'How Long Does a New Website Take?',
  'landing-page-one-goal': 'Why a Landing Page Needs One Goal',
  'google-ads-or-seo': 'Google Ads or SEO First? Choose by Cash Flow',
  'missed-call-text-back': 'Missed-Call Text-Back: How It Works and Consent Rules',
  'profile-photos-that-help': 'Why Stock Photos Hurt Your Google Business Profile',
  'what-does-a-lead-actually-cost-you': 'If You Can’t Say What a Lead Costs, You’re Gambling',
  'build-a-calculator-that-sells-for-you': 'Build a Calculator That Sells for You, Not “How Much Roughly?”',
  'what-a-monthly-marketing-report-should-show': 'What a Monthly Marketing Report Should Actually Show',
  'seo-company-that-guarantees-page-one': 'SEO Companies That Guarantee Page One: What They Leave Out',
  'your-contact-form-is-losing-enquiries': 'Your Contact Form Is Probably Losing Inquiries',
  'redesign-starts-with-your-enquiries': 'Start a Website Redesign With Your Last 20 Inquiries',
  'who-owns-your-website': 'If You Can’t Log In to Your Domain, You Don’t Own Your Site',
  'google-business-profile-does-more-than-your-website': 'Your Google Business Profile Is Doing More Than Your Website',
  'nobody-waits-for-a-slow-website': 'Nobody Waits for a Slow Website, and Neither Does Google',
  'do-you-need-a-mobile-app': 'You Probably Don’t Need an App, Except in These Four Cases',
  'why-ai-follow-up-beats-working-harder': 'The Inquiries You Lose at 9pm, and Why Speed Beats Effort',
  'seo-keeps-working-after-you-stop-paying': 'SEO: The Only Channel That Works After You Stop Paying',
  'why-cheap-design-costs-more': 'Cheap Design Costs More: What Your Brand Says Before You Do',
}

// The AI search pillar page (src/data/aiSearchGuide.js has the copy).
export const aiSearchGuideSeo = {
  title: 'AI Search for Local Businesses: What to Fix First',
  description:
    'What Google, OpenAI, Anthropic and Perplexity say about how AI finds local businesses, what nobody outside them knows, and four steps to take first.',
}

// The website cost guide (src/data/websiteCostGuide.js has the copy). It speaks
// to owners anywhere in the US and uses Sarasota as the worked example.
export const websiteCostGuideSeo = {
  title: 'Small Business Website Cost: Our 2026 Prices',
  description:
    'What a small business website costs from us: published prices and build times, what changes the price, what is left out, and how to compare quotes.',
}

export const locationsHubTitle = 'Web Design & SEO Service Areas | Wavefront Studio'

// 1200x630 JPEG copies of the post cards, written by scripts/prerender.mjs.
// The on-site cards are webp, which LinkedIn's crawler will not display.
export const postShareImage = (post) => (post.image ? `/images/blog/og/${post.slug}.jpg` : null)

/* ------------------------------------------------------------------ */
/* Descriptions                                                        */
/* ------------------------------------------------------------------ */

// Search results show about 155 characters. These replace location
// descriptions that ran longer, using only facts each page already states.
// A slug that is not listed keeps the description from locations.js.
export const locationDescriptions = {
  'web-design-phoenix-az':
    'Websites, SEO and lead systems for businesses across the Valley, from our studio in Sarasota, Florida. We work with Arizona clients remotely.',
  'web-design-jacksonville-fl':
    "Websites, SEO and lead systems for Jacksonville businesses. We're in Sarasota, about 240 miles south, and we're upfront that we work with you remotely.",
  'web-design-denver-co':
    "Wavefront Studio builds websites, SEO and lead systems for Denver-area businesses. We're in Sarasota, Florida, working with you remotely.",
  'web-design-charlotte-nc':
    "Websites, SEO and lead systems for businesses across the Charlotte region. We're in Sarasota, Florida, and we work with you remotely.",
  'web-design-sarasota-fl':
    'Web design and website development for Sarasota small businesses, plus SEO, AI chatbots and quote calculators. Our studio is at 4363 Independence Ct.',
  'web-design-lakewood-ranch-fl':
    "Website design, SEO and marketing for Lakewood Ranch businesses on Main Street, at Waterside Place and in the CORE park. We're 15 minutes away in Sarasota.",
  'web-design-bradenton-fl':
    "Websites, SEO campaigns and lead systems for businesses in Bradenton and across Manatee County. We're 20 minutes down the Tamiami Trail in Sarasota.",
  'web-design-venice-fl':
    "Websites, SEO and lead systems for businesses on Venice Island, along Jacaranda and on the US 41 Bypass. We're 25 minutes north in Sarasota.",
  'web-design-north-port-fl':
    "Website design, SEO and webmaster services for North Port and Wellen Park businesses. We're 40 minutes north in Sarasota and can meet in person.",
  'web-design-palmetto-fl':
    "Websites, SEO and lead systems for Palmetto businesses on 10th Avenue West and along US 41 and US 301. We're half an hour south in Sarasota.",
  'web-design-osprey-nokomis-fl':
    "Websites, SEO and lead systems for Osprey and Nokomis businesses along US 41, Albee Road and the Laurel Road corridor. We're 15 minutes north in Sarasota.",
  'web-design-englewood-fl':
    "Web design, SEO and lead systems for Englewood businesses on West Dearborn Street, along SR 776 and on Manasota Key. We're 50 minutes north in Sarasota.",
  'web-design-st-petersburg-fl':
    "Websites, SEO and lead systems for St. Petersburg businesses in the EDGE District, Grand Central and Downtown. We're in Sarasota, under an hour away.",
  'web-design-raleigh-nc':
    'Websites, SEO and lead systems for businesses in Raleigh, Cary and the rest of Wake County, from our studio in Sarasota, Florida, working remotely.',
}

// The scraped legal pages carried their first heading as a description
// ("1. Introduction"), which is what Google would otherwise show.
export const legalDescriptions = {
  'terms-of-use':
    'The terms that govern your use of wavefrontstudiollc.com and the services and applications Wavefront Studio LLC provides.',
  'privacy-policy':
    'How Wavefront Studio LLC collects, uses, stores and protects the personal information you share through wavefrontstudiollc.com and our services.',
  'cookie-policy':
    'What cookies are, which ones wavefrontstudiollc.com uses and why, and how to opt out or block them, including by Global Privacy Control.',
  'sms-policy':
    'How the Wavefront Studio LLC text messaging program works, what you agree to when you opt in, and how we handle your mobile number.',
}
