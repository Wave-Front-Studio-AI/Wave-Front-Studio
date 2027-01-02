import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { pagePictures, pictureAlt } from './pagePictures.js'

test('every still has a description, and only plain leather is left silent', () => {
  const stills = [...new Set(readdirSync('public/images/film').map((file) => file.replace(/(-m)?-\d+\.webp$/, '')))].sort()
  assert.deepEqual(Object.keys(pictureAlt).sort(), stills)
  assert.deepEqual(Object.keys(pictureAlt).filter((name) => !pictureAlt[name]), ['leather'])
})

test('every page opens on a still that exists', () => {
  for (const [page, { picture }] of Object.entries(pagePictures)) assert.ok(picture in pictureAlt, page)
})
