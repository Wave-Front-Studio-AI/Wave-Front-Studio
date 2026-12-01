// Copy and prices for /new-year/. Every price is read from the Build Your Package
// data (generated/packages.js), so the page can never quote a number the
// builder does not.
import { SERVICES } from './generated/packages.js'
import { NEW_YEAR_PCT, NEW_YEAR_WINDOW } from '../newYearWindow.js'

export const NEW_YEAR_PATH = '/new-year/'
export const NEW_YEAR_SOURCE = 'New Year 20%'

export const dealPrice = (regular) => Math.round(regular * (100 - NEW_YEAR_PCT)) / 100

const service = (id) => SERVICES.find((item) => item.id === id)

// One group for each package family, one row for each tier. A tier can have a setup or
// one-time price (s), a monthly fee (m), or both. The 20% comes off setup and one-time
// prices, and off the monthly fee for the first 3 months; after that the monthly fee is the regular one.
export const NEW_YEAR_MONTHS = 3
const add = (id, title, note) => ({ id, title, note, href: `/package-builder/?add=${id}` })
const GROUPS = [
  add('web', 'Websites', 'One-time price'),
  add('landing', 'Landing pages', 'One-time price for the first page'),
  add('calc', 'Custom calculators', 'One-time price'),
  add('design', 'Graphic design and branding', 'One-time price'),
  add('seo', 'Website SEO', 'Monthly fee'),
  add('social', 'Social media management', 'Monthly fee'),
  add('mkt', 'Digital marketing and paid ads', 'Monthly fee'),
  add('email', 'Email marketing', 'Setup price and monthly fee'),
  add('lead', 'Lead generation system', 'Setup price and monthly fee'),
  add('bot', 'AI chatbot', 'Setup price and monthly fee'),
  add('agent', 'AI agents and automation', 'Setup price and monthly fee'),
  add('podcast', 'Podcast editing', 'Monthly fee'),
]

const pair = (regular) => (regular > 0 ? { regular, deal: dealPrice(regular), save: Math.round((regular - dealPrice(regular)) * 100) / 100 } : null)

export const NEW_YEAR_GROUPS = GROUPS.map((group) => {
  const source = service(group.id)
  return {
    ...group,
    name: source.name,
    rows: source.tiers
      .filter((tier) => !tier.custom && (tier.s > 0 || tier.m > 0))
      .map((tier) => ({ tier: tier.n, setup: pair(tier.s), monthly: pair(tier.m) })),
  }
})

export const NEW_YEAR_COVERS = `${NEW_YEAR_PCT}% off setup and one-time prices, and ${NEW_YEAR_PCT}% off monthly fees for your first ${NEW_YEAR_MONTHS} months`

export const NEW_YEAR_STEPS = [
  'Tell us what you want. A few sentences is plenty.',
  `We reply within two working days with a quote at ${NEW_YEAR_PCT}% off.`,
  `Accept it by ${NEW_YEAR_WINDOW.endsShort} to keep the price. We start in January.`,
]

export const NEW_YEAR_FAQ = [
  [
    'What does the 20% off cover?',
    `Any Wavefront website or marketing package. It is ${NEW_YEAR_COVERS}. After the first ${NEW_YEAR_MONTHS} months the monthly fee goes to its regular price.`,
  ],
  [
    'When does the offer end?',
    `The offer ends ${NEW_YEAR_WINDOW.endsLabel}. After that the prices on this page go back to normal.`,
  ],
  [
    'What counts as booking?',
    `Your quote is accepted by 11:59 PM Eastern on ${NEW_YEAR_WINDOW.endsShort}. We write it at 20% off and the price holds when you accept in time.`,
  ],
  [
    'Can the work start later?',
    'Yes. You book in December and we start in January, so the price is locked before the year ends.',
  ],
  [
    'Not sure which package fits?',
    'Build a quote in the package builder, or send us a few lines about the job and we recommend one.',
  ],
]
