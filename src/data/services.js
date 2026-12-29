// The "Our Services" pages. Each entry carries its own direct answer, facts and
// list of bands, so no two pages are the same shape (src/pages/ServicePage.jsx).
// Every price comes from the package builder data, so a price change there
// changes these pages.

import { SERVICES } from './generated/packages.js'
import { aiSite, siteManager } from './site.js'
import { WEBSITE_PLAN, WEBSITE_PLAN_PATH } from './websitePlan.js'

const pack = (id) => SERVICES.find((item) => item.id === id)
const tierOf = (id, index = 0) => pack(id).tiers[index]
const usd = (n) => `$${n.toLocaleString('en-US')}`
// "$4,500", "$500 a month" or "$2,500 setup, then $150 a month".
const priceText = ({ s, m }) => (s && m ? `${usd(s)} setup, then ${usd(m)} a month` : m ? `${usd(m)} a month` : usd(s))

const web = pack('web')
const carePlan = web.addons.find((item) => item.l === 'Website care plan').p

const sisterSite = {
  image: '/images/work/rr-bound.webp',
  alt: 'The resin bound page on resinrock.com, with buttons to shop kits or find an installer',
  caption: 'Resin Rock is a related company. We built this site and the others in its network.',
}

export const services = [
  {
    slug: 'web-development',
    // What the service covers; also read by src/data/repReferral.js, by position.
    features: ["Fully custom responsive design for all devices","SEO-optimized structure and clean code","E-commerce and online store development","Multi-site and multi-page ecosystems","Custom calculators and interactive tools","Fast loading speed and performance optimization","CMS integration for easy content management","Ongoing maintenance and technical support"],
    nav: 'Web Development',
    name: 'Website Development',
    subhead: 'Websites for local service businesses that turn visits into calls and quote requests',
    metaTitle: 'Web Design for Contractors and Small Businesses',
    metaDescription: `Small business website design for contractors and service companies across the US. Sites from ${usd(tierOf('web').s)}, usually built in 1 to 8 weeks.`,
    h1: 'Web design for contractors and small service businesses',
    answer: `Wavefront Studio, in Sarasota, Florida, designs and builds websites for roofers, pavers, HVAC, floor coating, landscaping and other local service businesses across the United States. A site starts at ${usd(tierOf('web').s)} and the usual build takes 1 to 8 weeks, depending on how many pages you need.`,
    facts: [
      ['Starts at', `${usd(tierOf('web').s)}, one-time`],
      ['Build time', '1 to 8 weeks by size'],
      ['Built for', 'Owner-run and growing service businesses'],
    ],
    hero: {
      alt: 'Wavefront Studio video about website development',
      video: '/videos/web-development-ad-v2.mp4',
      description: 'Why most business websites bring in nothing, and how Wavefront Studio builds sites where visitors understand you and the next step is one tap.',
      uploadDate: '2026-10-23',
      duration: 'PT15S',
      captions: '/videos/web-development-ad-v2.vtt',
      poster: '/videos/web-development-poster-v2.webp',
    },
    visual: { type: 'shot', ...sisterSite },
    bands: [
      {
        type: 'rows',
        title: 'What the site has to do on a phone',
        lede: 'Most of your customers look you up on one, often between other jobs. The site is built around that visit.',
        items: [
          ['Say what you do and where', 'Your services and the towns you cover are in the first screen, in plain words that match what people type.'],
          ['Make the next step one tap', 'A call button and a short quote form on every page, so nobody has to hunt for how to reach you.'],
          ['Load quickly on mobile data', 'Pages are built light and tested on a phone before launch.'],
          ['Give search engines clear pages', 'One page per service, real headings, titles and descriptions, and structured data that matches what is on the page.'],
          ['Stay editable', 'We build on WordPress, Shopify, WooCommerce or custom code, whichever suits how you will update it.'],
          ['Keep working after launch', `An optional care plan covers updates, security monitoring and fixes for ${usd(carePlan)} a month.`],
        ],
      },
      {
        type: 'tiers',
        service: 'web',
        title: 'What a website costs',
        lede: 'The same three tiers as our package builder. Your written quote confirms scope, price and timeline before you commit.',
        rows: ['Pages included', 'Design approach', 'Est. delivery', 'Copywriting support', 'Revision rounds', 'E-commerce store'],
        link: ['Compare quotes with our website cost guide', '/website-design-cost/'],
      },
      {
        type: 'engine',
        title: 'The site brings people in. Someone still has to answer.',
        lede: 'A new website does little if the form lands in an inbox nobody reads until Monday. We can connect it to a system that answers and records each lead.',
        links: [
          ['Lead capture systems', '/lead-capture/'],
          ['AI chatbot', '/ai-chatbot/'],
          ['How the growth engine fits together', '/digital-marketing/'],
        ],
      },
      {
        type: 'steps',
        title: 'How a build runs',
        items: [
          ['We look first', 'We read your current site and Google profile and talk about what you sell and who buys it. Sometimes a few fixes beat a rebuild, and we will say so.'],
          ['You approve a written quote', 'Pages, features, price and timeline in writing. Builds are typically billed 50% to start and 50% on delivery.'],
          ['We build where you can watch', 'You see previews while pages come together, so you can change direction before anything goes live.'],
          ['You sign it off', 'Nothing launches until you say so. After launch we can handle updates and fixes.'],
        ],
      },
      { type: 'video', title: 'The short version, on video', lede: 'Fifteen seconds on what a website for a service business needs to do. It has captions and a transcript.' },
      {
        type: 'compare',
        title: 'Agency, freelancer or website builder?',
        lede: 'A builder can be the right choice for a new business with one service and more time than budget. Read the comparison before you hire anyone, us included.',
        more: `You can also build your own for free on one of our designs. Once it goes live, it is on our ${usd(WEBSITE_PLAN.monthly)} a month website plan, with a ${WEBSITE_PLAN.minMonths} month minimum.`,
        links: [
          ['See the full comparison', '/compare/agency-freelancer-or-website-builder/'],
          ['Build your own website for free', siteManager.home],
          ['What the website plan includes', WEBSITE_PLAN_PATH],
        ],
      },
      {
        type: 'statement',
        title: 'We can’t tell you how many leads you will get.',
        lede: 'That depends on your market, your prices, your reviews and how fast you answer. What we do put in writing is the build: the pages, the price and the timeline. Anything extra gets its own quote before we start on it.',
        links: [['Work out what your missed inquiries are worth', '/growth-audit/']],
      },
    ],
    form: { heading: 'Tell us about your website', copy: 'Your web address and what bugs you about it. That is enough to start.' },
    faqs: [
      ['How long does a website take?', 'Our published estimates are 1 to 2 weeks for a Launch site, 3 to 5 weeks for Grow and 6 to 8 weeks for Scale. Content that arrives late can move a build.'],
      ['Do you work with businesses outside Florida?', 'Yes. We are in Sarasota and work by phone and video with clients elsewhere in the United States.'],
      ['We already have a site. Do we need a new one?', 'Not always. Run the Growth Audit or ask for a free teardown, and we will tell you if a few fixes would do.'],
      ['How is it billed?', 'One-time builds are typically billed 50% to start and 50% on delivery. Monthly services have a recommended minimum of three months.'],
      ['Is the website mine if I leave?', 'Yes. Our hosting stops when you go, so the site is offline until you set it up with a new host. The $1 website has its own terms.'],
    ],
    related: [
      ['Websites for concrete and surfacing contractors', '/concrete-surfacing-contractor-websites/'],
      ['Websites for roofing, HVAC and plumbing companies', '/home-service-contractor-websites/'],
      ['Web design in Sarasota', '/web-design-sarasota-fl/'],
      ['What a website costs', '/website-design-cost/'],
    ],
    cta: { title: 'Find where your current site loses inquiries', copy: 'Seven questions about calls, forms and follow-up. If the website is not the weak spot, it will say so.' },
  },

  {
    slug: 'seo-service',
    // What the service covers; also read by src/data/repReferral.js, by position.
    features: ["Technical SEO audits","Keyword research and competitor analysis","On-page optimization and meta tag strategy","Backlink building from relevant, real sites","Local SEO and Google Business optimization","Page speed and Core Web Vitals improvement","Monthly reporting and keyword tracking","Content strategy and blog optimization"],
    nav: 'Website SEO',
    name: 'Search Engine Optimization',
    subhead: 'Local SEO for service businesses, on Google and in AI answers',
    metaTitle: 'SEO for Local Service Businesses | Wavefront Studio',
    metaDescription: `Local SEO for contractors and service businesses across the US: technical fixes, service pages and Google Business Profile work, from ${usd(tierOf('seo').m)} a month.`,
    h1: 'SEO for local service businesses',
    answer: `SEO is the monthly work that helps people nearby find you when they search for what you do: fixing the site, writing clear service and town pages, and keeping your Google Business Profile accurate. It starts at ${usd(tierOf('seo').m)} a month. Search takes time, so we recommend at least three months. Wavefront Studio does this from Sarasota, Florida, for service businesses across the United States.`,
    facts: [
      ['Starts at', `${usd(tierOf('seo').m)} a month`],
      ['How long', '3 month minimum recommended'],
      ['Built for', 'Businesses that serve a set area'],
    ],
    hero: {
      alt: 'Wavefront Studio video about showing up on Google',
      video: '/videos/seo-google-presence-ad.mp4',
      description: 'How Wavefront Studio helps customers find your business when they search on Google, and the online presence assessment to see where you stand.',
      uploadDate: '2026-09-22',
      duration: 'PT32S',
      // Transcribed with Whisper (small.en), checked and punctuated by hand.
      captions: '/videos/seo-google-presence-ad.vtt',
      poster: '/videos/seo-google-presence-poster.webp',
    },
    visual: {
      type: 'shot',
      image: '/images/gallery/saudi-1080.webp',
      large: '/images/gallery/saudi-2160.webp',
      alt: 'The Resin Rock Saudi Arabia homepage, with a globe and a button for Arabic',
      caption: 'Resin Rock Saudi Arabia, a distributor of our sister company. Its major cities have their own pages, and we handle the technical SEO.',
    },
    bands: [
      {
        type: 'rows',
        title: 'What happens each month',
        lede: 'The amount of each depends on your tier. The list does not change.',
        items: [
          ['Technical checks and fixes', 'Crawl errors, broken links, slow pages and anything that keeps Google from reading a page.'],
          ['Service and town pages', 'A clear page for each thing you sell, written for the places you actually serve.'],
          ['Google Business Profile', 'Categories, services, photos and hours kept accurate, because it is often the first thing a customer sees.'],
          ['Links and listings', 'Mentions from relevant, real sites and a consistent name, address and phone number. No bought links.'],
          ['A report you can read', 'What we changed, what moved and what we plan next.'],
        ],
      },
      {
        type: 'tiers',
        service: 'seo',
        title: 'SEO prices and what is in each',
        lede: 'Monthly, taken from our package builder. A one-time technical audit is also available on its own.',
        rows: ['Keywords targeted', 'On-page optimization', 'Google Business Profile', 'Content articles / mo', 'Link building / off-page', 'Local citations', 'Reporting', 'Dedicated strategist'],
        link: ['Add it to a package and see the total', '/package-builder/'],
      },
      {
        type: 'steps',
        title: 'The first three months',
        items: [
          ['Find what is broken', 'A technical audit, a look at your competitors and the searches your customers use.'],
          ['Fix and write', 'Repair the problems, then build or rewrite the pages that match those searches.'],
          ['Measure and adjust', 'Compare calls, form entries and rankings with where you started, and change the plan if it is not working.'],
        ],
      },
      {
        type: 'split',
        title: 'Getting named in AI answers',
        lede: 'People now ask ChatGPT, Gemini and Perplexity who to call. Those tools read much of the same material as search: your site, your Google profile and what others say about you.',
        items: [
          ['Let the crawlers in', 'We check that search and AI crawlers can reach your pages.'],
          ['Say the same thing everywhere', 'Your site, profile and listings should agree on what you do and where.'],
          ['Check, then record', 'We ask a fixed set of questions about your services each month and note which businesses are named. It is a measurement, not a guarantee.'],
        ],
        links: [['Our guide to AI search', '/ai-search-visibility/'], [`AI in more depth at ${aiSite.name}`, aiSite.href]],
      },
      {
        type: 'compare',
        title: 'SEO or ads first?',
        lede: 'Ads can bring calls this week and stop when you stop paying. SEO is slower and its pages stay up. If cash is tight and you need work now, ads or a fixed Google profile may come first.',
        links: [['Read how to choose by cash flow', '/google-ads-or-seo/']],
      },
      {
        type: 'limits',
        title: 'What we will not promise',
        items: [
          ['First place', 'No one can guarantee a position. Be wary of anyone who does.'],
          ['A date', 'Movement depends on your competition, your site and your market.'],
          ['That an AI tool will name you', 'We can make you easy to find and describe. The answer is theirs.'],
        ],
      },
      { type: 'video', title: 'Showing up on Google, in half a minute', lede: 'A short video about where customers look. The assessment it mentions is our free Growth Audit.' },
    ],
    form: { heading: 'Ask about SEO', copy: 'Your web address and the towns you want work from.' },
    faqs: [
      ['How long before SEO shows results?', 'It varies with your competition and where you start. We recommend at least three months before you judge it, and we report what moved along the way.'],
      ['Can you do SEO on a site you did not build?', 'Often, yes. We audit it first and tell you if the site itself is holding it back.'],
      ['Do you only work with Florida businesses?', 'No. We are in Sarasota and do SEO for businesses elsewhere in the United States by phone and video.'],
    ],
    related: [
      ['Web design for contractors', '/web-development/'],
      ['Websites for roofing, HVAC and plumbing companies', '/home-service-contractor-websites/'],
      ['SEO and web design in Sarasota', '/web-design-sarasota-fl/'],
      ['SEO prices in our cost guide', '/website-design-cost/#seo'],
    ],
    cta: { title: 'See where search is losing you work', copy: 'Seven questions with your own numbers. You see the answer before we ask who you are.' },
  },

  {
    slug: 'mobile-app-development',
    nav: 'Mobile App',
    name: 'Mobile App Development',
    subhead: 'iOS and Android apps for your customers or your own crews',
    metaTitle: 'Custom Mobile App Development | Wavefront Studio',
    metaDescription: `iOS and Android apps for your customers or your crews, from a first version to a finished product. Builds start at ${usd(tierOf('app').s)}.`,
    h1: 'Mobile apps for your customers or your crews',
    answer: `We design and build iOS and Android apps, such as booking tools for customers or job tools for your own staff. A first version on one platform starts at ${usd(tierOf('app').s)}. Many businesses do better with a good mobile website, and we will tell you if that is you.`,
    facts: [
      ['Starts at', `${usd(tierOf('app').s)}, one-time`],
      ['Platforms', 'iOS, Android or both'],
      ['Built for', 'Repeat customers and field work'],
    ],
    hero: {
      alt: 'Wavefront Studio video about mobile app development',
      video: '/videos/mobile-app-ad-v2.mp4',
      description: 'Wavefront Studio designs and builds iOS and Android apps for your customers or your team, from first version to finished product.',
      uploadDate: '2026-10-23',
      duration: 'PT14S',
      captions: '/videos/mobile-app-ad-v2.vtt',
      poster: '/videos/mobile-app-poster-v2.webp',
    },
    visual: { type: 'video' },
    bands: [
      {
        type: 'rows',
        title: 'Do you need an app at all?',
        lede: 'An app earns its place when people will open it again and again.',
        items: [
          ['Your own crews use it daily', 'Job lists, photos, notes and sign-offs in one place.'],
          ['Customers come back often', 'Booking, reordering or checking the status of a job.'],
          ['You need the phone itself', 'Camera, location or notifications that a web page handles poorly.'],
        ],
        links: [['Four cases where an app makes sense', '/do-you-need-a-mobile-app/']],
      },
      {
        type: 'tiers',
        service: 'app',
        title: 'App prices',
        lede: 'One-time build prices from our package builder. A maintenance retainer is optional.',
        rows: ['Platforms', 'Screens included', 'User accounts & login', 'API / integrations', 'Push notifications', 'Admin panel / dashboard', 'Post-launch support'],
        link: ['Price it with other services', '/package-builder/'],
      },
      {
        type: 'steps',
        title: 'From idea to app store',
        items: [
          ['Sketch the screens', 'We agree what the app does and draw it before any code.'],
          ['Build and test', 'In React Native, Flutter or native code, depending on what the job needs.'],
          ['Submit and support', 'We handle App Store and Google Play submission, then fixes and updates.'],
        ],
      },
    ],
    form: { heading: 'Describe the app', copy: 'Who will use it and what they need to do. A few lines is enough.' },
    related: [
      ['Web design for contractors', '/web-development/'],
      ['Lead capture systems', '/lead-capture/'],
      ['Websites for distributors', '/distributor-websites/'],
    ],
    cta: { title: 'Start with the problem, not the app', copy: 'Run the Growth Audit first. An app is a big spend, and a form that gets answered may do the same job.' },
  },

  {
    slug: 'social-media-strategy',
    // What the service covers; also read by src/data/repReferral.js, by position.
    features: ["Content calendar planning and scheduling","Instagram, Facebook, TikTok, LinkedIn, and YouTube","Professional graphic design and video content","Hashtag research and audience targeting","Paid social media advertising and promotions","Community management and engagement","Monthly analytics reports and performance reviews","Brand voice development and messaging consistency"],
    nav: 'Social Media',
    name: 'Social Media Management',
    subhead: 'Posting planned around the work you want more of',
    metaTitle: 'Social Media Management for Local Businesses',
    metaDescription: `Social media planning, posting and replies on Instagram, Facebook, LinkedIn and TikTok for local service businesses, from ${usd(tierOf('social').m)} a month.`,
    h1: 'Social media management for local service businesses',
    answer: `We plan your posts, make them, publish them and reply to comments and messages, so your pages show recent work when a customer checks you out. It starts at ${usd(tierOf('social').m)} a month.`,
    facts: [
      ['Starts at', `${usd(tierOf('social').m)} a month`],
      ['Platforms', '2 to 4 or more, by tier'],
      ['Built for', 'Owners with no time to post'],
    ],
    hero: {},
    bands: [
      {
        type: 'tiers',
        service: 'social',
        title: 'What each month includes',
        lede: 'From our package builder. Paid ad management is an add-on.',
        rows: ['Platforms managed', 'Posts per month', 'Custom reels / video', 'Content calendar', 'Stories & engagement', 'Paid boost / ad setup', 'Monthly report'],
        link: ['Price it with other services', '/package-builder/'],
      },
      {
        type: 'rows',
        title: 'What we need from you',
        lede: 'Real work photographs better than anything we could make up.',
        items: [
          ['Photos from the job', 'Before, during and after. A phone is fine.'],
          ['Access to your accounts', 'They stay yours. We work inside them.'],
          ['A quick yes or no', 'You approve the calendar, and we keep it on schedule.'],
        ],
        links: [['Why posting alone is not a strategy', '/posting-is-not-a-social-media-strategy/']],
      },
    ],
    form: { heading: 'Tell us about your pages', copy: 'Which accounts you have and what you would like them to bring in.' },
    related: [
      ['Graphic design', '/graphic-design/'],
      ['Digital marketing and ads', '/digital-marketing/'],
      ['Websites for concrete and surfacing contractors', '/concrete-surfacing-contractor-websites/'],
    ],
    cta: { title: 'Find out if social is the thing to fix', copy: 'The Growth Audit asks where your inquiries come from now and what happens to them.' },
  },

  {
    slug: 'graphic-design',
    // What the service covers; also read by src/data/repReferral.js, by position.
    features: ["Custom logo design and full brand identity","Social media graphics and reusable templates","Business cards, flyers, brochures, and menus","Packaging, labels, and product design","Website banners, ad creatives, and email headers","Brand guidelines and style documentation","Print-ready and digital-ready file delivery","Revision rounds in every package, unlimited within scope on the largest"],
    nav: 'Graphic Design',
    name: 'Graphic Design',
    subhead: 'Logos and print files that look like one business everywhere',
    metaTitle: 'Logo and Graphic Design for Small Businesses',
    metaDescription: `Logos, brand identity and print files for service businesses, so trucks, shirts, cards and your website match. From ${usd(tierOf('design').s)}.`,
    h1: 'Logo and graphic design that matches your trucks and your site',
    answer: `We design logos, brand colors and the files your printer asks for, so the truck, the shirt, the yard sign and the website look like the same company. Design starts at ${usd(tierOf('design').s)}.`,
    facts: [
      ['Starts at', `${usd(tierOf('design').s)}, one-time`],
      ['You receive', 'Print and screen files'],
      ['Built for', 'New businesses and tired brands'],
    ],
    hero: {},
    bands: [
      {
        type: 'rows',
        title: 'What we design',
        lede: 'Each piece uses the same logo, colors and type.',
        items: [
          ['Logo and brand identity', 'With simple guidelines so the next printer gets it right.'],
          ['Print', 'Business cards, flyers, brochures, yard signs, menus and packaging.'],
          ['Vehicles and events', 'Wrap artwork and trade show banners.'],
          ['Screens', 'Social templates, ad images, website banners and email headers.'],
        ],
      },
      {
        type: 'tiers',
        service: 'design',
        title: 'Design prices',
        lede: 'One-time prices from our package builder.',
        rows: ['Logo concepts', 'Brand guidelines', 'Business card / stationery', 'Social media templates', 'Print / packaging collateral', 'Revision rounds'],
        link: ['Price it with other services', '/package-builder/'],
      },
    ],
    form: { heading: 'Tell us what needs designing', copy: 'What you have now and where it has to appear.' },
    related: [
      ['Social media management', '/social-media-strategy/'],
      ['Web design', '/web-development/'],
      ['Why cheap design costs more', '/why-cheap-design-costs-more/'],
    ],
    cta: { title: 'See the rest of what customers see', copy: 'The Growth Audit looks past the logo, at calls, forms and replies.' },
  },

  {
    slug: 'digital-marketing',
    // What the service covers; also read by src/data/repReferral.js, by position.
    features: ["Google Ads search, display, and shopping campaigns","Facebook, Instagram, and TikTok advertising","Email marketing and automated drip sequences","Sales funnel design and conversion optimization","Landing page creation and A/B testing","Audience targeting, retargeting, and lookalike campaigns","Detailed analytics, tracking, and ROI reporting","Monthly strategy reviews and ongoing optimization"],
    nav: 'Digital Marketing',
    name: 'Digital Marketing',
    subhead: 'A website, marketing and a system that answers leads, working together',
    metaTitle: 'Digital Marketing for Service Businesses',
    metaDescription: `Google Ads, paid social and email for service businesses, connected to your website and the system that answers leads. From ${usd(tierOf('mkt').m)} a month.`,
    h1: 'Digital marketing that ends in an answered lead',
    answer: `We run Google Ads, paid social and email for service businesses, and connect them to the website and the system that answers each lead. Management starts at ${usd(tierOf('mkt').m)} a month. Your ad spend is paid to the ad platform on top of that.`,
    facts: [
      ['Starts at', `${usd(tierOf('mkt').m)} a month`],
      ['Ad spend', 'Billed by the ad platform'],
      ['Built for', 'Businesses ready to pay for more calls'],
    ],
    hero: {},
    bands: [
      {
        type: 'rows',
        title: 'The three parts of the growth engine',
        lede: 'When we say growth engine we mean these three together. You can buy any one of them on its own.',
        items: [
          ['The website', 'Where people land. It has to explain the job, show your work and ask for the next step.', ['Web design', '/web-development/']],
          ['The marketing', 'How people find you: search, ads, social and email.', ['SEO', '/seo-service/']],
          ['The answering system', 'What happens after they ask: a reply, a record and the right person alerted.', ['Lead capture', '/lead-capture/']],
        ],
      },
      {
        type: 'steps',
        dots: true,
        title: 'Follow one lead',
        lede: 'An example of how the three connect. Your version depends on your trade and your team.',
        items: [
          ['Someone searches', 'They find your ad or your page and open it on a phone.'],
          ['The page answers the obvious questions', 'What you do, where you work and how to ask for a price.'],
          ['The system records it', 'The form or chat creates a record with the source attached.'],
          ['A person follows up', 'The owner or estimator gets an alert and calls back.'],
          ['The result is counted', 'You see which campaign brought the job, so money moves to what works.'],
        ],
      },
      {
        type: 'tiers',
        service: 'mkt',
        title: 'Marketing prices',
        lede: 'Monthly management from our package builder. Ad spend is separate.',
        rows: ['Ad channels managed', 'Ad spend managed up to', 'Landing page optimization', 'Email campaign / nurture', 'A/B testing & retargeting', 'Reporting'],
        link: ['Build a package with all three parts', '/package-builder/'],
      },
      {
        type: 'statement',
        title: 'If inquiries wait until tomorrow, more ads will not fix it.',
        lede: 'So we look at how fast you reply before we suggest a budget. We will not quote you a cost per lead up front either. It depends on your market, your competitors and your offer, and once the ads run, your report shows the real one.',
        links: [['How lead capture works', '/lead-capture/']],
      },
    ],
    form: { heading: 'Tell us where you spend now', copy: 'What you spend now and what came of it.' },
    related: [
      ['AI chatbot', '/ai-chatbot/'],
      ['Websites for roofing, HVAC and plumbing companies', '/home-service-contractor-websites/'],
      ['Marketing in Sarasota', '/web-design-sarasota-fl/'],
      ['What a website costs', '/website-design-cost/'],
    ],
    cta: { title: 'Find the leak before buying more traffic', copy: 'The free Growth Audit takes about two minutes and uses the numbers in your head.' },
  },

  {
    slug: 'free-audit',
    // The teardown has its own page (/free-website-audit/); /free-audit/
    // redirects there (vercel.json). Hubs and the assistant link here.
    href: '/free-website-audit/',
    nav: 'Free teardown',
    name: 'Free website teardown',
    subhead: 'A written look at your website by email',
    metaTitle: 'Free Website Teardown | Wavefront Studio',
    metaDescription: 'A free written review of your website’s mobile use, search basics and inquiry path, with what to fix first. Sent by email within 48 hours on business days.',
    hero: {
      alt: 'Wavefront Studio video about the free website audit',
      video: '/videos/free-audit-ad-v2.mp4',
      description: 'Your website may be costing you enquiries. The free audit checks mobile, speed, search visibility and your enquiry path, then lists what to fix first.',
      uploadDate: '2026-10-23',
      duration: 'PT13S',
      captions: '/videos/free-audit-ad-v2.vtt',
      poster: '/videos/free-audit-poster-v2.webp',
    },
    bands: [],
  },

  {
    slug: 'lead-capture',
    nav: 'Lead Capture',
    name: 'Lead Capture Systems',
    subhead: 'Catch each inquiry, sort it and get it to the right person',
    metaTitle: 'Lead Capture Systems for Service Businesses',
    metaDescription: `Forms, chat and routing that record each inquiry and alert the right person, so fewer leads go cold. Systems start at ${priceText(tierOf('lead'))}.`,
    h1: 'Lead capture systems that get inquiries to the right person',
    answer: `A lead capture system collects inquiries from your website and chat, asks a few useful questions, saves a clean record and alerts whoever should reply. It starts at ${priceText(tierOf('lead'))}.`,
    facts: [
      ['Starts at', priceText(tierOf('lead'))],
      ['Feeds it', 'Forms, landing pages and chat'],
      ['Built for', 'Teams that miss calls on the job'],
    ],
    hero: {
      alt: 'Wavefront Studio video about lead capture',
      video: '/videos/lead-capture-ad-v2.mp4',
      description: "The click isn't the win, the reply is. Wavefront Studio captures each enquiry, qualifies it and alerts the right person right away.",
      uploadDate: '2026-10-23',
      duration: 'PT12S',
      captions: '/videos/lead-capture-ad-v2.vtt',
      poster: '/videos/lead-capture-poster-v2.webp',
    },
    visual: { type: 'record' },
    bands: [
      {
        type: 'rows',
        title: 'What it can take off your plate',
        lede: 'Each system is scoped to the channels and handoffs your team uses.',
        items: [
          ['Ask the right questions', 'Job type, town, timing and anything else you need before calling back.'],
          ['Alert someone at once', 'By email, text or app, depending on the tier.'],
          ['Keep one clean record', 'Contact details, request, source and consent in the same place.'],
          ['Route by rule', 'By service, area or who is on duty.'],
          ['Follow up', 'Timed messages to people who asked and went quiet, where they have agreed to hear from you.'],
          ['Hand off to a person', 'Pricing exceptions and sensitive questions go to your team.'],
        ],
      },
      {
        type: 'tiers',
        service: 'lead',
        title: 'Lead system prices',
        lede: 'A setup fee and monthly management, from our package builder.',
        rows: ['Lead capture sources', 'Lead routing', 'Notifications', 'CRM integration', 'Auto follow-up sequences', 'Reporting dashboard'],
        link: ['Price it with other services', '/package-builder/'],
      },
      {
        type: 'split',
        title: 'Built once for a related company',
        lede: 'For Resin Rock, a related company, we built a lead network where inquiries from several sites are routed to the nearest installer.',
        items: [['Your version', 'Smaller or larger, the path is the same: capture, sort, alert, follow up.']],
        links: [['See the work', '/portfolio/'], [`How AI agents handle replies, at ${aiSite.name}`, aiSite.href]],
      },
      { type: 'video', title: 'What happens after somebody presses send', lede: 'A 12 second video with captions and a transcript.' },
    ],
    form: { heading: 'Tell us where leads go cold', copy: 'Who is supposed to call people back, and when it goes wrong.' },
    faqs: [
      ['What channels can feed the lead capture system?', 'Website forms, landing pages, chatbots, email, text and social entry points, when those platforms support a secure connection.'],
      ['Can leads be assigned automatically?', 'Yes. Rules can use service type, location, availability, urgency or a named owner. Each lead can also trigger an alert and create a task for follow-up.'],
      ['Will it work with our current CRM?', 'Often, yes. We first check its supported integrations, required fields and security. If a direct connection is not a good fit, we suggest another way.'],
      ['Does AI replace our sales team?', 'No. AI can collect approved details, answer set questions and prepare a handoff. Your team keeps pricing, judgment calls and the relationship.'],
      ['Does lead capture guarantee more leads?', 'No. It helps you keep the inquiries you already get. Volume still depends on your traffic, offer and market.'],
      ['How is consent recorded?', 'When a form includes an opt-in, the system can store the consent, time, page and related details. What the law requires depends on the channel.'],
    ],
    faqSchema: true,
    related: [
      ['AI chatbot', '/ai-chatbot/'],
      ['Websites for distributors and multi-location companies', '/distributor-websites/'],
      ['Web design', '/web-development/'],
      ['Sarasota web design and lead systems', '/web-design-sarasota-fl/'],
    ],
    cta: { title: 'See how many inquiries slip away', copy: 'Put in how many you get and how many nobody answers. The Growth Audit does the rest.' },
  },
]

export const serviceBySlug = Object.fromEntries(services.map((service) => [service.slug, service]))
