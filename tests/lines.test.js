import assert from 'node:assert/strict'
import test from 'node:test'
import {validateProductInput} from '../api/_lib/product.js'
import {fromLines, toLines} from '../src/lib/lines.js'

/** Types text one key at a time through a controlled field, as the admin form does. */
const typeInto = (text) => {
  let items = []
  for (const key of text) items = fromLines(toLines(items) + key)
  return items
}

test('typing keeps commas, spaces and new lines as typed', () => {
  const text = 'Iron art steel, plywood, and Panakin leather\nBlack metal legs'
  assert.equal(toLines(typeInto(text)), text)
  assert.deepEqual(typeInto(text), ['Iron art steel, plywood, and Panakin leather', 'Black metal legs'])
})

test('saving trims the items and drops empty lines', () => {
  const {product} = validateProductInput({
    name: 'Table', slug: 'table', status: 'draft',
    materials: typeInto('  Steel, black \n\nStone\n'),
    benefits: fromLines(''),
  })
  assert.deepEqual(product.materials, ['Steel, black', 'Stone'])
  assert.deepEqual(product.benefits, [])
})

test('a field without a list shows as empty', () => {
  for (const value of [null, undefined, []]) assert.equal(toLines(value), '')
})
