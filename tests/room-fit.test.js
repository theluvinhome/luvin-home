import assert from 'node:assert/strict'
import test from 'node:test'
import {askMessage} from '../src/lib/ask.js'
import {metres, roomFit, sofaFit, sofaForWall, usableSofaSize, usableTableSize} from '../src/lib/roomFit.js'

const elora = {length: 131, width: 71}

test('a 3.0 x 2.7 m room: the table lies across and fits', () => {
  const fit = roomFit(elora, {width: 300, length: 270})
  assert.deepEqual([fit.turned, fit.side, fit.end, fit.tightest, fit.level], [false, 84, 99, 84, 'fits'])
})

test('a long room turns the table', () => {
  const fit = roomFit(elora, {width: 200, length: 400})
  assert.deepEqual([fit.turned, fit.across, fit.down, fit.side, fit.end, fit.level], [true, 71, 131, 64, 134, 'tight'])
})

test('the limits: exactly 75 cm fits, exactly 90 cm is comfortable, just below is not', () => {
  const level = (gap) => roomFit({length: 100, width: 100}, {width: 100 + 2 * gap, length: 400}).level
  assert.deepEqual([74, 75, 89, 90].map(level), ['tight', 'fits', 'fits', 'comfortable'])
})

test('a table larger than the room does not fit', () => {
  assert.equal(roomFit({length: 240, width: 100}, {width: 180, length: 180}).level, 'none')
  assert.equal(roomFit({length: 300, width: 110}, {width: 300, length: 270}).level, 'none', 'no space left at all')
})

test('only a complete table size is used', () => {
  assert.deepEqual(usableTableSize({tableSize: {length: 131, width: 71, height: 75}}), {length: 131, width: 71, height: 75})
  for (const product of [undefined, {}, {tableSize: null}, {tableSize: {length: 131, width: 71}}, {tableSize: {length: 0, width: 71, height: 75}}]) {
    assert.equal(usableTableSize(product), null)
  }
})

test('the WhatsApp message carries the room only when it was set', () => {
  const product = {name: 'Elora Dining Table'}
  const base = 'Hello Luvin Home, I would like to ask about the Elora Dining Table.'
  assert.equal(askMessage(product), base)
  assert.equal(askMessage(product, '', {width: 320, length: 260}), `${base} My dining area is 3.2 m x 2.6 m.`)
  assert.equal(askMessage(product, 'Grey', {width: 320, length: 260}), `${base} I'm interested in the Grey colour. My dining area is 3.2 m x 2.6 m.`)
  assert.equal(metres(300), '3.0 m')
})

const arloSofa = {width: 224, depth: 85, height: 70}
const arloArmchair = {width: 124, depth: 85, height: 70}

test('a sofa stands in the middle of the wall, with the space in front deciding', () => {
  assert.deepEqual(sofaFit(arloSofa, {wall: 350, depth: 300}), {side: 63, front: 215, over: -126, level: 'comfortable'})
  const level = (front) => sofaFit(arloSofa, {wall: 350, depth: 85 + front}).level
  assert.deepEqual([0, 74, 75, 89, 90].map(level), ['none', 'tight', 'fits', 'fits', 'comfortable'])
})

test('a sofa wider than the wall does not fit, and one exactly as wide does', () => {
  assert.deepEqual([sofaFit(arloSofa, {wall: 200, depth: 300}).level, sofaFit(arloSofa, {wall: 200, depth: 300}).over], ['wide', 24])
  assert.deepEqual([sofaFit(arloSofa, {wall: 224, depth: 300}).level, sofaFit(arloSofa, {wall: 224, depth: 300}).side], ['comfortable', 0])
  assert.equal(sofaFit({width: 224.4, depth: 85}, {wall: 224, depth: 300}).level, 'wide')
})

test('only a complete sofa size is used', () => {
  assert.deepEqual(usableSofaSize({sofaSize: arloSofa}), {kind: 'sofa', ...arloSofa})
  assert.equal(usableSofaSize({sofaSize: {kind: 'armchair', ...arloArmchair}}).kind, 'armchair')
  for (const product of [undefined, {}, {sofaSize: null}, {sofaSize: {width: 224, depth: 85}}, {sofaSize: {...arloSofa, height: 0}}]) {
    assert.equal(usableSofaSize(product), null)
  }
})

test('for a narrow wall the widest listed sofa of the same category that fits is named', () => {
  const collection = {slug: 'sofa-collection'}
  const sofa = {name: 'Sofa', collection, sofaSize: arloSofa}
  const armchair = {name: 'Armchair', collection, sofaSize: arloArmchair}
  const products = [
    sofa, armchair,
    {name: 'Smaller', collection, sofaSize: {...arloArmchair, width: 90}},
    {name: 'Archived', collection, status: 'archived', sofaSize: {...arloSofa, width: 190}},
    {name: 'Other category', collection: {slug: 'dining'}, sofaSize: {...arloSofa, width: 190}},
    {name: 'No size', collection},
  ]
  assert.equal(sofaForWall(products, sofa, 200)?.product, armchair)
  assert.equal(sofaForWall(products, sofa, 80), null)
  assert.equal(sofaForWall([{name: 'A'}, {name: 'B', sofaSize: arloArmchair}], {name: 'A', sofaSize: arloSofa}, 200), null, 'no category, no suggestion')
})

test('the WhatsApp message describes the wall for a sofa', () => {
  assert.equal(askMessage({name: 'Arlo Armchair'}, 'Sand Beige', {wall: 350, depth: 300}),
    "Hello Luvin Home, I would like to ask about the Arlo Armchair. I'm interested in the Sand Beige colour. My wall is 3.5 m wide and the room is 3.0 m deep.")
})
