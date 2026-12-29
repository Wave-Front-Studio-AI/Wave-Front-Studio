import assert from 'node:assert/strict'
import test from 'node:test'
import { legalBySlug } from './data/generated/legal.js'

const text = (slug) => legalBySlug[slug].content.replace(/<[^>]+>/g, ' ').replace(/&#8220;|&#8221;/g, '"').replace(/\s+/g, ' ')

test('Terms of Use says Resin Rock LLC operates Resin Rock Pro, not Wavefront Studio LLC', () => {
  const terms = text('terms-of-use')
  assert.match(terms, /Resin Rock LLC operates Resin Rock Pro/)
  assert.match(terms, /Wavefront Studio LLC operates Wavefront Studio/)
  assert.doesNotMatch(terms, /applications Wavefront Studio LLC operates/)
  assert.doesNotMatch(terms, /We also operate two software applications of our own/)
})

test('accessibility statement exists with a way to reach us and no em dashes', () => {
  const page = legalBySlug.accessibility
  assert.ok(page, 'accessibility legal page is missing')
  const body = text('accessibility')
  assert.match(body, /info@wavefrontstudiollc\.com/)
  assert.match(body, /\(941\) 415-2595/)
  assert.match(body, /WCAG\) 2\.1 at level AA/)
  assert.ok(!body.includes('\u2014'))
})
