// The 90 days of free ad management page (src/pages/FreeAds.jsx).
//
// Sign-ups also go to the ad team's private chat in Resin Rock Pro, through the
// public form that app already has (server/lib/adSignup.mjs). That form checks
// every answer against its own lists, so the choices below are its words
// exactly. Changing one here means changing it there first
// (resinrock-pro-real: base44/shared/adManagementSignup.ts).
export const FREE_ADS_PATH = '/free-ads/'
export const FREE_ADS_SOURCE = 'free-ads'

// Where photos and videos are sent, and the only links accepted back with a sign-up.
export const AD_FILES_URL = 'https://resinrockpro.app/functions/ad-management-page'
export const AD_FILE_LINK = /^https:\/\/resinrockpro\.app\/files\?f=[^&\s]*adm-[^&\s]+$/

export const MAX_PHOTOS = 12
export const MAX_VIDEOS = 3
export const MAX_AREAS = 25

export const RADIUS = ['Just that town or ZIP', '5 miles around each', '10 miles around each', '15 miles around each', '25 miles around each', '40 miles around each']
export const BUDGETS = ['Under $500 a month', '$500 to $1,000 a month', '$1,000 to $2,000 a month', 'Over $2,000 a month', 'Not sure yet']
export const STARTS = ['Right away', 'In the next 2 weeks', 'Next month']
export const LEADS_BY = ['Text', 'Email', 'Text and email']
export const DESTINATIONS = ['My website or landing page', 'A Facebook form', 'Not sure, help me choose']
export const ACCOUNTS = [
  { value: 'ours', title: 'From our ad account', note: 'The easiest way. You approve access to your Facebook Page and we do the rest.' },
  { value: 'own', title: 'From my own ad account', note: 'The ads run on your own card, so the account and its history stay yours.' },
]

export const FORM_STEPS = ['Your business', 'The jobs you want', 'How the ads run', 'Photos, then send']

export const FREE_ADS_STEPS = [
  'You fill in the form. It takes about 5 minutes.',
  'We call you to go over the towns and the ad budget. If you do not have a Facebook Page yet, we help you make one on that call.',
  'Facebook asks whoever manages your Page to give us access. You tap Approve, so you never send us a password.',
  'Your ads start, and the leads come straight to you by text, email or both.',
]

export const FREE_ADS_FAQ = [
  [
    'What do I pay during the 90 days?',
    'Only the ad budget, which is what Meta charges to show your ads. We do not charge for building the ads, running them or sending you the leads.',
  ],
  [
    'What happens after 90 days?',
    'We tell you the monthly price to keep going, and you decide. There is no contract, and nothing carries on unless you say yes.',
  ],
  [
    'Do I need a website?',
    'No. A Facebook form lets people send you their details without leaving Facebook. If you do have a website, we can send them there.',
  ],
  [
    'Whose ad account do the ads run from?',
    'Ours or yours. With ours, you approve access to your Page and we set up the rest. With yours, we send a request to work in your account, and the ads are paid for on your own card.',
  ],
]
