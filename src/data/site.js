import { showElevated } from '../lib/pending.js'

// Nothing in this file is invented. Every claim is one the studio can back up:
// client reviews come live from Google, word for word, and project copy
// describes only work that is live at the linked address.

// www is what actually serves: the apex 308-redirects here. Every absolute URL
// the site declares about itself — canonical, og:url, JSON-LD, sitemap, robots —
// is built from this, so it has to name the host that answers with a 200.
export const siteOrigin = 'https://www.wavefrontstudiollc.com'

// The byline on every blog post, with a page of its own. `photo` stays null until
// a real photo of Daniel arrives; the page shows initials until then.
export const blogAuthor = {
  name: 'Daniel Michaelis',
  role: 'Wavefront Studio, Sarasota',
  path: '/about/daniel-michaelis/',
  photo: null,
}

// The one reply promise. Every page and form uses these words, so no two pages
// promise different things. Office hours are contact.hours below.
export const promise = {
  reply: 'We reply within 4 business hours, Monday to Friday, 8am to 5pm Eastern.',
  teardown: 'Your teardown arrives by email within 48 hours, Monday to Friday.',
  short: 'Reply within 4 business hours',
}

// The sister site that covers AI systems in depth. AI pages here link to it.
export const aiSite = { name: 'wavefrontstudio.ai', href: 'https://www.wavefrontstudio.ai/' }

// Site Manager: people build their own website there for free and pay when it
// goes live. The public pages are on `sites.`; clients sign in on `sitemanager.`.
const sitesOrigin = 'https://sites.wavefrontstudiollc.com'
export const siteManager = {
  home: `${sitesOrigin}/`,
  designs: `${sitesOrigin}/templates`,
  // One page per trade, listed in its sitemap.xml.
  trade: (slug) => `${sitesOrigin}/for/${slug}`,
  signIn: 'https://sitemanager.wavefrontstudiollc.com/',
}

export const contact = {
  phone: '+1 (941) 415-2595',
  phoneHref: 'tel:+19414152595',
  supportPhone: '+1 (941) 415-2595',
  email: 'info@wavefrontstudiollc.com',
  emailHref: 'mailto:info@wavefrontstudiollc.com',
  address: '4363 Independence Ct, Sarasota, FL 34234, United States',
  // Kept in step with openingHoursSpecification in src/data/seo.js.
  hours: 'Monday to Friday, 8am to 5pm Eastern',
  instagram: 'https://www.instagram.com/wavefront_studio/',
  instagramHandle: '@wavefront_studio',
  // The studio's own calendar: 30 minute calls, weekdays, with its team.
  booking: 'https://meeting-center.com/book/wavefront-studio',
  facebook: 'https://www.facebook.com/p/Wavefront-Studio-61593264447650/',
  // The Google Business Profile, without the tracking parameters on the shared link.
  googleProfile: 'https://www.google.com/maps/place/Wavefront+Studio+LLC/data=!4m2!3m1!1s0x0:0xbd4481c35228d5eb',
  maps: 'https://www.google.com/maps/place/4363+Independence+Ct,+Sarasota,+FL+34234,+USA/',
}

export const serviceLinks = [
  ['Web Development', '/web-development/'],
  ['Website SEO', '/seo-service/'],
  ['Mobile App', '/mobile-app-development/'],
  ['Social Media', '/social-media-strategy/'],
  ['Graphic Design', '/graphic-design/'],
  ['Digital Marketing', '/digital-marketing/'],
  ['Get a free teardown', '/free-website-audit/'],
  ['Lead Capture', '/lead-capture/'],
]

export const customWorkLinks = [
  ['AI Chatbot', '/ai-chatbot/'],
  ['Live Visualizer', '/live-visualizer/'],
  ['Custom Calculators', '/custom-calculators/'],
]

