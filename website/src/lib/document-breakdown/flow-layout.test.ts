import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isWithin, lineage } from '#lib/document-breakdown/breakdown'
import {
  FLOW,
  layoutFlow,
  type FlowLayout,
} from '#lib/document-breakdown/flow-layout'
import { testMeasure, testTrees } from '#lib/document-breakdown/test-snapshot'
import {
  exclude,
  openingState,
  openTo,
  setOpen,
  viewOf,
  type View,
} from '#lib/document-breakdown/view-state'

const layout = (view: View) => layoutFlow(view, 1024, testMeasure)

function checkLabels({ boxes, headings }: FlowLayout) {
  const labels = [...boxes.values()].map((placed) => {
    const middle = placed.y + placed.height / 2
    return {
      column: placed.x,
      top: middle - (placed.rows * FLOW.line) / 2,
      bottom: middle + (placed.rows * FLOW.line) / 2,
    }
  })
  const titles = headings.map(({ x, y }) => ({
    column: x,
    top: y - 12,
    bottom: y + 3,
  }))
  const columns = Map.groupBy([...labels, ...titles], ({ column }) => column)
  for (const column of columns.values()) {
    column.sort((a, b) => a.top - b.top)
    column.forEach(({ top }, n) => {
      if (n > 0) assert.ok(top >= column[n - 1].bottom - 0.01)
    })
  }
}

for (const tree of Object.values(testTrees)) {
  test(`bars show their counts, and parts fill their box: ${tree.key}`, () => {
    const view = viewOf(tree, {
      ...openingState(tree),
      open: new Set(tree.boxes.keys()),
    })
    const { boxes } = layout(view)
    assert.equal(boxes.size, tree.boxes.length)
    for (const [box, { height, cited }] of boxes) {
      const { counts } = tree.boxes[box]
      assert.ok(Math.abs(height - (counts.documents * 300) / 42948) < 1e-6)
      assert.ok(Math.abs(cited - (counts.cited * 300) / 42948) < 1e-6)
      let from = boxes.get(box)!.y
      for (const part of tree.parts[box]) {
        assert.ok(Math.abs(boxes.get(part)!.fromY - from) < 1e-6)
        from += boxes.get(part)!.height
      }
    }
  })

  test(`opening a box moves only what is below it: ${tree.key}`, () => {
    const opening = openingState(tree)
    for (const box of tree.boxes.keys()) {
      if (box === 0 || tree.parts[box].length === 0) continue
      const view = viewOf(tree, openTo(viewOf(tree, opening), box))
      const toggled = viewOf(
        tree,
        setOpen(view, box, !view.state.open.has(box))
      )
      const before = layout(view).boxes
      const after = layout(toggled).boxes
      for (const [n, was] of before) {
        const now = after.get(n)
        if (!now) continue
        assert.equal(now.x, was.x)
        if (n === box || was.y < before.get(box)!.y)
          assert.equal(now.y, was.y, `${tree.paths[n]} on ${tree.paths[box]}`)
      }
    }
  })

  test(`labels and headings keep apart, open or excluded: ${tree.key}`, () => {
    const opening = openingState(tree)
    checkLabels(layout(viewOf(tree, opening)))
    const all = { ...opening, open: new Set(tree.boxes.keys()) }
    checkLabels(layout(viewOf(tree, all)))
    for (const box of tree.parts[0])
      checkLabels(layout(viewOf(tree, exclude(viewOf(tree, all), box))))
  })
}

test('each heading belongs to one open box, and ends with its parts', () => {
  const tree = testTrees.step_by_step
  const { boxes, headings } = layout(viewOf(tree, openingState(tree)))
  assert.deepEqual(headings.map(({ text }) => text).sort(), [
    'By citation',
    'By kind of text',
    'By later text of the same title',
    'By year adopted',
  ])
  for (const { box, y, end } of headings) {
    const inside = [...boxes.values()].filter(
      (placed) => lineage(tree, placed.box).at(-2) === box
    )
    assert.ok(inside.every((placed) => placed.y > y && placed.y < end))
    assert.ok(inside.every((placed) => isWithin(tree, placed.box, box)))
  }
})
