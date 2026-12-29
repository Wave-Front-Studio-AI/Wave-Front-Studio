import assert from 'node:assert/strict'
import test from 'node:test'
import { SERVICES } from './generated/packages.js'
import { startingPrices } from './startingPrices.js'

test('the home page prices are the lowest ones in the package builder', () => {
  for (const [id, prices] of Object.entries(startingPrices)) {
    const { tiers } = SERVICES.find((service) => service.id === id)
    for (const [key, price] of Object.entries(prices)) {
      assert.equal(price, Math.min(...tiers.map((tier) => tier[key])), `${id} ${key}`)
    }
  }
})
