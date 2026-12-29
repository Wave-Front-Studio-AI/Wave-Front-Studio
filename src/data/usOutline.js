// A rough outline of the lower 48 states as [longitude, latitude], enough to
// draw a recognizable dot map (RoutingStory). Not for measuring anything.
export const usOutline = [
  [-124.7, 48.4], [-123, 48.2], [-122.8, 49], [-95.2, 49], [-94.6, 48.7], [-92, 48.3], [-89.6, 48], [-92.1, 46.75], [-90.5, 46.6], [-88.2, 47.4],
  [-87.4, 46.5], [-84.8, 46.5], [-84.1, 46], [-84.8, 45.9], [-87, 45.7], [-87.9, 43], [-87.5, 41.7], [-86.6, 41.9], [-86.3, 43], [-86.4, 44],
  [-85.5, 45.1], [-84.7, 45.7], [-83.4, 45.2], [-83.4, 44.1], [-83.9, 43.7], [-82.9, 44], [-82.4, 43], [-83.1, 42.1], [-82.5, 41.5], [-81.2, 41.8],
  [-79, 42.7], [-79, 43.3], [-76.8, 43.3], [-76.2, 43.6], [-76.3, 44.2], [-75, 45], [-71.5, 45], [-70.8, 45.4], [-70, 46.7], [-69.2, 47.4],
  [-68.3, 47.3], [-67.8, 47], [-67.8, 45.7], [-67, 44.8], [-69, 44], [-70.2, 43.6], [-70.8, 42.8], [-70.7, 42], [-70, 41.7], [-71.4, 41.4],
  [-73.7, 40.9], [-74, 40.5], [-74.1, 39.7], [-75, 38.9], [-75.5, 39.5], [-75.1, 38.4], [-76, 37.2], [-76, 36.9], [-75.6, 35.3], [-76.6, 34.7],
  [-77.9, 33.9], [-79.2, 33.2], [-80.9, 32], [-81.4, 31], [-81.3, 29.8], [-80.6, 28.4], [-80.1, 26.8], [-80.3, 25.4], [-81.1, 25.2], [-81.8, 26.1],
  [-82.7, 27.6], [-82.7, 28.8], [-83.9, 30], [-85.3, 29.7], [-86.5, 30.4], [-88.1, 30.3], [-89.4, 30.3], [-89.3, 29.2], [-90.6, 29.1], [-91.8, 29.6],
  [-93.8, 29.7], [-94.9, 29.2], [-96.5, 28.4], [-97.3, 27.3], [-97.2, 25.9], [-99.1, 26.4], [-99.5, 27.5], [-100.7, 29.1], [-101.4, 29.8], [-102.6, 29.7],
  [-103.1, 29], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.8], [-108.2, 31.3], [-111, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34], [-120.6, 34.5],
  [-121.9, 36.6], [-122.5, 37.7], [-123.8, 39.3], [-124.4, 40.4], [-124.1, 41.9], [-124.5, 42.8], [-124, 45], [-124, 46.3],
]

const rad = (deg) => (deg * Math.PI) / 180
const n = (Math.sin(rad(29.5)) + Math.sin(rad(45.5))) / 2
const c = Math.cos(rad(29.5)) ** 2 + 2 * n * Math.sin(rad(29.5))
const rho0 = Math.sqrt(c - 2 * n * Math.sin(rad(37.5))) / n

// Albers equal-area, the usual projection for maps of the US. About 16 units
// wide; x runs east and y runs south.
export function project([lon, lat]) {
  const rho = Math.sqrt(c - 2 * n * Math.sin(rad(lat))) / n
  const theta = n * rad(lon + 96)
  return [rho * Math.sin(theta) * 22, (rho * Math.cos(theta) - rho0) * 22]
}

function inside(x, y, shape) {
  let within = false
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[i]
    const [bx, by] = shape[j]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) within = !within
  }
  return within
}

// Every grid point that falls on land, in staggered rows.
export function mapDots(step) {
  const shape = usOutline.map(project)
  const dots = []
  let row = 0
  for (let y = -6.5; y <= 6.5; y += step * 0.87, row++) {
    for (let x = -10 + (row % 2) * (step / 2); x <= 10; x += step) if (inside(x, y, shape)) dots.push([x, y])
  }
  return dots
}

// Invented places. The home is in Florida; the first two pins are the nearest
// installer and the next one along. None is a real customer or installer.
export const home = project([-81.9, 28])
export const pins = [
  [-81.8, 31.4], [-85.6, 32.9], [-79.8, 34.4], [-90.4, 32.4], [-77.8, 37.4], [-84.4, 37.6], [-95.6, 30.9], [-97.6, 34.4], [-76.4, 40.6], [-82.8, 40.4],
  [-88.6, 40.2], [-93.4, 41.8], [-89.6, 44.2], [-95.4, 45.6], [-101.6, 39.4], [-101.8, 33.6], [-105.6, 40.4], [-106.2, 35.4], [-111.6, 34], [-112.2, 40.6],
  [-117.4, 34.6], [-120.4, 37.4], [-121.6, 44.4], [-119.4, 47.2], [-109, 45.8], [-73.4, 43.2],
].map(project)
