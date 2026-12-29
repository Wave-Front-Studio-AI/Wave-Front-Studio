import { startingPrices } from './startingPrices.js'

// Words for the home page. The four films are in public/videos/film/ with a still
// of each in public/images/film/; how they were made is in DESIGN.md.
const from = (id, key) => `$${startingPrices[id][key].toLocaleString('en-US')}`

export const films = [
  {
    id: 'opening',
    film: 'alert',
    title: ['Be the one', 'they call'],
    copy: 'Websites, marketing and lead follow\u2011up for local service businesses',
    href: '/growth-audit/',
    label: 'Run my Growth Audit',
    cta: 'Run my Growth Audit',
    note: 'Wavefront Studio is a web design, SEO and marketing studio in Sarasota, Florida',
    alt: 'A phone on black leather in low light. Its screen says a new quote request has just come in from the website.',
  },
  {
    id: 'website',
    film: 'site',
    title: ['The website'],
    copy: 'Loads fast on a phone and gets a call, a message or a booking.',
    price: `Websites from ${from('web', 's')}. Marketing from ${from('seo', 'm')} a month.`,
    href: '/web-development/',
    label: 'See websites',
    cta: 'The website',
    note: 'On screen: Resin Rubber, our related company',
    alt: 'The Resin Rubber website scrolling on a phone, close up',
  },
  {
    id: 'marketing',
    film: 'row',
    title: ['The', 'marketing'],
    copy: 'Get found by people who already want the job done.',
    href: '/digital-marketing/',
    label: 'See marketing',
    cta: 'The marketing',
    note: 'On screen: Resin Rock, our sister company, and related companies',
    alt: 'A row of phones standing in the dark, playing short videos and showing websites',
  },
  {
    id: 'follow-up',
    film: 'follow',
    title: ['The', 'follow\u2011up'],
    copy: 'Every form lands in one place and alerts the right person.',
    href: '/lead-capture/',
    label: 'See follow\u2011up',
    cta: 'The follow-up',
    note: 'On screen: the request form on resinrock.com, our sister company',
    alt: 'A request form open on a laptop, with a phone in front of it showing the new request',
  },
]

export const homeTrip = {
  title: 'Several websites. One system that sorts the leads.',
  copy: 'Resin Rock is our sister company, so we live with what we build. A homeowner asks about a driveway. The system works out who installs near them and passes the job on.',
  steps: [
    ['Somebody asks', 'The forms on its main sites feed one system, with the page they came from attached.'],
    ['It finds who is near', 'The system reads where the homeowner lives and looks for an installer who covers it.'],
    ['It passes the job on', 'The installer gets the details by email. Nobody has to sort leads and forward them by hand.'],
  ],
}

export const engineParts = [
  {
    name: 'The website',
    price: `From ${from('web', 's')}, one time`,
    href: '/web-development/',
    label: 'What is in a website',
  },
  {
    name: 'The marketing',
    price: `From ${from('seo', 'm')} a month`,
    href: '/seo-service/',
    label: 'How we do SEO',
  },
  {
    name: 'The follow-up',
    price: `${from('lead', 's')} to set up, then ${from('lead', 'm')} a month`,
    href: '/lead-capture/',
    label: 'How lead capture works',
  },
]
