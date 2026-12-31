import assert from 'node:assert/strict'
import test from 'node:test'
import {pageTitle} from '../src/lib/pageTitle.js'
import {swipeStep} from '../src/lib/swipe.js'

test('each page names itself in the browser tab', () => {
  const site = {products: [{name: 'Arlo Armchair', slug: 'sierra-armchair'}], siteTitle: 'Luvin Home | Bring Out the Best in Every Space'}
  assert.equal(pageTitle('/', site), site.siteTitle)
  assert.equal(pageTitle('/products/', site), 'Products | Luvin Home')
  assert.equal(pageTitle('/products/sierra-armchair', site), 'Arlo Armchair | Luvin Home')
  assert.equal(pageTitle('/services/custom-furniture', site), 'Custom Furniture | Luvin Home')
  assert.equal(pageTitle('/products/gone', site), site.siteTitle)
  assert.equal(pageTitle('/nowhere', site), site.siteTitle)
})

test('a sideways drag changes the photo, a tap or an up-and-down scroll does not', () => {
  const start = {x: 200, y: 200}
  assert.equal(swipeStep(start, {x: 120, y: 210}), 1)
  assert.equal(swipeStep(start, {x: 280, y: 190}), -1)
  assert.equal(swipeStep(start, {x: 190, y: 200}), 0)
  assert.equal(swipeStep(start, {x: 140, y: 320}), 0)
})
