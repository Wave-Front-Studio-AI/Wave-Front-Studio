import assert from 'node:assert/strict'
import test from 'node:test'
import { LEAD_LENGTH, arrangeReviews } from './arrangeReviews.js'

const review = (length, author = `r${length}`) => ({ author, text: 'x'.repeat(length) })

test('the first review short enough leads, and a long one never does', () => {
  const { lead, rest } = arrangeReviews([review(997), review(321), review(258), review(302), review(497)])
  assert.equal(lead.text.length, 321)
  assert.deepEqual(rest.map((item) => item.text.length), [258, 302, 497, 997])
})

test('with only long reviews, none leads and all of them still show', () => {
  const { lead, rest } = arrangeReviews([review(900), review(LEAD_LENGTH + 1)])
  assert.equal(lead, null)
  assert.equal(rest.length, 2)
})

test('empty reviews are left out, and no reviews is fine', () => {
  assert.deepEqual(arrangeReviews([{ author: 'a', text: '' }, { author: 'b' }]), { lead: null, rest: [] })
  assert.deepEqual(arrangeReviews(), { lead: null, rest: [] })
})