// The header follows realtimemarketing.com's layout: logo, five items, and a
// "Speak to the studio" button, with a Contact / Call / Menu bar fixed to the
// bottom on phones. The menus open in the style of the studio's sister site,
// wavefrontstudio.ai: Services as a wide panel (the core services with a line
// each, the custom work beside them, a panel through to the full list),
// Resources and Who we are as cards. Each child is [label, href, one line].
// The 404 page flattens `children` and `secondary.links`, so no href may
// appear twice anywhere in this list.
export const primaryNav = [
  {
    label: 'Services',
    href: '/services/',
    layout: 'mega',
    title: 'What we do',
    children: [
      ['Website development', '/web-development/', 'Fast sites that turn visits into calls and quote requests.'],
      ['SEO', '/seo-service/', 'Get found on Google Search and Maps.'],
      ['Lead capture systems', '/lead-capture/', 'Every inquiry reaches the right person right away.'],
      ['Digital marketing', '/digital-marketing/', 'The full growth engine: website, marketing and follow-up.'],
      ['Social media', '/social-media-strategy/', 'Managed accounts and content that keep you in view.'],
      ['Graphic design', '/graphic-design/', 'Logos, brand identities and print-ready files.'],
      ['Mobile apps', '/mobile-app-development/', 'iOS and Android apps for your customers or your team.'],
    ],
    secondary: {
      title: 'Built for one job',
      links: [
        ['AI chatbots', '/ai-chatbot/'],
        ['Live visualizer', '/live-visualizer/'],
        ['Custom calculators', '/custom-calculators/'],
        ['All custom work', '/custom-works/'],
        ['For contractors', '/home-service-contractor-websites/'],
      ],
    },
    feature: { kicker: 'Everything we build', title: 'Find the part of the job you need done.', label: 'See all services' },
  },
  {
    label: 'Work',
    href: null,
    layout: 'cards',
    children: [
      ['Resin Rock', '/resin-rock-case-study/', 'A network of sites feeding one lead system, for our sister company.'],
      ...(showElevated ? [['Elevated', '/elevated-case-study/', 'Two sites for a curbing and resin contractor.']] : []),
      ['All our work', '/portfolio/', 'Live sites, tools and lead systems we have built.'],
    ],
  },
  {
    label: 'Pricing',
    href: null,
    layout: 'cards',
    children: [
      ['Build your package', '/package-builder/', 'Pick the services you need and see the cost as you go.'],
      ['What a website costs', '/website-design-cost/', 'Our published prices and what changes them.'],
      ['Monthly website plan', '/website-plan/', 'A website we build, host and look after for a monthly fee.'],
      ['Free setup places', '/free-setup/', 'Setup fees waived for five businesses.'],
    ],
  },
  {
    label: 'Learn',
    href: null,
    layout: 'cards',
    children: [
      ['Blog', '/blog/', 'Plain advice on websites, search and answering leads.'],
      ['Get a free teardown', '/free-website-audit/', 'We go through your site and send you the fixes that matter.'],
      ['FAQs', '/faqs/', 'Straight answers on timelines, platforms and support.'],
      ['About us', '/about/', 'Who we are and where to find us in Sarasota.'],
    ],
  },
  { label: 'Contact', href: '/contact/' },
]

// The phone menu is one flat list in large type; the last line is the teardown.
export const mobileNav = [
  ['Growth Audit', '/growth-audit/'],
  ['Services', '/services/'],
  ['Our work', '/portfolio/'],
  ['Resin Rock case study', '/resin-rock-case-study/'],
  ['Prices', '/package-builder/'],
  ['Blog', '/blog/'],
  ['About us', '/about/'],
  ['Contact us', '/contact/'],
  ['Get a free teardown', '/free-website-audit/'],
]

// The button at the right of the header.
export const navCta = { label: 'Run my Growth Audit', href: '/growth-audit/' }

export const footerNav = {
  popularServices: [
    ['All Services', '/services/'],
    ['Web Development', '/web-development/'],
    ['App Development', '/mobile-app-development/'],
    ['Digital Marketing', '/digital-marketing/'],
    ['Graphic Design', '/graphic-design/'],
    ['Search Engine Optimization', '/seo-service/'],
    ['Lead Capture Systems', '/lead-capture/'],
    ['Growth Audit', '/growth-audit/'],
    ['Get a free teardown', '/free-website-audit/'],
  ],
  quickLinks: [
    ['All Custom Works', '/custom-works/'],
    ['AI Chatbot', '/ai-chatbot/'],
    ['Live Visualizer', '/live-visualizer/'],
    ['Custom Calculators', '/custom-calculators/'],
    ['Build Your Package', '/package-builder/'],
    ['Monthly Website Plan', '/website-plan/'],
    ['Website designs', siteManager.designs],
    ['Client sign in', siteManager.signIn],
    ['Agency, Freelancer or Builder?', '/compare/agency-freelancer-or-website-builder/'],
    ['Contact Us', '/contact/'],
    ['FAQs', '/faqs/'],
    ['Where we work', '/locations/'],
    ['For Concrete and Surfacing Contractors', '/concrete-surfacing-contractor-websites/'],
    ['For Roofing, HVAC and Plumbing', '/home-service-contractor-websites/'],
    ['For Distributors', '/distributor-websites/'],
  ],
  legal: [
    ['Terms of Use', '/terms-of-use/'],
    ['Privacy Policy', '/privacy-policy/'],
    ['Cookie Policy', '/cookie-policy/'],
    ['SMS Policy', '/sms-policy/'],
    // Meta Platform Terms 3.d.i.1 wants the deletion route "easily accessible
    // and clearly marked", which means a link of its own rather than a
    // paragraph inside the privacy policy.
    ['Delete Your Data', '/data-deletion/'],
    // The CPRA opt-out link. Its wording is set by the statute, so it is spelled
    // out in full rather than shortened to fit the row.
    ['Do Not Sell or Share My Personal Information', '/do-not-sell/'],
    // The client app's public home page, which Google's OAuth review checks.
    ['Client platform', '/platform/'],
  ],
}

