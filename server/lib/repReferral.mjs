// Resin Rock sales reps who send people to /marketing-help/?ref=<key>. Only these keys are trusted: the page's
// tag comes from the visitor's browser, so the server looks the rep up here and never uses a name from the request.
// Keep in step with REP_KEYS in src/data/repReferral.js.
export const REPS = {
  james: { key: 'james', first: 'James', name: 'James Adkins' },
  joe: { key: 'joe', first: 'Joe', name: 'Joe Albert' },
}

export const repFor = (value) => {
  const key = typeof value === 'string' ? value.trim().toLowerCase() : ''
  return Object.hasOwn(REPS, key) ? REPS[key] : null
}

// The Wavefront CRM's own interest values for what the form offers.
const INTERESTS = {
  'paid ads management': ['Digital Marketing & Paid Ads'],
  'brand design': ['Graphic Design & Branding'],
  'social media management': ['Social Media Management'],
  'web design': ['Website Development'],
  'seo and content': ['Website SEO', 'Content Creation'],
}
export const interestsFor = (need) => INTERESTS[String(need || '').trim().toLowerCase()]
