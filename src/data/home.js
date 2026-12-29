import { SERVICES } from './generated/packages.js'

// Words and pictures for the home page's proof and package bands. Prices are
// read from the package builder's own data, so the two can never disagree.
const from = (id, key) => `$${Math.min(...SERVICES.find((s) => s.id === id).tiers.map((tier) => tier[key])).toLocaleString('en-US')}`

export const homeResinRock = {
  title: 'One surfacing company, a dozen websites, and a system that sorts the leads.',
  copy: 'Resin Rock is our sister company, so we live with what we build. Homeowners find one of its websites and ask about a driveway. The system works out who installs near them and passes the job on.',
  sites: [
    { image: '/images/work/resinrock-site.webp', width: 1440, height: 900, alt: 'The Resin Rock homepage, with a person pouring marble chips from a bag', caption: 'resinrock.com, the main store' },
    { image: '/images/work/resinrocksaudi-site.webp', width: 1440, height: 900, alt: 'The Resin Rock Saudi Arabia homepage, with a globe and an Arabic language button', caption: 'resinrocksaudi.com, in English and Arabic' },
    { image: '/images/work/resinrock-site-mobile.webp', width: 600, height: 1298, alt: 'The Resin Rock homepage on a phone', caption: 'The same store on a phone' },
  ],
  flow: [
    ['Somebody asks', 'The forms on its main sites feed one system, with the page they came from attached.'],
    ['It finds who is near', 'The system reads where the homeowner lives and looks for an installer who covers it.'],
    ['It passes the job on', 'The installer gets the details straight away. Nobody copies them out of an inbox.'],
  ],
}

export const engineParts = [
  {
    name: 'The website',
    copy: 'Built to load fast on a phone and get one thing done: a call, a message or a booking.',
    price: `From ${from('web', 's')}, one time`,
    href: '/web-development/',
    label: 'What is in a website',
    image: '/images/work/resinrocksaudi-site.webp',
    width: 1440,
    height: 900,
    alt: 'A live website we built, with a globe behind the headline',
  },
  {
    name: 'The marketing',
    copy: 'Search first, because those people already want the job done. Ads and social once the page they land on works.',
    price: `SEO from ${from('seo', 'm')} a month`,
    href: '/seo-service/',
    label: 'How we do SEO',
    image: '/images/story/1b.webp',
    width: 900,
    height: 1200,
    fit: 'is-phone',
    alt: 'An example search result, with your business first in the list',
  },
  {
    name: 'The replies',
    copy: 'Every call, form and chat lands in one list, gets an answer, and gets chased if the person goes quiet.',
    price: `Lead capture from ${from('lead', 's')} to set up, then ${from('lead', 'm')} a month`,
    href: '/lead-capture/',
    label: 'How lead capture works',
    image: '/images/story/4b.webp',
    width: 900,
    height: 1200,
    fit: 'is-phone',
    alt: 'An example text conversation where the business replies within a minute and books a visit',
  },
]
