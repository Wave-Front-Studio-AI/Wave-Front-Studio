// The /website-upgrade/ page for people who bought a package website. Every price comes from the Build Your
// Package data (generated/packages.js), the same source as /package-builder/, so this page cannot drift from it.
// The hosting line is the one price written out here, because it is a standing term of the package and not
// part of the builder.

import { DETAILS, SERVICES } from './generated/packages.js'
import { showMichigan } from '../lib/pending.js'
import { money } from '../packageQuote.js'

const service = (id) => {
  const found = SERVICES.find((item) => item.id === id)
  if (!found) throw new Error(`websiteUpgrade: no "${id}" service in packages.js`)
  return found
}
const tier = (item, name) => {
  const found = item.tiers.find((entry) => entry.n === name)
  if (!found) throw new Error(`websiteUpgrade: no "${name}" tier on ${item.id}`)
  return found
}
const detail = (id, label, column) => {
  const row = DETAILS[id]?.find((entry) => entry[0] === label)
  if (!row) throw new Error(`websiteUpgrade: no "${label}" row in DETAILS.${id}`)
  return row[column]
}
// The builder writes ranges with an en dash; this site's copy does not use dashes.
const plain = (text) => text.replace(/\s*[–—]\s*/g, ' to ')

const web = service('web')
const seo = service('seo')
const extraPage = web.addons.find((entry) => entry.l === 'Extra page')
if (!extraPage) throw new Error('websiteUpgrade: no "Extra page" add-on on web')

const WEB_COLUMN = { Grow: 2, Scale: 3 }
const SEO_COLUMN = { Launch: 1, Grow: 2, Scale: 3 }

export const hostingNote = '$99 a month hosting, first month free, 6-month minimum, already part of your package site'

// What the basic package site is, in Daniel's words: five pages, up to 12 town pages and a quote form.
export const standardIncludes = [
  'Five pages: Home, Services, Projects, FAQ and Contact',
  'Up to 12 town pages, one for each town you serve',
  'A quote form that sends leads to you',
]

// The demo of the basic layout (a placeholder business) and the finished custom design shown as the end result.
// One path each, so they are easy to swap.
export const basicDemo = {
  href: '/demos/package-basic/',
  phone: '/images/package-website/basic-site-phone.jpg',
  desktop: '/images/package-website/basic-site-desktop.jpg',
  alt: 'The home page of the basic package site on a phone, a demo with a placeholder business.',
  caption: 'A demo of the basic package site. Yours has your own logo, photos, words and towns.',
}
export const customDesignExample = showMichigan
  ? { text: 'See a custom design', href: 'https://resinboundofnorthernmichigan.com' }
  : { text: 'See the one we built for our sister company', href: 'https://resinrock.com/' }

export const customDesign = ['Grow', 'Scale'].map((name) => {
  const t = tier(web, name)
  const col = WEB_COLUMN[name]
  return {
    name,
    price: money(t.s),
    amounts: { s: t.s, m: 0, from: false },
    note: t.note,
    lines: [
      `${detail('web', 'Design approach', col)} design`,
      `${detail('web', 'Pages included', col)} pages`,
      `Delivery in ${plain(detail('web', 'Est. delivery', col))}`,
    ],
  }
})

export const extraPages = { price: money(extraPage.p), label: 'per extra page', amounts: { s: extraPage.p, m: 0, from: false, unit: 'per extra page' } }

export const seoPlans = ['Launch', 'Grow', 'Scale'].map((name) => {
  const t = tier(seo, name)
  const col = SEO_COLUMN[name]
  return {
    name,
    price: money(t.m),
    amounts: { s: 0, m: t.m, from: false },
    note: t.note,
    recommended: name === 'Grow',
    lines: [
      `${detail('seo', 'Keywords targeted', col)} keywords`,
      `${detail('seo', 'Content articles / mo', col)} articles a month`,
      `${detail('seo', 'Reporting', col)} reporting`,
    ],
  }
})


export const upgradeSeo = {
  title: 'Upgrade your package website | Wavefront Studio',
  description: 'Options for package website owners: a custom design, extra pages and monthly SEO, with prices from the package builder.',
  canonical: '/website-upgrade/',
}

