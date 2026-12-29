// Four homepage designs shown as concepts. Every business detail in them is made
// up (name, mark and a 555 phone number) and their forms send nothing. The files
// live in public/demos/concepts/<slug>/.
const concept = (slug, trade, note, alt) => ({
  slug,
  trade,
  note,
  alt,
  href: `/demos/concepts/${slug}/`,
  image: `/images/concepts/${slug}.webp`,
  small: `/images/concepts/${slug}-760.webp`,
})

export const conceptHomepages = [
  concept('roofing', 'Roofing', 'The phone number is the biggest thing after the headline, for someone with water coming in.', 'Concept roofing homepage with a large headline about leaks and roofs, and a large phone number'),
  concept('remodeling', 'Remodeling', 'It asks which room you want to change before it asks for your details.', 'Concept remodeling homepage over a photo of a white kitchen'),
  concept('lawn-care', 'Lawn care', 'Calling comes first, with a written quote request right under it.', 'Concept lawn care homepage with a dark green panel beside a photo of a house and lawn'),
  concept('floor-coating', 'Floor coating', 'Visitors pick a finish first, then ask for a quote.', 'Concept floor coating homepage over a photo of a flake epoxy garage floor'),
]
