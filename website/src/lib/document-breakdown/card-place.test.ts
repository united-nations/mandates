import assert from 'node:assert/strict'
import { test } from 'node:test'
import { placeCard, type Edges } from '#lib/document-breakdown/card-place'

const window: Edges = { left: 8, top: 8, right: 992, bottom: 692 }
const card = { width: 300, height: 90 }
const place = (left: number, top: number, right: number, bottom: number) => {
  const box = { left, top, right, bottom }
  const pointer = { x: (left + right) / 2, y: (top + bottom) / 2 }
  const at = placeCard(box, card, pointer, window)
  if (at)
    assert.ok(
      at.x >= right ||
        at.x + card.width <= left ||
        at.y >= bottom ||
        at.y + card.height <= top
    )
  return at
}

test('a card stands beside, below or above its box', () => {
  assert.equal(place(100, 100, 300, 200)?.x, 310)
  assert.equal(place(600, 100, 900, 200)?.x, 290)
  assert.equal(place(50, 100, 950, 200)?.y, 210)
  assert.equal(place(50, 400, 950, 650)?.y, 300)
})

test('a card with no room is not shown', () => {
  assert.equal(place(50, 50, 950, 650), null)
  const low = { ...window, bottom: 80 }
  assert.equal(
    placeCard({ ...low, right: 100 }, card, { x: 9, y: 9 }, low),
    null
  )
})
