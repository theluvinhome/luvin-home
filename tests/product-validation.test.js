import assert from 'node:assert/strict'
import test from 'node:test'
import {validateProductInput} from '../api/_lib/product.js'

const activeProduct = {
  name: 'QA Chair', slug: 'qa-chair', sku: 'QA-001', status: 'active', price: 1200000,
  collection: {id: 'collection-dining-collection'}, materials: ['Solid wood'],
  mainImage: {url: 'https://example.com/chair.jpg', altText: 'QA chair'},
}

test('active product maps to the Supabase content shape', () => {
  const {product, errors} = validateProductInput(activeProduct)
  assert.equal(errors, undefined)
  assert.equal(product.slug, 'qa-chair')
  assert.deepEqual(product.collection, {id: 'collection-dining-collection'})
  assert.deepEqual(product.mainImage, {url: 'https://example.com/chair.jpg', altText: 'QA chair'})
})

test('legacy Sanity payloads still validate', () => {
  const {product, collectionId, errors} = validateProductInput({
    ...activeProduct,
    slug: {current: 'qa-chair'},
    collection: {_ref: 'collection-dining-collection'},
    mainImage: {image: {asset: {url: 'https://example.com/chair.jpg'}}, altText: 'QA chair'},
  })
  assert.equal(errors, undefined)
  assert.equal(product.collection.id, collectionId)
  assert.equal(product.mainImage.url, 'https://example.com/chair.jpg')
})

test('active product requires category, SKU, material, and image', () => {
  const {errors} = validateProductInput({name: 'Incomplete', slug: 'incomplete', status: 'active', price: 10})
  assert.equal(errors.length, 4)
})

test('draft product can be saved before active-only fields are complete', () => {
  const {product, errors} = validateProductInput({name: 'Early Draft', slug: 'early-draft', status: 'draft', price: 0})
  assert.equal(errors, undefined)
  assert.equal(product.status, 'draft')
})

test('admin validation enforces the Studio dimension and weight limits', () => {
  const {product, errors} = validateProductInput({
    ...activeProduct,
    dimensions: 'x'.repeat(200),
    weight: 'y'.repeat(100),
  })
  assert.equal(errors, undefined)
  assert.equal(product.dimensions.length, 120)
  assert.equal(product.weight.length, 40)
})

test('the colour a main photo shows survives a save, and is absent when not set', () => {
  const withColour = validateProductInput({...activeProduct, mainImage: {...activeProduct.mainImage, colour: 'Stone Grey'}})
  assert.equal(withColour.product.mainImage.colour, 'Stone Grey')
  assert.equal('colour' in validateProductInput(activeProduct).product.mainImage, false)
})

test('product-page details are kept, with table sizes stored as numbers', () => {
  const {product, errors} = validateProductInput({
    ...activeProduct,
    tableSize: {length: '131', width: 71, height: '75'},
    seats: ' 4 people ',
    materialNotes: [{title: 'Sintered stone', text: 'Wipe with a damp cloth.'}, {title: '', text: ''}],
    deliveryNotes: 'Across Indonesia', assemblyInformation: 'Included', warranty: '1 year',
  })
  assert.equal(errors, undefined)
  assert.deepEqual(product.tableSize, {length: 131, width: 71, height: 75})
  assert.equal(product.seats, '4 people')
  assert.deepEqual(product.materialNotes, [{title: 'Sintered stone', text: 'Wipe with a damp cloth.'}])
  assert.deepEqual([product.deliveryNotes, product.assemblyInformation, product.warranty], ['Across Indonesia', 'Included', '1 year'])
})

test('a product without the new details still saves, and cleared details are stored empty', () => {
  const plain = validateProductInput(activeProduct)
  const cleared = validateProductInput({...activeProduct, tableSize: {length: '', width: '', height: ''}, materialNotes: []})
  for (const {product, errors} of [plain, cleared]) {
    assert.equal(errors, undefined)
    assert.equal(product.tableSize, null)
    assert.deepEqual(product.materialNotes, [])
    assert.equal(product.warranty, '')
  }
})

test('a partial or impossible table size is rejected', () => {
  for (const tableSize of [{length: 131, width: 71}, {length: 131, width: 0, height: 75}, {length: 'long', width: 71, height: 75}, {length: 501, width: 71, height: 75}]) {
    const {errors} = validateProductInput({...activeProduct, tableSize})
    assert.equal(errors?.length, 1, JSON.stringify(tableSize))
    assert.match(errors[0], /Table size/)
  }
})

test('material notes need a title and a description, four at most', () => {
  assert.match(validateProductInput({...activeProduct, materialNotes: [{title: 'Stone', text: ''}]}).errors[0], /both a title/)
  const five = Array.from({length: 5}, () => ({title: 'Stone', text: 'Text'}))
  assert.match(validateProductInput({...activeProduct, materialNotes: five}).errors[0], /at most 4/)
})

test('a sofa size is stored as numbers with its type, complete or not at all', () => {
  const size = (sofaSize) => validateProductInput({...activeProduct, sofaSize})
  assert.deepEqual(size({kind: 'armchair', width: '124', depth: 85, height: '70'}).product.sofaSize, {kind: 'armchair', width: 124, depth: 85, height: 70})
  assert.equal(size({kind: 'throne', width: 224, depth: 85, height: 70}).product.sofaSize.kind, 'sofa')
  for (const empty of [undefined, null, {kind: 'armchair'}, {kind: 'sofa', width: '', depth: '', height: ''}]) assert.equal(size(empty).product.sofaSize, null)
  for (const wrong of [{width: 224}, {width: 224, depth: 0, height: 70}, {width: 501, depth: 85, height: 70}]) assert.match(size(wrong).errors[0], /Sofa size/)
})

test('a product cannot have both a table size and a sofa size', () => {
  const {errors} = validateProductInput({...activeProduct, tableSize: {length: 131, width: 71, height: 75}, sofaSize: {kind: 'sofa', width: 224, depth: 85, height: 70}})
  assert.equal(errors.length, 1)
  assert.match(errors[0], /not both/)
})
