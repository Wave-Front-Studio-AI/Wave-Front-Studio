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
