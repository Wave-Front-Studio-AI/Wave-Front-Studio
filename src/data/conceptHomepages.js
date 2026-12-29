// Four homepage designs shown as concepts. Every business detail in them is made
// up (name, mark and a 555 phone number) and their forms send nothing. The files
// live in public/demos/concepts/<slug>/.
const concept = (slug, title, note, alt) => ({
  slug,
  title,
  note,
  alt,
  href: `/demos/concepts/${slug}/`,
  image: `/images/concepts/${slug}.webp`,
  small: `/images/concepts/${slug}-760.webp`,
})

export const conceptHomepages = [
  concept('roofing', 'Concept: roofing company', 'The phone number is the biggest thing after the headline, for someone with water coming in.', 'Concept roofing homepage with a large headline about leaks and roofs, and a large phone number'),
  concept('remodeling', 'Concept: remodeling company', 'It asks which room you want to change before it asks for your details.', 'Concept remodeling homepage over a photo of a white kitchen'),
  concept('lawn-care', 'Concept: lawn care company', 'Calling comes first, with a written quote request right under it.', 'Concept lawn care homepage with a dark green panel beside a photo of a house and lawn'),
  concept('floor-coating', 'Concept: floor coating company', 'Visitors pick a finish first, then ask for a quote.', 'Concept floor coating homepage over a photo of a flake epoxy garage floor'),
]
