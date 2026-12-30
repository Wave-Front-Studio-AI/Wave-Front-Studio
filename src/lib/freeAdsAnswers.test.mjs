import test from 'node:test'
import assert from 'node:assert/strict'
import { MAX_AREAS } from '../data/freeAds.js'
import { addPlaces, sentFiles, stepProblems } from './freeAdsAnswers.js'

const business = { name: 'Pat Lee', company: 'Lee Floors', email: 'pat@example.com', phone: '(941) 555-0123', location: 'Sarasota, FL', facebook_page: 'facebook.com/leefloors' }
const ads = { option: 'ours', destination: 'A Facebook form', lead_delivery: 'Text', lead_caller: 'Pat' }

test('places keep the state, drop repeats and stop at the limit', () => {
  assert.deepEqual(addPlaces([], 'Bradenton, FL; Venice, FL\n34236'), ['Bradenton, FL', 'Venice, FL', '34236'])
  assert.deepEqual(addPlaces(['Venice, FL'], ' venice,  fl '), ['Venice, FL'])
  assert.deepEqual(addPlaces([], '<b|Venice>'), ['bVenice'])
  assert.equal(addPlaces([], Array.from({ length: 40 }, (_, i) => `Town ${i}`).join(';')).length, MAX_AREAS)
})

test('an empty step names every box that needs an answer', () => {
  assert.deepEqual(Object.keys(stepProblems(0, {})), ['name', 'company', 'email', 'phone', 'location', 'facebook_page'])
  assert.deepEqual(Object.keys(stepProblems(1, { places: [] })), ['work', 'places', 'radius', 'monthly_budget'])
  assert.deepEqual(Object.keys(stepProblems(2, {})), ['option', 'destination', 'lead_delivery', 'lead_caller'])
  assert.deepEqual(Object.keys(stepProblems(3, {})), ['agree'])
})

test('a Facebook link is needed unless they have no Page', () => {
  assert.deepEqual(stepProblems(0, business), {})
  for (const link of ['https://www.facebook.com/leefloors', 'm.facebook.com/leefloors', 'fb.com/leefloors']) assert.deepEqual(stepProblems(0, { ...business, facebook_page: link }), {})
  for (const link of ['', 'leefloors.com', 'facebook.com', 'notfacebook.com/lee']) assert.ok(stepProblems(0, { ...business, facebook_page: link }).facebook_page, link)
  assert.deepEqual(stepProblems(0, { ...business, facebook_page: '', no_facebook_page: 'yes' }), {})
})

test('their own ad account needs one number, or the box that says they have none', () => {
  assert.deepEqual(stepProblems(2, ads), {})
  const own = { ...ads, option: 'own' }
  assert.ok(stepProblems(2, own).business_id)
  assert.ok(stepProblems(2, { ...own, ad_account_id: '123' }).ad_account_id)
  assert.deepEqual(stepProblems(2, { ...own, ad_account_id: 'act_123456789012345' }), {})
  assert.deepEqual(stepProblems(2, { ...own, ids_unknown: 'yes' }), {})
  assert.ok(stepProblems(2, { ...ads, needs_link: true, landing_page: 'nothing' }).landing_page)
})

test('only files that arrived are sent', () => {
  const link = { name: 'a.jpg', url: 'https://resinrockpro.app/files?f=x_adm-0123456789abcdef-1.jpg', type: 'image/jpeg', size: 9 }
  assert.deepEqual(sentFiles([{ state: 'done', link }, { state: 'failed' }, { state: 'done', link: { ...link, url: 'https://example.com/adm-1.jpg' } }]), [link])
})
