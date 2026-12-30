import assert from 'node:assert/strict'
import test from 'node:test'
import {askMessage} from '../src/lib/ask.js'
import {metres, roomFit, usableTableSize} from '../src/lib/roomFit.js'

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
