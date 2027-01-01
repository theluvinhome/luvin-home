import assert from 'node:assert/strict'
import test from 'node:test'
import {fillRow, landscapeFirst} from '../src/lib/homeProducts.js'
import {DEFAULT_LIVING_ROOM, DEFAULT_ROOM, fitPieces, MAX_FIT_PIECES, roomFit, sofaFit, sofaVerdict, tableVerdict} from '../src/lib/roomFit.js'

const photo = (shape) => ({url: `https://x/image-abc-${shape === 'wide' ? '1536x1024' : '1024x1536'}-jpg-abc.webp`})
const product = (name, change = {}) => ({name, status: 'active', displayOrder: 10, mainImage: photo('tall'), ...change})
const tableSize = {length: 131, width: 71, height: 75}
const sofaSize = {kind: 'sofa', width: 224, depth: 85, height: 70}
const names = (pieces) => pieces.map(({product: {name}}) => name)

test('homepage room check: every listed product with a complete size, landscape photos first, then sort order', () => {
  const list = [
    product('table', {displayOrder: 6, tableSize}),
    product('set', {displayOrder: 4, tableSize}),
    product('armchair', {displayOrder: 2, sofaSize: {...sofaSize, kind: 'armchair', width: 124}}),
    product('sofa', {displayOrder: 3, sofaSize, mainImage: photo('wide')}),
    product('no size', {displayOrder: 1}),
    product('incomplete', {tableSize: {length: 131, width: 71}}),
    product('archived', {status: 'archived', tableSize}),
    product('draft', {status: 'draft', sofaSize}),
  ]
  const pieces = fitPieces(list)
  assert.deepEqual(names(pieces), ['sofa', 'armchair', 'set', 'table'])
  assert.deepEqual([pieces[0].table, pieces[0].sofa], [null, sofaSize])
  assert.deepEqual([pieces[3].table, pieces[3].sofa], [tableSize, null])
  assert.equal(list[0].name, 'table', 'the given list keeps its order')
})

test('homepage room check: at most six choices, none without sizes', () => {
  assert.equal(fitPieces(Array.from({length: 9}, (_, i) => product(`t${i}`, {tableSize}))).length, MAX_FIT_PIECES)
  assert.deepEqual(fitPieces([product('plain')]), [])
  assert.deepEqual(fitPieces([]), [])
})

test('the answers for the live sizes in the starting rooms', () => {
  assert.deepEqual(tableVerdict(roomFit(tableSize, DEFAULT_ROOM)), ['It fits', 'About 84 cm on the tightest side. That is enough to pull out a chair, with less room to walk behind it.'])
  assert.deepEqual(sofaVerdict(sofaSize, sofaFit(sofaSize, DEFAULT_LIVING_ROOM)), ['It fits comfortably', 'About 63 cm is left on each side and 215 cm in front. People can walk past while others are seated.'])
  const wide = {...sofaSize, width: 380}
  assert.deepEqual(sofaVerdict(wide, sofaFit(wide, DEFAULT_LIVING_ROOM)), ['It is too wide for this wall', 'The sofa is 380 cm wide, 30 cm more than your wall.'])
})

test('one row: a landscape photo takes two of the four columns, and earlier products go first', () => {
  const wide = (name) => name.startsWith('w')
  assert.deepEqual(fillRow(['a', 'w1', 'b', 'c'], wide), ['a', 'w1', 'b'])
  assert.deepEqual(fillRow(['w1', 'w2', 'a'], wide), ['w1', 'w2'])
  assert.deepEqual(fillRow(['a', 'w1', 'w2', 'b'], wide), ['a', 'w1', 'b'], 'a photo that is too wide is passed over')
  assert.deepEqual(fillRow(['a', 'b', 'c', 'd', 'e'], wide), ['a', 'b', 'c', 'd'])
  assert.deepEqual(fillRow([], wide), [])
  assert.deepEqual(landscapeFirst(['a', 'w1', 'b', 'w2'], wide), ['w1', 'w2', 'a', 'b'])
})
