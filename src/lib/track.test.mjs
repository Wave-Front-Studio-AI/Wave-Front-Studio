import assert from 'node:assert/strict'
import test from 'node:test'
import { eventParams } from './track.js'

test('only listed events and listed fields get through', () => {
  assert.equal(eventParams('made_up', { a: 1 }), null)
  assert.deepEqual(eventParams('audit_step', { step: 2, extra: 'x' }), { step: '2' })
})

test('email addresses and phone numbers are never sent', () => {
  assert.deepEqual(eventParams('form_error', { form: 'teardown', reason: 'dana@example.com' }), { form: 'teardown' })
  assert.deepEqual(eventParams('cta_click', { label: '(941) 555-0123', place: 'home' }), { place: 'home' })
})
