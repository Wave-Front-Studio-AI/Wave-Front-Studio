// The sums behind the sample calculator on /custom-calculators/. The products,
// prices and coverage are made up for that page, and the page says so.
export const DEPTHS = [
  ['3/8 in', 0.375],
  ['1/2 in', 0.5],
  ['5/8 in', 0.625],
  ['3/4 in', 0.75],
  ['1 in', 1],
]
export const WASTE = [0, 5, 7, 10, 15]
export const MAX_AREA = 20000

const BAG_CUBIC_FEET = 0.36
const PRICE = { kit: 159, primer: 89, mesh: 274.5, bag: 27 }

export function estimate({ area, depth, waste }) {
  const square = Math.min(Math.max(Number(area) || 0, 0), MAX_AREA)
  const bags = Math.ceil((square * (depth / 12) * (1 + waste / 100)) / BAG_CUBIC_FEET)
  const lines = [
    ['Stone, 50 lb bags', bags, PRICE.bag],
    ['Binder kits', Math.ceil(bags / 4), PRICE.kit],
    ['Primer', Math.ceil(square / 250), PRICE.primer],
    ['Mesh rolls', Math.ceil(square / 500), PRICE.mesh],
  ].map(([name, quantity, each]) => ({ name, quantity, price: quantity * each }))
  return { lines, total: lines.reduce((sum, line) => sum + line.price, 0) }
}
