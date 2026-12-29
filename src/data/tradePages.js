// Three landing pages for the Dec 18, 2026 playbook (section 03, "Trade-specific landing pages").
// Every price comes from the package builder data (generated/packages.js), so a price change
// there changes these pages. The worked examples in `payback` use a made-up job value that the
// copy says is an example; nothing here promises rankings, a lead count or a result.
import { SERVICES } from './generated/packages.js'
import { money } from '../packageQuote.js'
import { siteManager } from './site.js'

const service = (id) => SERVICES.find((item) => item.id === id)
const tier = (id, name) => service(id).tiers.find((item) => item.n === name)

// "$4,500", "$500 a month", or "$1,500 setup, then $99 a month".
function priceOf(id, name, { from = false } = {}) {
  const { s, m } = tier(id, name)
  const prefix = from ? 'from ' : ''
  if (s && m) return `${prefix}${money(s)} setup, then ${money(m)} a month`
  if (m) return `${prefix}${money(m)} a month`
  return `${prefix}${money(s)}`
}

const web = (name) => ({ name: `${name} website`, price: priceOf('web', name), key: `web-${name}` })

const calc = tier('calc', 'Launch')
const emailPlan = service('email').tiers[0]

export const tradePages = [
  {
    slug: 'concrete-surfacing-contractor-websites',
    short: 'concrete and surfacing contractors',
    metaTitle: 'Websites for Concrete and Surfacing Contractors',
    metaDescription: 'Websites for concrete coating and surfacing contractors across the US, with a clear way for customers to reach you while your crew is on a job.',
    h1: 'Your crew is on a job, and the next customer is calling someone else.',
    lede: `Many concrete and surfacing owners get work from referrals and miss calls while they pour, seal and lay. We build websites and inquiry paths for contractors anywhere in the US. Websites start at ${money(tier('web', 'Launch').s)}.`,
    links: [['Web design for contractors', '/web-development/'], ['Local SEO', '/seo-service/'], ['Lead capture', '/lead-capture/'], ['A product visualizer for your finishes', '/live-visualizer/']],
    leaksHeading: 'Where a pour day costs you the next job',
    leaks: [
      ['Calls go to voicemail', 'You cannot answer on site. Someone searching tonight rings the next contractor on the list, and never leaves a message.'],
      ['The site does not say what to do next', 'A brochure with no clear way to ask for a price. People read it, shrug, and go back to Google.'],
      ['Nothing shows your local work', 'No jobs near them, a thin Google profile and few photos. A referral who checks you out finds very little.'],
    ],
    buildsHeading: 'The parts that keep your phone covered',
    builds: [
      { ...web('Grow'), copy: 'Built around your jobs, your area and one clear way to ask for a quote.' },
      { name: 'Website SEO', price: priceOf('seo', 'Launch'), key: 'seo', copy: 'Local search work and your Google Business Profile kept up to date.' },
      { name: 'AI chatbot', price: priceOf('bot', 'Launch'), key: 'bot', copy: 'Answers questions at any hour and takes the customer’s name and number while you are busy.' },
      { name: 'Quote calculator', price: `from ${money(calc.s)}`, key: 'calc', copy: 'Customers get a ballpark before you drive out, so you visit people who already know the range.' },
    ],
    designs: [
      ['Concrete website designs you can edit yourself', siteManager.trade('concrete')],
      ['Epoxy and resin floor website designs', siteManager.trade('flooring')],
    ],
    payback: {
      title: 'Put your job value next to the price',
      body: [
        `Take what one booked job is worth to you. Say it is $3,000. Two extra jobs would bring in more than the Grow website costs (${priceOf('web', 'Grow')}).`,
        'That is an example, not a forecast, and it counts sales. Check it against what you keep from a job. No studio can promise you a number of leads or a place on Google. What we can promise is the build: pages that load fast on a phone, clear titles and headings, and a form that works at 9 at night. Google profile upkeep is part of monthly SEO.',
      ],
    },
    faqs: [
      ['Do you promise first place on Google?', 'No. Nobody can. We do the work that gives you a fair chance, and we show you the calls and form inquiries the site brings in.'],
      ['I only get work by referral. Do I need this?', 'Referrals check you out online before they call. If they find an old site or a bare Google profile, some of them go elsewhere. It also helps in the slow months.'],
      ['Can I start smaller?', `Yes. A ${tier('web', 'Launch').n} website is ${money(tier('web', 'Launch').s)}, and you can add the rest when inquiries grow.`],
    ],
  },
  {
    slug: 'home-service-contractor-websites',
    short: 'roofing, HVAC, plumbing and other home-service trades',
    metaTitle: 'Websites for Roofers, HVAC and Plumbing Companies',
    metaDescription: 'Websites for US roofing, HVAC and plumbing companies: a fast site, a Google profile that works and a form someone actually reads.',
    h1: 'The roof leaks at night. Your website should not wait until Monday to tell you.',
    lede: `When a roof leaks or the heat goes out, people call whoever answers. Wavefront Studio in Sarasota, Florida, builds websites, Google profiles and after-hours capture for home-service companies across the US. Websites start at ${money(tier('web', 'Launch').s)}.`,
    links: [['Web design for contractors', '/web-development/'], ['Local SEO', '/seo-service/'], ['Lead capture', '/lead-capture/'], ['AI chatbot', '/ai-chatbot/']],
    leaksHeading: 'What happens between the search and your callback',
    leaks: [
      ['The site is slow on a phone', 'Most customers search from a phone, often in a hurry. If the page takes too long to open, they close it.'],
      ['The form lands in an inbox nobody checks', 'The inquiry arrives at 7 PM and sits until Monday. By then the customer has booked someone else.'],
      ['Your Google profile is half filled in', 'Few photos, wrong categories, reviews with no replies. It is often the first thing a customer sees.'],
    ],
    buildsHeading: 'What we put in that gap',
    builds: [
      { ...web('Launch'), copy: 'A clean, quick site with your services, your area and a clear way to call or book.' },
      { ...web('Grow'), copy: 'More pages for each service and town, built so search engines and customers can follow them.' },
      { name: 'Website SEO', price: priceOf('seo', 'Launch'), key: 'seo', copy: 'Local search and Google Business Profile work, month by month.' },
      { name: 'AI chatbot', price: priceOf('bot', 'Launch'), key: 'bot', copy: 'Catches the inquiry after hours and passes it to you.' },
      { name: 'Lead capture system', price: priceOf('lead', 'Launch'), key: 'lead', copy: 'Every form and chat goes straight to the right person and gets logged, so nothing sits unread.' },
    ],
    designs: [
      ['Roofing website design you can edit yourself', siteManager.trade('roofing')],
      ['Plumbing and HVAC website design you can edit yourself', siteManager.trade('plumbing')],
    ],
    payback: {
      title: 'A quick check with your average job',
      body: [
        `Say an average job brings you $1,500. Two extra jobs would bring in more than a Launch website costs (${priceOf('web', 'Launch')}).`,
        'That is an example with a made-up job value, and it counts sales, so check it against what you keep from a job. We do not promise a ranking or a set number of inquiries. We do promise the work: a fast site, a clear next step on every page and a way to catch inquiries at any hour.',
      ],
    },
    faqs: [
      ['Which website do I need?', 'If you want to be online properly and cover one or two services, Launch is enough. If you have several services or serve several towns, Grow gives each its own page.'],
      ['What happens to an inquiry that comes in at night?', 'The chatbot answers and takes the details, and the lead system sends it to the person you choose, so it is waiting for them in the morning.'],
      ['Is there a contract?', 'Builds are 50% to start and 50% on delivery. For monthly services we recommend three months so there is time to see the results. We write the terms down before you pay.'],
    ],
  },
  {
    slug: 'distributor-websites',
    short: 'distributors and multi-location companies',
    metaTitle: 'Websites and Lead Systems for Distributors',
    metaDescription: 'Connect your sites, locations and leads. We built that system for a related surfacing company and its installer network. Working across the US.',
    h1: 'Half-empty training classes, and leads that go cold in a spreadsheet.',
    lede: `Distributors often run several sites and territories with no clear picture of which one brought in a booking. We connect the sites, route the leads and show where inquiries come from. Websites start at ${money(tier('web', 'Launch').s)}.`,
    links: [['Lead capture systems', '/lead-capture/'], ['Digital marketing', '/digital-marketing/'], ['Quote calculators', '/custom-calculators/'], ['Web design', '/web-development/']],
    leaksHeading: 'Where territories lose track of leads',
    leaks: [
      ['Separate sites that do not talk to each other', 'Each microsite and territory runs on its own, with its own form and its own inbox. Nobody sees the whole picture.'],
      ['Uneven Google coverage by location', 'Some locations have a complete profile and some have none, so demand is uneven from one territory to the next.'],
      ['Old leads never get worked again', 'People who asked once sit in a spreadsheet or an email thread. Nobody follows up unless they ask a second time.'],
    ],
    buildsHeading: 'One system across every location',
    builds: [
      { ...web('Grow'), copy: 'A main site and location pages that share one look and one way to inquire.' },
      { name: 'Website SEO', price: priceOf('seo', 'Grow'), key: 'seo', copy: 'Local search and Google profile work across your locations.' },
      { name: 'Lead capture system', price: priceOf('lead', 'Launch'), key: 'lead', copy: 'Inquiries from your form land in one inbox. The Scale plan covers every site you run and sends each lead to the nearest rep.' },
      { name: 'Email marketing', price: `${money(emailPlan.s)} setup, then ${money(emailPlan.m)} a month`, key: 'email', copy: 'Reaches past leads and current customers with useful, regular emails.' },
    ],
    payback: {
      title: 'Compare it with a filled seat',
      body: [
        'Work out what one filled seat, or one booked installer, is worth to you each month. Then compare that with the monthly cost of the lead system, which you can see above.',
        'We cannot promise a number of inquiries or a ranking. We built this kind of setup for our sister company: connected sites, material calculators, and a lead system that passes each homeowner to an installer nearby. You can see it on our portfolio page.',
      ],
    },
    faqs: [
      ['Can you work with the sites we already have?', 'Often, yes. We start with an audit of what you have, tell you what to keep, and price only what needs to change.'],
      ['Can we see which territory brought a lead in?', 'That is what the lead system is for. Each inquiry is recorded with the site and page it came from.'],
      ['Do you do paid ads?', 'Yes, as a separate monthly service. We would put the tracking and lead routing in first, so you can see what the ads bring in.'],
    ],
  },
]

export const tradePageBySlug = Object.fromEntries(tradePages.map((page) => [page.slug, page]))
export const tradePageSlugs = tradePages.map((page) => page.slug)