// One short explainer clip per service, shown next to that service's prices. The words are burned into the picture.
export const upgradeVideos = {
  // Shows a client who has not said yes yet (src/lib/pending.js).
  design: showMichigan
    ? {
        src: '/videos/upgrade-custom-design.mp4',
        poster: '/videos/upgrade-custom-design-poster.jpg',
        title: 'What a custom design does for your website',
        caption: 'Custom design in 20 seconds',
      }
    : null,
  pages: {
    src: '/videos/upgrade-more-pages.mp4',
    poster: '/videos/upgrade-more-pages-poster.jpg',
    title: 'Why more pages help people find you',
    caption: 'More pages in 20 seconds',
  },
  seo: {
    src: '/videos/upgrade-seo.mp4',
    poster: '/videos/upgrade-seo-poster.jpg',
    title: 'What monthly SEO does for your website',
    caption: 'Monthly SEO in 20 seconds',
  },
  landing: { src: '/videos/upgrade-landing-pages.mp4', poster: '/videos/upgrade-landing-pages-poster.jpg', title: 'What a landing page does for your website', caption: 'Landing pages in under 20 seconds' },
  logo: { src: '/videos/upgrade-logo.mp4', poster: '/videos/upgrade-logo-poster.jpg', title: 'What a logo and favicon do for your website', caption: 'Logo and favicon in under 20 seconds' },
  logoanim: { src: '/videos/upgrade-animated-logo.mp4', poster: '/videos/upgrade-animated-logo-poster.jpg', title: 'What an animated logo is', caption: 'Animated logo in under 20 seconds' },
  bot: { src: '/videos/upgrade-chatbot.mp4', poster: '/videos/upgrade-chatbot-poster.jpg', title: 'What an AI chatbot does on your website', caption: 'AI chatbot in under 20 seconds' },
  viz: { src: '/videos/upgrade-visualizer.mp4', poster: '/videos/upgrade-visualizer-poster.jpg', title: 'What a live visualizer does on your website', caption: 'Live visualizer in under 20 seconds' },
  calc: { src: '/videos/upgrade-calculators.mp4', poster: '/videos/upgrade-calculators-poster.jpg', title: 'What a calculator does on your website', caption: 'Calculators in under 20 seconds' },
  lead: { src: '/videos/upgrade-lead-generation.mp4', poster: '/videos/upgrade-lead-generation-poster.jpg', title: 'What a lead generation system does', caption: 'Lead generation in under 20 seconds' },
}

// The upgrades that go onto a package website. Names, lines and prices come from the same package data as the sections on
// the page (SERVICES in generated/packages.js), so the two cannot disagree. A new service is only offered once it is added here.
const found = (id) => {
  const item = SERVICES.find((entry) => entry.id === id)
  if (!item) throw new Error(`websiteUpgrade: no "${id}" service in packages.js`)
  return item
}
const lowestTier = (item) => {
  const tiers = item.tiers.filter((entry) => !entry.custom && (entry.s > 0 || entry.m > 0)).sort((x, y) => x.s + x.m - (y.s + y.m))
  if (!tiers.length) throw new Error(`websiteUpgrade: no priced tier on ${item.id}`)
  return tiers[0]
}
// Same wording as the package builder: setup and monthly together, a monthly price, or a one-time price.
const fromAmounts = (id) => {
  const tier = lowestTier(found(id))
  return { s: tier.s, m: tier.m, from: true }
}
const fromPrice = (id) => {
  const tier = lowestTier(found(id))
  if (tier.s > 0 && tier.m > 0) return `From ${money(tier.s)} setup + ${money(tier.m)} a month`
  return tier.m > 0 ? `From ${money(tier.m)} a month` : `From ${money(tier.s)}`
}

