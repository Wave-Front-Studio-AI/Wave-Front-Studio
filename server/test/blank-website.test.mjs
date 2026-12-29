import test from 'node:test'
import assert from 'node:assert/strict'
import { processLead } from '../lib/processLead.mjs'

// The quote forms and the Growth Audit form let the website box stay empty.
test('a lead with a blank website is accepted and stored', async () => {
  let saved
  const result = await processLead(
    { name: 'Ada', email: 'ada@example.com', phone: '', website: '', source: 'growth-audit' },
    { leadNotify: {} },
    async (lead) => {
      saved = lead
      return { id: 'lead-1' }
    },
    async () => false,
    async () => false,
    async () => false,
  )
  assert.equal(result.status, 201)
  assert.equal(saved.website, '')
})
