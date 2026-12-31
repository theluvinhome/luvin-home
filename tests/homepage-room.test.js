import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {homepageEditorView, validateHomepageInput} from '../api/_lib/homepage.js'
import {colourSwatch} from '../src/data/colourSwatches.js'
import {mission, orderSteps, segments, vision} from '../src/data/homeCopy.js'
import {availabilityNote} from '../src/lib/erpVariants.js'
import {homeProducts, isListed, landscapeFromUrl, MAX_HOME_PRODUCTS} from '../src/lib/homeProducts.js'
import {coverPhoto} from '../src/lib/roomPhoto.js'

const input = (change) => validateHomepageInput({heroTitle: 'T', vision, mission, segments, ...change})
const tag = (productId, x = 50, y = 50) => ({productId, x, y})

test('room hero: the style and up to three product tags are saved', () => {
  const {fields} = input({heroStyle: 'room', heroTags: [{...tag('product-a', 20.54, 62), extra: 'dropped'}, tag('product-b', -5, 140)]})
  assert.equal(fields.heroStyle, 'room')
  assert.deepEqual(fields.heroTags, [{productId: 'product-a', x: 20.5, y: 62}, {productId: 'product-b', x: 0, y: 100}])
  assert.equal('heroTags' in input({}).fields, false, 'no heroTags key means keep the current tags')
  assert.deepEqual(input({heroImage: null, heroTags: [tag('product-a')]}).fields.heroTags, [], 'removing the photo removes its tags')
  assert.deepEqual(homepageEditorView({heroStyle: 'room', heroTags: [tag('a')]}).heroTags, [tag('a')])
  assert.equal(homepageEditorView({}).heroTags, null)
})

test('room hero: too many, repeated or incomplete tags are refused', () => {
  for (const heroTags of [
    ['a', 'b', 'c', 'd'].map((id) => tag(id)),
    [tag('a'), tag('a')],
    [tag('')],
    [{productId: 'a', x: 10}],
    [{productId: 'a', x: null, y: 5}],
    [{productId: 'a', x: '10', y: 5}],
    [null],
  ]) assert.ok('errors' in input({heroTags}), JSON.stringify(heroTags))
})

test('the photo always covers its frame, and a phone keeps the first product in view', () => {
  for (const frame of [{width: 375, height: 350}, {width: 900, height: 420}, {width: 1280, height: 600}, {width: 2560, height: 600}]) {
    for (const ratio of [0.7, 1.5, 2.4]) {
      for (const focus of [0, 20, 59, 100]) {
        const photo = coverPhoto(frame, ratio, focus)
        assert.ok(photo.left <= 0 && photo.top <= 0, 'no gap left or top')
        assert.ok(photo.left + photo.width >= frame.width - 0.01 && photo.top + photo.height >= frame.height - 0.01, 'no gap right or bottom')
      }
    }
  }
  const phone = {width: 375, height: 350}
  const photo = coverPhoto(phone, 1.5, 59)
  assert.ok(Math.abs(photo.left + 0.59 * photo.width - phone.width / 2) < 1, 'the sofa is in the middle of the phone')
})

test('homepage products: featured and listed, in sort order, at most six, never empty by accident', () => {
  const product = (name, change = {}) => ({name, status: 'active', featured: true, displayOrder: 10, ...change})
  const list = [product('late', {displayOrder: 30}), product('first', {displayOrder: 1}), product('archived', {status: 'archived'}), product('draft', {status: 'draft'}), product('plain', {featured: false}), product('gone', {status: 'soldOut'})]
  assert.deepEqual(homeProducts(list).map((item) => item.name), ['first', 'gone', 'late'])
  assert.deepEqual(homeProducts([product('plain', {featured: false}), product('archived', {status: 'archived'})]).map((item) => item.name), ['plain'], 'nothing featured shows the catalogue')
  assert.equal(homeProducts(Array.from({length: 9}, (_, i) => product(`p${i}`))).length, MAX_HOME_PRODUCTS)
  assert.deepEqual(homeProducts([]), [])
  assert.equal(isListed({}), true, 'fallback products have no status')
})

test('photo shape comes from the file name when it carries one', () => {
  assert.equal(landscapeFromUrl({url: 'https://x/image-abc-1536x1024-png-abc-1536.webp'}), true)
  assert.equal(landscapeFromUrl({url: 'https://x/image-abc-1024x1536-jpg-abc.webp'}), false)
  assert.equal(landscapeFromUrl({url: 'https://x/62ddf4c7-a058-4d62-sofa-1600.webp'}), null)
  assert.equal(landscapeFromUrl(null), null)
})

test('colour dots only for known names; stock notes match the catalogue', () => {
  assert.equal(colourSwatch(' Sand beige '), '#CDB193')
  assert.equal(colourSwatch('Midnight Blue'), null)
  assert.equal(colourSwatch(undefined), null)
  const variants = (...available) => ({erp: {variants: available.map((value, i) => ({sku: `s${i}`, colour: 'Sand Beige', available: value}))}})
  assert.equal(availabilityNote(variants(true, false)), '')
  assert.equal(availabilityNote(variants(false, false)), 'Out of stock')
  assert.equal(availabilityNote({status: 'soldOut'}), 'Out of stock')
  assert.equal(availabilityNote({...variants(true), status: 'soldOut'}), '', 'ERP stock wins')
  assert.equal(availabilityNote({...variants(false), status: 'comingSoon'}), 'Coming soon')
})

test('how to order has three steps and states no price', () => {
  assert.equal(orderSteps.length, 3)
  assert.ok(!/Rp|IDR|\d/.test(JSON.stringify(orderSteps)))
})

test('the homepage photo carries no product names, but keeps the saved place in view', () => {
  const hero = readFileSync(new URL('../src/components/home/RoomHero.jsx', import.meta.url), 'utf8')
  assert.ok(!/product\.name|to=\{`\/products/.test(hero))
  assert.match(hero, /heroTags\?\.\[0\]\?\.x/)
})
