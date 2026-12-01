// Search layer for /new-year/: title, description and JSON-LD. Once the offer is over
// the same page keeps its URL and a 200 status but stops advertising a deal that no longer exists.
import { NEW_YEAR_FAQ, NEW_YEAR_PATH as PATH } from './newYearPage.js'
import { NEW_YEAR_WINDOW } from '../newYearWindow.js'
import { absoluteUrl, byOrganization, pageGraph, webPage } from './seo.js'

export const NEW_YEAR_LIVE_TITLE = '20% Off Websites and Marketing, Book by Dec 31 | Wavefront Studio'
export const NEW_YEAR_ENDED_TITLE = 'The New Year 20% off offer has ended | Wavefront Studio'
const LIVE_DESCRIPTION =
  'Book any Wavefront website or marketing package by December 31, 2026 and take 20% off setup and one-time prices, and off monthly fees for your first 3 months. Work can start in January.'
const ENDED_DESCRIPTION = 'The New Year 20% off offer closed on December 31, 2026. See our prices or send a request and we reply within two working days.'

const faqPage = () => ({
  '@type': 'FAQPage',
  '@id': `${absoluteUrl(PATH)}#faq`,
  url: absoluteUrl(PATH),
  isPartOf: { '@id': `${absoluteUrl(PATH)}#webpage` },
  mainEntity: NEW_YEAR_FAQ.map(([question, answer]) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
})

const service = () => ({
  '@type': 'Service',
  '@id': `${absoluteUrl(PATH)}#service`,
  name: 'Websites and marketing packages',
  serviceType: 'Web design and digital marketing',
  description: LIVE_DESCRIPTION,
  url: absoluteUrl(PATH),
  provider: byOrganization,
  areaServed: 'US',
  offers: {
    '@type': 'Offer',
    name: '20% off any website or marketing package',
    description: '20% off setup and one-time prices, and 20% off monthly fees for the first 3 months, on any website or marketing package booked by December 31, 2026. Work can start in January.',
    url: absoluteUrl(PATH),
    validFrom: NEW_YEAR_WINDOW.start,
    validThrough: NEW_YEAR_WINDOW.validThrough,
    availability: 'https://schema.org/InStock',
    seller: byOrganization,
  },
})

export function newYearSeo({ ended = false } = {}) {
  const title = ended ? NEW_YEAR_ENDED_TITLE : NEW_YEAR_LIVE_TITLE
  const description = ended ? ENDED_DESCRIPTION : LIVE_DESCRIPTION
  const page = webPage({ path: PATH, name: title, description, dateModified: '2026-12-01' })
  if (ended) return { title, description, canonical: PATH, modified: '2026-12-01', schema: pageGraph(page) }
  return { title, description, canonical: PATH, modified: '2026-12-01', schema: pageGraph(page, service(), faqPage()) }
}
