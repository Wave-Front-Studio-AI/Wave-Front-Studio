// Three landing pages for the Dec 18, 2026 playbook (section 03, "Trade-specific landing pages").
// Every price comes from the package builder data (generated/packages.js), so a price change
// there changes these pages. The worked examples in `payback` use a made-up job value that the
// copy says is an example; nothing here promises rankings, a lead count or a result.
import { SERVICES } from './generated/packages.js'
import { money } from '../packageQuote.js'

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
    metaTitle: 'Websites for Concrete and Surfacing Contractors | Wavefront Studio',
    metaDescription: 'A website that answers while your crew is on the job and gives customers a clear way to book. Built by a Sarasota studio that builds for the surfacing trade.',
    h1: 'Your crew is on a job, and the next customer is calling someone else.',
    lede: 'Most concrete and surfacing owners get their work from referrals, and miss calls all day while they pour, seal and lay. We build the site and the enquiry path that catch those customers.',
    leaksHeading: 'Three leaks we find again and again',
    leaks: [
      ['Calls go to voicemail', 'You cannot answer on site. Someone searching tonight rings the next contractor on the list, and never leaves a message.'],
      ['The site does not say what to do next', 'A brochure with no clear way to ask for a price. People read it, shrug, and go back to Google.'],
      ['Nothing shows your local work', 'No jobs near them, a thin Google profile and few photos. A referral who checks you out finds very little.'],
    ],
    buildsHeading: 'What we build',
    builds: [
      { ...web('Grow'), copy: 'Built around your jobs, your area and one clear way to ask for a quote.' },
      { name: 'Website SEO', price: priceOf('seo', 'Launch'), key: 'seo', copy: 'Local search work and your Google Business Profile kept up to date.' },
      { name: 'AI chatbot', price: priceOf('bot', 'Launch'), key: 'bot', copy: 'Answers questions at any hour and takes the customer’s name and number while you are busy.' },
      { name: 'Quote calculator', price: `from ${money(calc.s)}`, key: 'calc', copy: 'Customers get a ballpark before you drive out, so you visit people who already know the range.' },
    ],
    payback: {
      title: 'Work out your own numbers',
      body: [
        `Take what one booked job is worth to you. Say it is $3,000. Two extra jobs would cover the Grow website (${priceOf('web', 'Grow')}).`,
        'That is an example, not a forecast. No honest studio can promise you a number of leads or a place on Google. What we can promise is the build: a fast site on phones, clean search foundations, an active Google profile, and a way for every visitor to reach you at any hour.',
      ],
    },
    faqs: [
      ['Do you promise first place on Google?', 'No. Nobody can. We do the work that gives you a fair chance, and we show you the calls and form enquiries the site brings in.'],
      ['I only get work by referral. Do I need this?', 'Referrals check you out online before they call. If they find an old site or a bare Google profile, some of them go elsewhere. It also helps in the slow months.'],
      ['Can I start smaller?', `Yes. A ${tier('web', 'Launch').n} website is ${money(tier('web', 'Launch').s)}, and you can add the rest when enquiries grow.`],
    ],
  },
  {
    slug: 'home-service-contractor-websites',
    short: 'roofing, HVAC, plumbing and other home-service trades',
    metaTitle: 'Websites for Roofers, HVAC and Plumbing Companies | Wavefront Studio',
    metaDescription: 'A fast website, a Google profile that works and a form someone actually reads. Built for roofing, HVAC, plumbing and other home-service companies.',
    h1: 'Referrals slow down every year. The form on your website should not be where enquiries go to wait.',
    lede: 'For roofers, HVAC and plumbing companies, the first company to answer usually gets the job. We build the site, the Google profile and the after-hours catch that put you first in line.',
    leaksHeading: 'Three leaks we find again and again',
    leaks: [
      ['The site is slow on a phone', 'Most customers search from a phone, often in a hurry. If the page takes too long to open, they close it.'],
      ['The form lands in an inbox nobody checks', 'The enquiry arrives at 7 PM and sits until Monday. By then the customer has booked someone else.'],
      ['Your Google profile is half filled in', 'Few photos, wrong categories, reviews with no replies. It is often the first thing a customer sees.'],
    ],
    buildsHeading: 'What we build',
    builds: [
      { ...web('Launch'), copy: 'A clean, quick site with your services, your area and a clear way to call or book.' },
      { ...web('Grow'), copy: 'More pages for each service and town, built so search engines and customers can follow them.' },
      { name: 'Website SEO', price: priceOf('seo', 'Launch'), key: 'seo', copy: 'Local search and Google Business Profile work, month by month.' },
      { name: 'AI chatbot', price: priceOf('bot', 'Launch'), key: 'bot', copy: 'Catches the enquiry after hours and passes it to you.' },
      { name: 'Lead capture system', price: priceOf('lead', 'Launch'), key: 'lead', copy: 'Every form and chat goes straight to the right person and gets logged, so nothing sits unread.' },
    ],
    payback: {
      title: 'Work out your own numbers',
      body: [
        `Say an average job brings you $1,500. Two extra jobs would cover a Launch website (${priceOf('web', 'Launch')}).`,
        'That is an example with a made-up job value. We do not promise a ranking or a set number of enquiries. We do promise the work: a fast site, a clear next step on every page and a way to catch enquiries at any hour.',
      ],
    },
    faqs: [
      ['Which website do I need?', 'If you want to be online properly and cover one or two services, Launch is enough. If you have several services or serve several towns, Grow gives each its own page.'],
      ['What happens to an enquiry that comes in at night?', 'The chatbot answers and takes the details, and the lead system sends it to the person you choose, so it is waiting for them in the morning.'],
      ['Is there a contract?', 'Builds are 50% to start and 50% on delivery. For monthly services we recommend three months so there is time to see the results. We write the terms down before you pay.'],
    ],
  },
  {
    slug: 'distributor-websites',
    short: 'distributors and multi-location companies',
    metaTitle: 'Websites and Lead Systems for Distributors | Wavefront Studio',
    metaDescription: 'Connect your sites, your locations and your leads. A Sarasota studio that built the same system for a surfacing manufacturer and its installer network.',
    h1: 'Half-empty training classes, and leads that go cold in a spreadsheet.',
    lede: 'Distributors usually have several sites, several territories and no clear picture of which one brought in the booking. We connect the sites, route the leads and show you where the enquiries come from.',
    leaksHeading: 'Three leaks we find again and again',
    leaks: [
      ['Separate sites that do not talk to each other', 'Each microsite and territory runs on its own, with its own form and its own inbox. Nobody sees the whole picture.'],
      ['Uneven Google coverage by location', 'Some locations have a complete profile and some have none, so demand is uneven from one territory to the next.'],
      ['Old leads never get worked again', 'People who asked once sit in a spreadsheet or an email thread. Nobody follows up unless they ask a second time.'],
    ],
    buildsHeading: 'What we build',
    builds: [
      { ...web('Grow'), copy: 'A main site and location pages that share one look and one way to enquire.' },
      { name: 'Website SEO', price: priceOf('seo', 'Grow'), key: 'seo', copy: 'Local search and Google profile work across your locations.' },
      { name: 'Lead capture system', price: priceOf('lead', 'Launch'), key: 'lead', copy: 'Enquiries from every site land in one place and go to the right territory.' },
      { name: 'Email marketing', price: `${money(emailPlan.s)} setup, then ${money(emailPlan.m)} a month`, key: 'email', copy: 'Reaches past leads and current customers with useful, regular emails.' },
    ],
    payback: {
      title: 'Work out your own numbers',
      body: [
        'Work out what one filled seat, or one booked installer, is worth to you each month. Then compare that with the monthly cost of the lead system, which you can see above.',
        'We cannot promise a number of enquiries or a ranking. We built this kind of setup for our sister company: more than 12 connected sites, material calculators, and a lead system that passes each enquiry to the nearest available installer. You can see it on our portfolio page.',
      ],
    },
    faqs: [
      ['Can you work with the sites we already have?', 'Often, yes. We start with an audit of what you have, tell you what to keep, and price only what needs to change.'],
      ['Can we see which territory brought a lead in?', 'That is what the lead system is for. Each enquiry is recorded with the site and page it came from.'],
      ['Do you do paid ads?', 'Yes, as a separate monthly service. We would put the tracking and lead routing in first, so you can see what the ads bring in.'],
    ],
  },
]

export const tradePageBySlug = Object.fromEntries(tradePages.map((page) => [page.slug, page]))
export const tradePageSlugs = tradePages.map((page) => page.slug)
