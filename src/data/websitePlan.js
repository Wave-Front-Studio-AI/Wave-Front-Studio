// The $199 a month website. Terms from Tony, 2026-12-19: 12 month minimum, $149 setup, free for
// anyone who signs up in 2026. Every number on the page comes from here.
import { NEW_YEAR_WINDOW } from '../newYearWindow.js'

export const WEBSITE_PLAN_PATH = '/website-plan/'

export const WEBSITE_PLAN = { monthly: 199, setup: 149, minMonths: 12 }

// Free setup ends with 2026, the same second as the New Year offer.
export const FREE_SETUP_ENDS = NEW_YEAR_WINDOW.endsShort

export const firstYearTotal = (freeSetup) => WEBSITE_PLAN.monthly * WEBSITE_PLAN.minMonths + (freeSetup ? 0 : WEBSITE_PLAN.setup)

// Proposed. Tony still has to confirm this list. The page was made indexable on Dec 22, 2026 at Danny's request, before that confirmation.
export const WEBSITE_PLAN_INCLUDES = [
  'Up to 5 pages, such as Home, Services, About, Gallery and Contact',
  'Built with your words, photos, logo and colors',
  'Works on phones, tablets and computers',
  'A contact form that sends each inquiry to you',
  'Secure hosting, looked after by us',
  'Small changes every month, like new photos, prices or opening hours',
]

export const WEBSITE_PLAN_STEPS = [
  'Send the form, or book a 30 minute call.',
  'We talk through your business and send you the agreement.',
  'We build your site and you check it before anyone else sees it.',
  'You approve it and we put it live.',
]

export const websitePlanFaq = (freeSetup) => [
  [
    'How much do I pay in the first year?',
    freeSetup
      ? `$${firstYearTotal(true).toLocaleString('en-US')}. That is $${WEBSITE_PLAN.monthly} a month for ${WEBSITE_PLAN.minMonths} months, with no setup fee when you sign up by ${FREE_SETUP_ENDS}, 2026. From January 1 setup is $${WEBSITE_PLAN.setup}.`
      : `$${firstYearTotal(false).toLocaleString('en-US')}. That is $${WEBSITE_PLAN.setup} for setup, then $${WEBSITE_PLAN.monthly} a month for ${WEBSITE_PLAN.minMonths} months.`,
  ],
  [
    `Why is there a ${WEBSITE_PLAN.minMonths} month minimum?`,
    'We do most of the work before your site goes live. The plan spreads that cost over the year, so you do not pay for the whole website up front. Our other monthly services are different: for most of them we recommend three months, so there is time to see the results.',
  ],
  [
    'Is the website mine if I leave?',
    'Yes. Our hosting ends with your plan, so the site is offline until you set it up with a new host.',
  ],
  ['Do I pay anything on this page?', 'No. The form only tells us you are interested. You read and sign an agreement before you pay anything.'],
  [
    'What if I need more than 5 pages, or SEO and ads?',
    'We can add them. Each one has its own price, and nothing starts until you say yes to a written quote.',
  ],
]
