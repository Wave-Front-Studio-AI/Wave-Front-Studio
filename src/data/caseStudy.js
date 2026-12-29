// Resin Rock case study. The page stays out of search (routes.js, noindex).
//
// The words come from `projects` in site.js and from the live public sites
// (resinrock.com, resinrockleads.com, resinrocksaudi.com). Add nothing you
// cannot point to.
export const caseStudy = {
  path: '/resin-rock-case-study/',
  metaTitle: 'Resin Rock Lead System Case Study | Wavefront Studio',
  metaDescription: 'How Wavefront Studio built the websites and lead routing that pass a homeowner from our sister company, Resin Rock, to an installer near them.',

  // Result figures. The band appears only when at least one entry has a name in
  // approvedBy. To add one:
  // { value: '', label: '', source: 'where it was read', dates: 'period', approvedBy: 'who said yes' }
  figures: [],

  // Word for word, with the person's permission. The band appears only when at
  // least one entry has approvedBy:
  // { text: '', name: '', role: '', approvedBy: '' }
  quotes: [],

  // One homeowner inquiry, followed through the system.
  steps: [
    {
      key: 'in',
      tab: 'What comes in',
      title: 'A homeowner asks for an installer',
      body: 'The form on resinrock.com asks who they are, where the job is and what kind of project it is. The address matters most, because it decides who hears about it.',
      facts: ['Name, email and phone', 'Address, ZIP code, state and city', 'Type of project'],
      shot: 'rr-form',
      crop: 800,
      phone: 'rr-form-m',
      alt: 'The installer request form on resinrock.com, asking for contact details, address and project type',
      source: 'resinrock.com, installer request form',
    },
    {
      key: 'sort',
      tab: 'What the system does',
      title: 'It checks where the customer is',
      body: 'Inquiries from several websites arrive in one system. It reads each customer’s location and picks the nearest available installer, so nobody sorts and forwards leads by hand.',
      facts: ['One inbox for several websites', 'Matched by location', 'No manual forwarding'],
      shot: 'rrl-how',
      crop: 640,
      phone: 'rrl-how-m',
      alt: 'The How It Works section of Resin Rock Leads, explaining that leads are matched by location and plan',
      source: 'resinrockleads.com, how the matching works',
    },
    {
      key: 'who',
      tab: 'Who gets it',
      title: 'An installer who covers that area',
      body: 'Resin Rock supplies the materials and trains installers. The installer does the work. Installers join through Resin Rock Leads, another related company, where each lead goes to one installer and is not shared.',
      facts: ['Matched on service area', 'Sent to one installer', 'The homeowner gets the installer’s details by email'],
      shot: 'resinrockleads-clean',
      alt: 'The Resin Rock Leads homepage, offering leads to professional installers',
      source: 'resinrockleads.com',
    },
    {
      key: 'fallback',
      tab: 'If the form fails',
      title: 'There is still a way to reach a person',
      body: 'If the form does not load, the page says so and gives a phone number, so the team can take the details by phone.',
      facts: ['Phone number under the form', 'A person takes the details'],
      shot: 'rr-form',
      crop: 800,
      phone: 'rr-form-m',
      alt: 'The installer request form on resinrock.com, with a phone number under the submit button',
      source: 'resinrock.com, find an installer',
    },
  ],
}