export const upgradeServices = [
  { id: 'web', name: 'Custom design', link: customDesignExample, line: 'We design your site from scratch around your business.', price: `From ${customDesign[0].price}`, amounts: { s: customDesign[0].amounts.s, m: 0, from: true }, video: upgradeVideos.design },
  { id: 'pages', name: 'More pages', line: 'Pages for a service, a place or a project type.', price: `${extraPages.price} ${extraPages.label}`, amounts: extraPages.amounts, video: upgradeVideos.pages },
  { id: 'landing', name: 'Landing pages', line: 'A page built for one job, like getting the quote request.', price: fromPrice('landing'), amounts: fromAmounts('landing'), video: upgradeVideos.landing },
  { id: 'logo', name: 'Logo and favicon', line: 'A clean logo and favicon, new or refreshed.', price: fromPrice('logo'), amounts: fromAmounts('logo'), video: upgradeVideos.logo },
  { id: 'logoanim', name: '3D and animated logo', line: 'Your logo with motion, for intros, outros and social.', price: fromPrice('logoanim'), amounts: fromAmounts('logoanim'), video: upgradeVideos.logoanim },
  { id: 'seo', name: 'Monthly SEO', badge: `Recommended: ${seoPlans[1].name} plan`, line: 'Ongoing work to get your site found on Google.', price: `From ${seoPlans[0].price} a month`, amounts: { s: 0, m: seoPlans[0].amounts.m, from: true }, video: upgradeVideos.seo },
  { id: 'bot', name: 'AI chatbot', line: 'Answers questions on your site, asks what the job is and books a visit.', price: fromPrice('bot'), amounts: fromAmounts('bot'), video: upgradeVideos.bot },
  { id: 'viz', name: 'Live visualizer', line: 'Lets customers see your product on their own space.', price: fromPrice('viz'), amounts: fromAmounts('viz'), video: upgradeVideos.viz },
  { id: 'calc', name: 'Custom calculators', line: 'Instant quote tools on your site.', price: fromPrice('calc'), amounts: fromAmounts('calc'), video: upgradeVideos.calc },
  { id: 'lead', name: 'Lead generation system', line: 'Catches leads, sends them to the right person and follows up.', price: fromPrice('lead'), amounts: fromAmounts('lead'), video: upgradeVideos.lead },
  { id: 'unsure', name: 'Not sure yet', line: 'Tell us about your site and we will say what fits.', price: '', video: null },
]

// The pick list is grouped so it stays short to read. The first group starts open.
export const upgradeGroups = [
  { id: 'look', title: 'Look and pages', ids: ['web', 'pages', 'landing', 'logo', 'logoanim'] },
  { id: 'found', title: 'Get found', ids: ['seo'] },
  { id: 'tools', title: 'Tools that bring in leads', ids: ['bot', 'viz', 'calc', 'lead'] },
]

// The upgrades without their own section on the page: shown as a grid of cards.
export const moreUpgrades = ['landing', 'logo', 'logoanim', 'bot', 'viz', 'calc', 'lead'].map((id) => upgradeServices.find((entry) => entry.id === id))

// "What your package includes": one video per package, picked by ?brand=resin_rock or ?brand=resin_rubber (Rock by default).
export const packageVideos = {
  resin_rock: {
    label: 'Resin Rock',
    src: '/videos/package-rock.mp4',
    poster: '/videos/package-rock-poster.jpg',
    title: 'What your Resin Rock package includes',
    caption: 'Your Resin Rock package websites and marketing, in under a minute',
  },
  resin_rubber: {
    label: 'Resin Rubber',
    src: '/videos/package-rubber.mp4',
    poster: '/videos/package-rubber-poster.jpg',
    title: 'What your Resin Rubber starter kit includes',
    caption: 'Your Resin Rubber starter kit websites and marketing, in under a minute',
  },
}

// ResinRock Pro is a separate paid monthly plan from Resin Rock, not part of the package and not a Wavefront upgrade, so it is
// not in the pick list and never gets the 25% page deal. The plan prices are Resin Rock's own (per login count), written here
// because they are not in the Wavefront package data.
export const resinRockPro = {
  name: 'ResinRock Pro',
  tag: 'Separate monthly plan',
  line: 'Leads, quotes, invoices and job scheduling in one app for your crew.',
  plans: [
    { name: 'Starter', price: '$99', logins: '1 login' },
    { name: 'Pro', price: '$179', logins: '3 logins' },
    { name: 'Business', price: '$299', logins: '10 logins' },
  ],
  note: '6-month minimum',
  link: { text: 'See ResinRock Pro plans', href: 'https://resinrockpro.app/' },
}
