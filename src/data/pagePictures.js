// The picture each page opens on: a still in public/images/film, and whose
// screen it shows. The screens are real pages and posts the studio made.
// DESIGN.md says how a picture is made.
const ours = {
  resinRock: 'On the screen: resinrock.com, built for our sister company.',
  rubber: 'On the screen: resin-rubber.com, built for a related company.',
  site: 'On the screen: this website.',
}

export const pagePictures = {
  services: { picture: 'follow', note: 'On the laptop: resinrock.com, built for our sister company.' },
  'web-development': { picture: 'laptop', note: ours.resinRock },
  'seo-service': { picture: 'saudi', note: 'On the screen: Resin Rock Saudi Arabia, a distributor of our sister company.' },
  'mobile-app-development': { picture: 'alert' },
  'social-media-strategy': { picture: 'reel', note: 'On the screen: a reel made for our sister company, Resin Rock.' },
  'graphic-design': { picture: 'cards', note: 'On the cards: the logos of our sister company and other related companies.' },
  'digital-marketing': { picture: 'row', note: 'On the screens: pages and posts made for our related companies.' },
  'lead-capture': { picture: 'alert' },
  'custom-works': { picture: 'tools', note: 'On the screens: tools from this website.' },
  'live-visualizer': { picture: 'visualizer', note: 'On the screen: the sample on this page.' },
  'custom-calculators': { picture: 'calculator', note: 'On the screen: the sample on this page.' },
  'ai-chatbot': { picture: 'chat', note: 'On the screen: a sample chat.' },
  place: { picture: 'edge', note: ours.site },
  portfolio: { picture: 'rubber', note: 'In front: resin-rubber.com. Behind it: Glow Surfaces and Resin Rock. All three are related companies.' },
  'case-study': { picture: 'find', note: ours.resinRock },
  compare: { picture: 'site', note: ours.rubber },
  about: { picture: 'mark' },
  blog: { picture: 'post', note: 'On the screen: an article from this blog.' },
  // No screen here: another article's title beside this one's would confuse.
  article: { picture: 'leather' },
  author: { picture: 'mark' },
}

// What each picture shows, for people who cannot see it and for image search.
// Plain leather says nothing, so it stays empty and screen readers skip it.
export const pictureAlt = {
  leather: '',
  alert: 'A phone on black leather. Its screen says someone just sent a quote request from the website.',
  calculator: 'A phone showing a material calculator with boxes for area, depth and waste',
  cards: 'Black business cards, with the Resin Rock logo on the one in front',
  chat: 'A phone showing a sample website chat about a leaking flat roof',
  edge: 'A phone showing the first question of the Growth Audit: what do you do, and where?',
  find: 'A laptop showing the page on resinrock.com where homeowners look for an installer near them',
  follow: 'A laptop, and in front of it a phone with a new quote request on the screen',
  laptop: 'A laptop showing the resinrock.com home page',
  mark: 'The Wavefront Studio wave logo in metal on black leather',
  post: 'A phone showing a Wavefront Studio blog article about owning your domain',
  reel: 'A phone playing a Resin Rock reel of a resin-bound driveway',
  row: 'Three phones in a row, showing a pool project, the Glow Rock page and a reel',
  rubber: 'Laptops showing three websites, with resin-rubber.com in front',
  saudi: 'A laptop showing the Resin Rock Saudi Arabia home page',
  site: 'A phone showing the resin-rubber.com home page',
  tools: 'Three phones showing the Growth Audit, the surface visualizer and the material calculator',
  visualizer: 'A laptop showing the same path before and after a new surface',
}
