// "Follow one lead" on the home page: an invented example, told in five stops.
// The pictures come from scripts/make-lead-screens.mjs. `lost` says who a normal
// business loses at that stop; the page calls the whole thing an example.
export const leadStory = {
  title: 'It is 9:14 p.m. and a roof is leaking in Bradenton.',
  // The 3D version has the dots; the list for phones has only the screens.
  copy: 'Dana reaches for a phone. So do other people with a leak tonight. At every step, some of them give up.',
  copy3d: 'Dana reaches for a phone. The teal dot is Dana. The pale ones are other people with a leak tonight. Watch where they drop out.',
  note: 'An example we made up to show the path.',
  note3d: 'An example we made up to show the path. The dots are an illustration, not a statistic.',
}

export const leadStops = [
  {
    time: '9:14',
    label: 'Search',
    title: 'Dana searches, and you are in the list.',
    copy: 'To be there you need a filled-in Google profile, real reviews, and a page about the exact job in the exact town.',
    lost: 'businesses Google cannot match to a leak in Bradenton. Nobody even sees their name.',
    link: ['How we get you into that list', '/seo-service/'],
    alt: 'A phone showing a search for roof leak repair near me. Your business is the first result, highlighted.',
  },
  {
    time: '9:15',
    label: 'Website',
    title: 'Your page opens and says you fix leaks.',
    copy: 'Dana is standing on a wet carpet. The page has to load fast, name the problem, and put the button under a thumb.',
    lost: 'the people who watched a blank page, then went back and tapped the next roofer.',
    link: ['How we build websites', '/web-development/'],
    alt: 'The business’s website on a phone. It asks “Roof leaking tonight?” above a button that says Get help with a leak.',
  },
  {
    time: '9:17',
    label: 'Message',
    title: 'Three boxes and Dana is done.',
    copy: 'What is wrong, a name, a number to text. You can ask everything else once you are talking.',
    lost: 'the ones who met a twelve-box form, or a phone that rings out after five.',
    link: ['How lead capture works', '/lead-capture/'],
    alt: 'A short form on a phone, filled in: a water stain on the bedroom ceiling, the name Dana and a phone number.',
  },
  {
    time: '9:18',
    label: 'Reply',
    title: 'Dana gets an answer before the bucket is full.',
    copy: 'The system replies in your words, asks for a photo and offers two times that are free in your calendar. You can be asleep.',
    lost: 'leads that sit in an inbox until morning. Somebody else answered first.',
    link: ['How the AI assistant replies', '/ai-chatbot/'],
    alt: 'A text conversation. The business replies within a minute, offers 8:30 or 1:00, and Dana picks 8:30.',
  },
  {
    time: '9:20',
    label: 'Booked',
    title: 'You wake up to a job at 8:30.',
    copy: 'Six minutes from search to calendar, with the photo attached. The website, the marketing and the replies did it together, which is why we build all three.',
    lost: null,
    link: ['See the whole package', '/digital-marketing/'],
    alt: 'Tomorrow’s calendar. The empty 8:30 slot now holds Roof leak, Dana, with the photo attached.',
  },
].map((stop, index) => ({
  ...stop,
  before: `/images/story/${index + 1}a.webp`,
  after: `/images/story/${index + 1}b.webp`,
  small: `/images/story/${index + 1}b-520.webp`,
}))
