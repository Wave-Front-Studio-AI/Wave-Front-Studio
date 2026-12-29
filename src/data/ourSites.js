import { showElevated, showMichigan, showSmith } from '../lib/pending.js'

// Real websites and apps the studio built, for the row on the home page and the portfolio.
// `tie` says how each company relates to us, every time. The clients that have
// not said yes yet are left out of a live build (src/lib/pending.js).
const picture = (name) => ({
  small: `/images/gallery/${name}-720.webp`,
  image: `/images/gallery/${name}-1080.webp`,
  large: `/images/gallery/${name}-2160.webp`,
})

const elevated = showElevated
  ? [
      { name: 'Elevated Curb Creations', tie: 'Concrete curbing in Wisconsin', href: '/elevated-case-study/', cta: 'Elevated case study', alt: 'The Elevated Curb Creations homepage, with a photo of poured curbing beside a white fence', ...picture('elevated-curbs') },
      { name: 'Elevated Resin Creations', tie: 'A Resin Rock installer in Wisconsin', href: '/elevated-case-study/', cta: 'Elevated case study', alt: 'The Elevated Resin Creations homepage, with a resin bound driveway photo and estimate buttons', ...picture('elevated-resin') },
    ]
  : []
const michigan = showMichigan
  ? [{ name: 'Resin Bound of Northern Michigan', tie: 'A Resin Rock installer in Michigan', href: 'https://resinboundofnorthernmichigan.com/', alt: 'The Resin Bound of Northern Michigan homepage, with a photo of water running through a piece of resin bound stone', ...picture('michigan') }]
  : []

const smith = showSmith
  ? [{ name: 'Smith Land Management', tie: 'A Resin Rock installer in Wisconsin', href: 'https://smithlandmanagement.net/', alt: 'The Smith Land Management homepage, with an excavator against a grey sky and buttons to call or ask for a quote', ...picture('smith') }]
  : []

// The two apps, also shown on the mobile app page. Each picture is the app's own
// home page, where the figures and names are sample data.
export const ourApps = [
  { name: 'Meeting Center', tie: 'An app we built', href: 'https://meeting-center.com/', about: 'Scheduling, video calls and AI notes in one tool.', alt: 'The Meeting Center homepage, with a sample booking calendar beside the words Scheduling, video calls and AI notes in one tool', ...picture('meeting-center') },
  { name: 'CallDeck', tie: 'An app we built', href: 'https://calldeck.wavefrontstudiollc.com/', about: 'Call center software that puts the whole call floor on one screen. We built it for our own outbound call team, which still runs its day in it.', alt: 'The CallDeck homepage, with a team dashboard filled with sample call figures', ...picture('calldeck') },
]

export const ourSites = [
  { name: 'Resin Rubber', tie: 'Related company', href: 'https://resin-rubber.com/', alt: 'The Resin Rubber homepage, with a photo of a blue rubber basketball court in a garden', ...picture('rubber') },
  { name: 'Glow Surfaces', tie: 'Related company', href: 'https://glowsurfaces.com/', alt: 'The Glow Surfaces homepage, with jars of glowing blue and green stone', ...picture('glow') },
  ...smith,
  ...michigan,
  ...ourApps,
  { name: 'Resin Rock Saudi Arabia', tie: 'Our sister company’s distributor', href: 'https://resinrocksaudi.com/', alt: 'The Resin Rock Saudi Arabia homepage, with a globe and a button for Arabic', ...picture('saudi') },
  ...elevated,
  { name: 'Resin Rock', tie: 'Our sister company', href: 'https://resinrock.com/', alt: 'The Resin Rock homepage, with a rake pulling through mixed stone and a button to find an installer', ...picture('resinrock') },
]