export const footerCopy = {
  tagline: 'Websites, marketing and lead follow-up for local service businesses. Based in Sarasota, Florida.',
  copyright: 'Copyright © Wavefront Studio LLC. All rights reserved.',
}

// Client reviews are the live Google ones (/api/reviews/); there are no
// written testimonials of our own. Until they load the section points to the
// Google listing; if Google cannot be reached it is not shown.
export const testimonialsHeading = {
  title: 'What customers wrote about us on Google',
  copy: 'A selection from our Google listing, word for word.',
  // Shown while the reviews load, and to visitors without JavaScript.
  copyEmpty: 'They are on our Google listing, where we cannot change a word.',
}

// Google reviews the site leaves out, matched by full name, so a customer who
// shares a first name still shows. No overall rating or review count is shown
// anywhere, because it would include them.
export const hiddenReviewers = ['Scott Wren', 'Daniel Michaelis', 'Tony Dyke', 'Carla Louise', 'Muhammad Naveed']

export function isHiddenReviewer(name = '') {
  const full = name.trim().split(/\s+/).join(' ').toLowerCase()
  return hiddenReviewers.some((hidden) => hidden.toLowerCase() === full)
}

// The Google Business Profile (its permanent Maps link). The live rating and
// reviews come from /api/reviews/; this link works even when that is down.
export const googleListingUrl = 'https://www.google.com/maps?cid=13638168247481718251'

// Live client work, as the site chat describes it. The portfolio and case
// study pages have their own words (pages/CompanyPages.jsx, data/caseStudy.js).
export const projects = [
  { title: 'Connected websites with product pages, material calculators and a separate site for the rubber division', client: 'Resin Rock, our sister company', href: 'https://resinrock.com/' },
  { title: 'A system that sends each inquiry to the nearest available installer', client: 'Resin Rock, our sister company', href: 'https://resinrockleads.com/' },
  { title: 'An English and Arabic website for the Saudi market', client: 'Resin Rock Saudi Arabia, a Resin Rock distributor', href: 'https://resinrocksaudi.com/' },
]

// Every service with one line about it, for the city pages and the site chat.
export const offerings = [
  { name: 'Website development', href: '/web-development/', copy: 'Business sites, online stores and multi-site setups on WordPress, Shopify or custom code, built to load fast and turn visits into inquiries.' },
  { name: 'SEO', href: '/seo-service/', copy: 'Technical audits, keyword research, on-page fixes, link building and local SEO for Google Search and Maps.' },
  { name: 'AI chatbots', href: '/ai-chatbot/', copy: 'A chat assistant on your site that answers customer questions at any hour, qualifies the lead and books the appointment.' },
  { name: 'Lead capture systems', href: '/lead-capture/', copy: 'Forms and chat that collect the inquiry, ask the qualifying questions, create the CRM record and pass it to the right person while the customer is still interested.' },
  { name: 'Custom calculators', href: '/custom-calculators/', copy: 'Quote and material calculators for businesses that price by size, quantity or specification. The Scale plan adds ordering.' },
  { name: 'Live visualizer', href: '/live-visualizer/', copy: 'Customers upload a photo of their driveway, wall or room and see your products on it before they order.' },
  { name: 'Digital marketing', href: '/digital-marketing/', copy: 'Paid ads, email campaigns, content and the landing pages they point to.' },
  { name: 'Social media', href: '/social-media-strategy/', copy: 'Content calendars and managed accounts on Instagram, Facebook, LinkedIn and TikTok, with paid promotion where it earns its keep.' },
  { name: 'Graphic design', href: '/graphic-design/', copy: 'Logos, brand identities, social graphics and print-ready files.' },
  { name: 'Mobile apps', href: '/mobile-app-development/', copy: 'iOS and Android apps, from a first version for a startup to internal tools for your own team.' },
  { name: 'Free website teardown', href: '/free-website-audit/', copy: 'A person goes through your site on a phone, checks its speed and what Google shows for it, and writes down the fixes worth doing first.' },
]
