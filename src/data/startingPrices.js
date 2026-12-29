// The lowest price of each part the home page names, in dollars: s is the setup
// fee, m is the monthly fee. Copied out of generated/packages.js so the home page
// does not have to load the whole price list. startingPrices.test.mjs fails if
// the two ever disagree.
export const startingPrices = {
  web: { s: 1800 },
  seo: { m: 500 },
  lead: { s: 2500, m: 150 },
}
