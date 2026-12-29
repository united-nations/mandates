import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isWithin } from '#lib/document-breakdown/breakdown'
import { testMeasure, testTrees } from '#lib/document-breakdown/test-snapshot'
import {
  layoutTreeMap,
  mapRootFor,
  squarify,
  TREE_MAP,
} from '#lib/document-breakdown/tree-map-layout'
import {
  isOpen,
  openingState,
  openTo,
  setOpen,
  viewOf,
  type View,
} from '#lib/document-breakdown/view-state'

const WIDTH = 1014
const layout = (view: View) => layoutTreeMap(view, WIDTH, testMeasure)

test('tiles fill their area in proportion', () => {
  const area = { x: 5, y: 7, width: 300, height: 200 }
  const items = [6, 6, 4, 3, 2, 2, 1].map((value, box) => ({ box, value }))
  const tiles = squarify(items, area)
  for (const { box, width, height } of tiles)
    assert.ok(Math.abs((width * height) / 60000 - items[box].value / 24) < 1e-9)
  assert.ok(tiles.every((tile) => tile.x >= 5 && tile.y >= 7))
  assert.ok(tiles.every((tile) => tile.x + tile.width <= 305.001))
})

for (const tree of Object.values(testTrees)) {
  test(`every box is drawn, and named on it or below: ${tree.key}`, () => {
    const view = viewOf(tree, {
      ...openingState(tree),
      open: new Set(tree.boxes.keys()),
    })
    const { boxes, unlabelled, tooSmallToOpen } = layout(view)
    for (const [box, placed] of boxes) {
      assert.equal(!placed.label, unlabelled.includes(box))
      if (placed.label && !placed.open && isOpen(view, box))
        assert.ok(tooSmallToOpen.includes(box))
      if (placed.width === 1 || placed.height === 1) continue
      const { home } = placed
      const share =
        ((placed.width + TREE_MAP.gap) * (placed.height + TREE_MAP.gap)) /
        (home.width * home.height)
      const { parent, counts } = tree.boxes[box]
      assert.ok(
        Math.abs(
          share - counts.documents / tree.boxes[parent!].counts.documents
        ) < 1e-6
      )
    }
  })

  test(`an opened box keeps its place or fills the map: ${tree.key}`, () => {
    for (const box of tree.boxes.keys()) {
      if (box === 0 || tree.parts[box].length === 0) continue
      const closed = setOpen(
        viewOf(tree, openTo(viewOf(tree, openingState(tree)), box)),
        box,
        false
      )
      const start = viewOf(tree, closed)
      const mapRoot = mapRootFor(start, box, WIDTH, testMeasure, 'box')
      const view = viewOf(tree, { ...closed, mapRoot })
      const before = layout(view).boxes
      assert.ok(before.has(box))

      const opened = viewOf(tree, setOpen(view, box, true))
      const root = mapRootFor(opened, box, WIDTH, testMeasure, 'parts')
      const after = layoutTreeMap(opened, WIDTH, testMeasure, root).boxes
      for (const part of tree.parts[box]) assert.ok(after.has(part))
      if (root !== mapRoot) continue
      for (const [n, was] of before) {
        if (n !== box && isWithin(tree, n, box)) continue
        const now = after.get(n)!
        assert.deepEqual(
          [now.x, now.y, now.width, now.height],
          [was.x, was.y, was.width, was.height]
        )
      }
    }
  })
}
