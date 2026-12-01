// Copy and prices for /new-year/. Every price is read from the Build Your Package
// data (generated/packages.js), so the page can never quote a number the
// builder does not. The 20% comes off setup and one-time prices; monthly fees stay as listed.
import { SERVICES } from './generated/packages.js'
import { NEW_YEAR_PCT, NEW_YEAR_WINDOW } from '../newYearWindow.js'

export const NEW_YEAR_PATH = '/new-year/'
export const NEW_YEAR_SOURCE = 'New Year 20%'

export const dealPrice = (regular) => Math.round(regular * (100 - NEW_YEAR_PCT)) / 100

const service = (id) => SERVICES.find((item) => item.id === id)

// One group for each package family, one row for each tier that has a setup or one-time price.
const GROUPS = [
  { id: 'web', title: 'Websites', href: '/package-builder/?add=web', note: 'One-time price' },
  { id: 'landing', title: 'Landing pages', href: '/package-builder/?add=landing', note: 'One-time price for the first page' },
  { id: 'calc', title: 'Calculators', href: '/package-builder/?add=calc', note: 'One-time price' },
  { id: 'lead', title: 'Lead generation system', href: '/package-builder/?add=lead', note: 'Setup price. The monthly fee stays as listed.' },
  { id: 'email', title: 'Email marketing', href: '/package-builder/?add=email', note: 'Setup price. The monthly fee stays as listed.' },
  { id: 'design', title: 'Graphic design and branding', href: '/package-builder/?add=design', note: 'One-time price' },
]

export const NEW_YEAR_GROUPS = GROUPS.map((group) => {
  const source = service(group.id)
  return {
    ...group,
    name: source.name,
    rows: source.tiers
      .filter((tier) => !tier.custom && tier.s > 0)
      .map((tier) => ({ tier: tier.n, regular: tier.s, deal: dealPrice(tier.s), save: tier.s - dealPrice(tier.s) })),
  }
})

export const NEW_YEAR_STEPS = [
  'Tell us what you want. A few sentences is plenty.',
  `We reply within two working days with a quote at ${NEW_YEAR_PCT}% off.`,
  `Accept it by ${NEW_YEAR_WINDOW.endsShort} to keep the price. We start in January.`,
]

export const NEW_YEAR_FAQ = [
  [
    'What does the 20% off cover?',
    'Any Wavefront website or marketing package. The 20% comes off the setup or one-time price. Monthly fees stay as listed.',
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
