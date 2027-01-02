// The checks read src/routes.js the way the build does, so an offer that has
// ended by date (endedOffers) is not expected to have a page. Import this first.
process.env.BUILD_TIME ||= new Date().toISOString()
