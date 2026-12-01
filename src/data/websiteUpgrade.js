// The /website-upgrade/ page for people who bought a package website. Every price comes from the Build Your
// Package data (generated/packages.js), the same source as /package-builder/, so this page cannot drift from it.
// The hosting line is the one price written out here, because it is a standing term of the package and not
// part of the builder.

import { DETAILS, SERVICES } from './generated/packages.js'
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

export const standardIncludes = [
  'Your logo, your photos and your words',
  'Up to 12 town pages, one for each place you work',
  'Home, About, Contact and quote, and FAQ',
  'Three service pages',
  'What is resin bound, Colors and patterns, and a Color visualizer',
  'Projects, Care and maintenance, and a Service area page',
  'A quote form that sends new leads to you',
]

export const customDesign = ['Grow', 'Scale'].map((name) => {
  const t = tier(web, name)
  const col = WEB_COLUMN[name]
  return {
    name,
    price: money(t.s),
    note: t.note,
    lines: [
      `${detail('web', 'Design approach', col)} design`,
      `${detail('web', 'Pages included', col)} pages`,
      `Delivery in ${plain(detail('web', 'Est. delivery', col))}`,
    ],
  }
})

export const extraPages = { price: money(extraPage.p), label: 'per extra page' }

export const seoPlans = ['Launch', 'Grow', 'Scale'].map((name) => {
  const t = tier(seo, name)
  const col = SEO_COLUMN[name]
  return {
    name,
    price: money(t.m),
    note: t.note,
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
  design: {
    src: '/videos/upgrade-custom-design.mp4',
    poster: '/videos/upgrade-custom-design-poster.jpg',
    title: 'What a custom design does for your website',
    caption: 'Custom design in 20 seconds',
  },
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
}

// The pick list in the "Ask about an upgrade" pop-up. Names, lines and prices come from the same data as the sections
// on the page, so the two cannot disagree. "Not sure yet" has no price and no clip.
export const upgradeServices = [
  { id: 'design', name: 'Custom design', line: 'We design your site from scratch around your business.', price: `From ${customDesign[0].price}`, video: upgradeVideos.design },
  { id: 'pages', name: 'More pages', line: 'Pages for a service, a place or a project type.', price: `${extraPages.price} ${extraPages.label}`, video: upgradeVideos.pages },
  { id: 'seo', name: 'Monthly SEO', line: 'Ongoing work to get your site found on Google.', price: `From ${seoPlans[0].price} a month`, video: upgradeVideos.seo },
  { id: 'unsure', name: 'Not sure yet', line: 'Tell us about your site and we will say what fits.', price: '', video: null },
]
