// Client websites we built, shown on the home and portfolio pages. All three
// businesses said yes to being shown on December 29, 2026. `tie` says how each
// one relates to us, because Resin Rock is our sister company.
const picture = (name) => ({ image: `/images/gallery/${name}-1080.webp`, small: `/images/gallery/${name}-720.webp` })

export const clientSites = [
  {
    name: 'Smith Land Management',
    tie: 'Resin Rock installer in Marshfield, Wisconsin',
    what: 'Resin Rock driveways and ground work, with a quote form on the page.',
    href: 'https://smithlandmanagement.net/',
    alt: 'The Smith Land Management homepage, with an excavator against a grey sky and buttons to call or ask for a quote',
    ...picture('smith'),
  },
  {
    name: 'Resin Bound of Northern Michigan',
    tie: 'Resin Rock installer in Michigan',
    what: 'Resin Rock driveways and walkways, with a colour visualiser and online booking.',
    href: 'https://resinboundofnorthernmichigan.com/',
    alt: 'The Resin Bound of Northern Michigan homepage, with a photo of water running through a piece of resin bound stone',
    ...picture('michigan'),
  },
  {
    name: 'Elevated Curb Creations',
    tie: 'Concrete curbing in Menasha, Wisconsin',
    what: 'Concrete landscape curbing, with a colour board and a free estimate form.',
    href: 'https://elevatedcurbs.com/',
    alt: 'The Elevated Curb Creations homepage, with a photo of poured curbing beside a white fence',
    ...picture('elevated-curbs'),
  },
  {
    name: 'Elevated Resin Creations',
    tie: 'Resin Rock installer in Menasha, Wisconsin',
    what: 'Resin driveways and patios, with a page for each kind of project.',
    href: 'https://elevatedresin.com/',
    alt: 'The Elevated Resin Creations homepage, with a resin bound driveway photo and estimate buttons',
    ...picture('elevated-resin'),
  },
]
