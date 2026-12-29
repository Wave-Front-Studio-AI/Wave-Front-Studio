import { SERVICES } from './generated/packages.js'

// Words and pictures for the home page's proof and package bands. Prices are
// read from the package builder's own data, so the two can never disagree.
const from = (id, key) => `$${Math.min(...SERVICES.find((s) => s.id === id).tiers.map((tier) => tier[key])).toLocaleString('en-US')}`

export const homeResinRock = {
  title: 'One surfacing company, several websites, and a system that sorts the leads.',
  copy: 'Resin Rock is our sister company, so we live with what we build. Homeowners find one of its websites and ask about a driveway. The system works out who installs near them and passes the job on.',
  sites: [
    { image: '/images/work/rr-bound.webp', width: 1440, height: 900, alt: 'The resin bound page on resinrock.com, with buttons to shop kits or find an installer', caption: 'resinrock.com, the main store' },
    { image: '/images/work/resinrocksaudi-site.webp', width: 1440, height: 900, alt: 'The Resin Rock Saudi Arabia homepage, with a globe and an Arabic language button', caption: 'resinrocksaudi.com, in English and Arabic' },
    { image: '/images/work/rr-form-m.webp', width: 780, height: 1688, alt: 'The installer request form on resinrock.com, on a phone', caption: 'Asking for an installer, on a phone' },
  ],
  flow: [
    ['Somebody asks', 'The forms on its main sites feed one system, with the page they came from attached.'],
    ['It finds who is near', 'The system reads where the homeowner lives and looks for an installer who covers it.'],
    ['It passes the job on', 'The installer gets the details by email. Nobody has to sort leads and forward them by hand.'],
  ],
}

export const engineParts = [
  {
    name: 'The website',
    copy: 'Built to load fast on a phone and get one thing done: a call, a message or a booking.',
    price: `From ${from('web', 's')}, one time`,
    href: '/web-development/',
    label: 'What is in a website',
    image: '/images/work/rr-find.webp',
    width: 1440,
    height: 900,
    alt: 'The installer finder on resinrock.com, with a short form under the headline',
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
    copy: 'Every form lands in one place and alerts the right person. On the bigger plans it also shares leads out and follows up with the quiet ones.',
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

export const homeElevated = {
  title: 'A curbing crew in Menasha, Wisconsin, with two trades and a website for each.',
  copy: 'Elevated pours concrete curbing and installs resin bound driveways. People search for those two things with different words, so each one gets its own site.',
  sites: [
    { image: 'elevated-curbs-home', alt: 'The Elevated Curb Creations homepage, with a photo of poured curbing beside a white fence', caption: 'elevatedcurbs.com, for curbing' },
    { image: 'elevated-resin-home', alt: 'The Elevated Resin Creations homepage, with a resin bound driveway photo and estimate buttons', caption: 'elevatedresin.com, for driveways and patios' },
  ],
}
