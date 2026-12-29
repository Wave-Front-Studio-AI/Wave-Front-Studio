// /compare/agency-freelancer-or-website-builder/. Our prices come from the
// package builder. A price for another company appears only with a link to its
// own pricing page and the date it was read.
import { SERVICES } from './generated/packages.js'

const web = SERVICES.find((item) => item.id === 'web')
const [launch, grow, scale] = web.tiers
const care = web.addons.find((item) => item.l === 'Website care plan').p
const usd = (value) => `$${value.toLocaleString('en-US')}`

export const comparePage = {
  path: '/compare/agency-freelancer-or-website-builder/',
  updated: '2026-12-28',
  updatedLabel: 'December 28, 2026',
  metaTitle: 'Agency, Freelancer or Website Builder? How to Choose',
  metaDescription: 'An honest comparison for local service businesses: website builder, freelancer or agency, what each costs, and when you should not hire us.',
  h1: 'Website builder, freelancer or agency: which fits your business?',
  answer: `Use a website builder if you have time and a simple offer. Hire a freelancer if you know exactly what you need built. Hire an agency when the website has to work together with search, marketing and lead follow-up. Our website packages are ${usd(launch.s)}, ${usd(grow.s)} and ${usd(scale.s)}.`,
  columns: ['Website builder', 'Freelancer', 'Agency (ours)'],
  rows: [
    ['What you pay', 'A monthly or yearly plan', 'Set by each person, by project or by hour', `${usd(launch.s)} to ${usd(scale.s)} one time for our packages`],
    ['Who does the work', 'You', 'One person', 'A studio team'],
    ['Your time', 'The most: writing, layout, photos and upkeep', 'Some: briefing, content and review', 'Some: interviews, content and review'],
    ['Search and marketing', 'Tools are there; the work is yours', 'Depends on the person', 'Available as separate monthly services'],
    ['If something breaks', 'The builder supports its platform; your own edits are yours to fix', 'Depends on that person being free', `Support terms in writing; our care plan is ${usd(care)} a month`],
    ['Main risk', 'It never gets finished', 'You depend on one person', 'You pay for more than you need'],
  ],
  options: [
    {
      title: 'Choose a website builder when',
      items: [
        'You are starting out and money is tighter than time.',
        'You offer one or two things and need a page people can find and call from.',
        'You like changing your own site and will keep doing it.',
      ],
    },
    {
      title: 'Choose a freelancer when',
      items: [
        'The job is clear and bounded, such as a redesign of five pages.',
        'You have seen their live work and spoken to someone they worked for.',
        'You have a plan for the weeks they are unavailable.',
      ],
    },
    {
      title: 'Choose an agency when',
      items: [
        'You have several services or towns and each needs its own page.',
        'Search, ads and follow-up need to work with the site, with one party responsible.',
        'You want a calculator, visualizer or lead routing built around your business.',
      ],
    },
  ],
  notUs: {
    title: 'When you should not hire us',
    items: [
      `Your budget for the website is well under ${usd(launch.s)}. Look at a builder, or at our $199 a month website, which has a 12 month minimum.`,
      'You want to redesign the site yourself every week with no developer involved.',
      'You need someone to promise a first place ranking or a set number of leads. Nobody can honestly promise either.',
      'You only need a logo, and you already have someone you trust to make it.',
    ],
  },
  builders: {
    title: 'What two popular builders publish',
    squarespace: 'Squarespace lists its Basic plan at $19 a month billed yearly, or $25 billed monthly, with higher plans above it.',
    squarespaceHref: 'https://www.squarespace.com/pricing',
    wix: 'Wix shows prices by country and currency, so check its plans page for yours. It also offers a free plan.',
    wixHref: 'https://www.wix.com/plans',
    note: 'Read on December 28, 2026. Prices, plan names and features change, so confirm on the company’s own page before you decide.',
  },
  ask: {
    title: 'Ask these four things of anyone you hire',
    items: [
      'Whose name will the domain and hosting be in?',
      'What happens to the site if we stop working together?',
      'What exactly is included, and what costs extra?',
      'Can I open three sites you built and call one of the owners?',
    ],
  },
}
