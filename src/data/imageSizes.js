// Intrinsic sizes of the images the page templates take from data files, so
// every <img> carries width and height and the layout is reserved before the
// file arrives (no jump as it loads). Add an entry when a data file starts
// using a new image; an image missing here simply renders without the two
// attributes, as before.
const sizes = {
  '/images/After-Visuilize.webp': [1200, 800],
  '/images/Before-Visuilize.webp': [1200, 746],
  '/images/calc.webp': [1036, 528],
  '/images/work/resinrock-site.webp': [1440, 900],
  '/images/work/resinrockleads-site.webp': [1440, 900],
  '/images/work/resinrock-search-results.webp': [1200, 754],
  '/images/work/resinrocksaudi-site.webp': [1440, 900],
  '/images/work/ss-salon-demo.webp': [1440, 900],
  '/images/work/father-and-son-pavers-demo.webp': [1440, 900],
  '/images/work/abs-auto-demo.webp': [1440, 900],
  '/images/work/brunetti-dental-demo.webp': [1440, 900],
  '/images/work/carla-louise-demo.webp': [1440, 900],
  '/images/work/garden-of-joy-demo.webp': [1440, 900],
  '/images/work/rr-form.webp': [1440, 900],
  '/images/work/rr-form-760.webp': [760, 475],
  '/images/work/rr-find.webp': [1440, 900],
  '/images/work/rr-find-760.webp': [760, 475],
  '/images/work/rr-bound.webp': [1440, 900],
  '/images/work/rr-bound-760.webp': [760, 475],
  '/images/work/rrl-how.webp': [1440, 900],
  '/images/work/rrl-how-760.webp': [760, 475],
  '/images/work/sa-ar.webp': [1440, 900],
  '/images/work/sa-ar-760.webp': [760, 475],
  '/images/work/resinrockleads-clean.webp': [1440, 900],
  '/images/work/resinrockleads-clean-760.webp': [760, 475],
  '/images/work/rr-form-m.webp': [780, 1688],
  '/images/work/rrl-how-m.webp': [780, 1688],
  '/images/work/elevated-curbs-m.webp': [780, 1500],
  '/images/work/elevated-resin-m.webp': [780, 1500],
  '/images/work/elevated-curbs-home.webp': [1440, 720],
  '/images/work/elevated-curbs-home-760.webp': [760, 380],
  '/images/work/elevated-resin-home.webp': [1440, 720],
  '/images/work/elevated-resin-home-760.webp': [760, 380],
  '/images/work/elevated-curbs-colors.webp': [1440, 900],
  '/images/work/elevated-curbs-colors-760.webp': [760, 475],
  '/images/work/elevated-resin-beforeafter.webp': [1440, 900],
  '/images/work/elevated-resin-beforeafter-760.webp': [760, 475],
  '/images/work/elevated-resin-projects.webp': [1440, 900],
  '/images/work/elevated-resin-projects-760.webp': [760, 475],
  '/images/concepts/roofing.webp': [1440, 900],
  '/images/concepts/roofing-760.webp': [760, 475],
  '/images/concepts/lawn-care.webp': [1440, 900],
  '/images/concepts/lawn-care-760.webp': [760, 475],
  '/images/concepts/remodeling.webp': [1440, 900],
  '/images/concepts/remodeling-760.webp': [760, 475],
  '/images/concepts/floor-coating.webp': [1440, 900],
  '/images/concepts/floor-coating-760.webp': [760, 475],
  '/wave-logo.webp': [480, 150],
}

export function sizeOf(src) {
  const size = sizes[src]
  return size ? { width: size[0], height: size[1] } : {}
}
