import { startingPrices } from './startingPrices.js'

// Words for the home page.
const from = (id, key) => `$${startingPrices[id][key].toLocaleString('en-US')}`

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
    copy: 'Loads fast on a phone and gets a call, a message or a booking.',
    price: `From ${from('web', 's')}, one time`,
    href: '/web-development/',
    label: 'What is in a website',
    image: '/images/work/rubber-m.webp',
    alt: 'The Resin Rubber homepage on a phone',
  },
  {
    name: 'The marketing',
    copy: 'Search first, because those people already want the job done.',
    price: `From ${from('seo', 'm')} a month`,
    href: '/seo-service/',
    label: 'How we do SEO',
  },
  {
    name: 'The follow-up',
    copy: 'Every form lands in one place and alerts the right person.',
    price: `${from('lead', 's')} to set up, then ${from('lead', 'm')} a month`,
    href: '/lead-capture/',
    label: 'How lead capture works',
  },
]
