import assert from 'node:assert/strict'
import test from 'node:test'
import { isHiddenReviewer } from '../data/site.js'

test("the team's own reviews are hidden by first name or full name", () => {
  for (const name of ['Tony Dyke', 'daniel', ' Carla  Louise ', 'Muhammad Naveed', 'muhammad  naveed']) assert.equal(isHiddenReviewer(name), true, name)
})

test('customers who share part of a name still show', () => {
  for (const name of ['Muhammad Ali', 'Naveed Khan', 'Anna Thompson', '']) assert.equal(isHiddenReviewer(name), false, name)
})
