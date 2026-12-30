import assert from 'node:assert/strict'
import test from 'node:test'
import {homepageEditorView, validateHomepageInput} from '../api/_lib/homepage.js'
import {colourSwatch} from '../src/data/colourSwatches.js'
import {mission, orderSteps, segments, vision} from '../src/data/homeCopy.js'
import {availabilityNote} from '../src/lib/erpVariants.js'
import {homeProducts, isListed, landscapeFromUrl, MAX_HOME_PRODUCTS} from '../src/lib/homeProducts.js'
import {coverPhoto, placeTag, tagPosition} from '../src/lib/roomPhoto.js'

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

test('a click on the photo becomes a percentage inside the photo', () => {
  const box = {left: 100, top: 50, width: 400, height: 200}
  assert.deepEqual(tagPosition({x: 300, y: 100}, box), {x: 50, y: 25})
  assert.deepEqual(tagPosition({x: 90, y: 400}, box), {x: 0, y: 100})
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
  const sofa = placeTag(tag('sofa', 59, 70), photo, phone)
  assert.ok(Math.abs(sofa.left - phone.width / 2) < 1)
  assert.equal(placeTag(tag('armchair', 20.5, 62), photo, phone), null, 'a product that is cropped away has no tag')
})

test('a tag label opens towards the side with room', () => {
  const frame = {width: 1000, height: 500}
  const photo = {left: 0, top: 0, width: 1000, height: 500}
  assert.equal(placeTag(tag('a', 20, 50), photo, frame).labelSide, 'right')
  const right = placeTag(tag('a', 95, 50), photo, frame)
  assert.equal(right.labelSide, 'left')
  assert.ok(right.labelWidth > 0 && right.labelWidth < right.left)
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
