// The page James Adkins and Joe Albert (Resin Rock sales reps) send to people who ask about marketing:
// /marketing-help/?ref=james or ?ref=joe. What each service covers is read from src/data/services.js, so the
// page can never promise something the service pages do not. No prices and no results are claimed here.
import { services } from './services.js'

export const REP_REFERRAL_PATH = '/marketing-help/'

// The only tags the page and the lead service accept. Keep in step with server/lib/repReferral.mjs.
export const REP_KEYS = { james: 'James', joe: 'Joe' }

const service = (slug) => services.find((item) => item.slug === slug)
const pick = (slug, indexes) => indexes.map((index) => service(slug).features[index])

export const REP_SERVICES = [
  {
    id: 'ads',
    value: 'Paid ads management',
    title: 'Paid ads management',
    href: '/digital-marketing/',
    summary: 'Google Ads and paid social on Facebook, Instagram and TikTok, with tracking and monthly reviews.',
    covers: pick('digital-marketing', [0, 1, 5, 6, 7]),
  },
  {
    id: 'brand',
    value: 'Brand design',
    title: 'Brand design',
    href: '/graphic-design/',
    summary: 'A custom logo and brand identity, with the files you need for print and online.',
    covers: pick('graphic-design', [0, 1, 2, 5, 6]),
  },
  {
    id: 'social',
    value: 'Social media management',
    title: 'Social media management',
    href: '/social-media-strategy/',
    summary: 'Planned posts, graphics and video for the platforms your customers use.',
    covers: pick('social-media-strategy', [0, 1, 2, 5, 6]),
  },
  {
    id: 'web',
    value: 'Web design',
    title: 'Web design',
    href: '/web-development/',
    summary: 'A custom website that works on every phone and loads fast.',
    covers: pick('web-development', [0, 5, 6, 7]),
  },
  {
    id: 'seo',
    value: 'SEO and content',
    title: 'SEO and content',
    href: '/seo-service/',
    summary: 'Help for people searching Google to find you, with reporting every month.',
    covers: pick('seo-service', [0, 1, 4, 6, 7]),
  },
]

export const REP_CHOICES = [...REP_SERVICES.map(({ value, summary }) => ({ value, note: summary })), { value: 'Not sure yet', note: 'Tell us about your business and we will point you to what fits.' }]

export const REP_STEPS = [
  'Pick what you need, or tell us you are not sure.',
  'Send a short request.',
  'A person at Wavefront reads it and gets back to you.',
]

export const REP_FAQ = [
  ['Who is Wavefront Studio?', 'Wavefront Studio LLC is a marketing agency in Sarasota, Florida. It runs ads, designs brands, manages social media, builds websites and does SEO for businesses like yours.'],
  ['Why did someone from Resin Rock send me here?', 'Resin Rock is our sister company. Its sales reps pass this page to people who ask about marketing, and Wavefront does the marketing work.'],
  ['What does it cost?', 'We quote after you tell us what you need, so the price fits the job. Nothing is charged on this page.'],
  ['What happens after I send the form?', 'A person at Wavefront reads your request and gets back to you. You will only get texts if you tick the text box on the form.'],
  ['Which services do you cover?', 'Paid ads management, brand design, social media management, web design, and SEO and content. If you are not sure which one fits, pick Not sure yet and tell us about your business.'],
]
