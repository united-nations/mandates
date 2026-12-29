import assert from 'node:assert/strict'
import { test } from 'node:test'
import { layoutFlow } from '#lib/document-breakdown/flow-layout'
import {
  atRest,
  easeInOut,
  flowMotion,
  frameAt,
  planMove,
  treeMapMotion,
} from '#lib/document-breakdown/movement'
import {
  boxNamed,
  testMeasure,
  testTrees,
} from '#lib/document-breakdown/test-snapshot'
import { layoutTreeMap } from '#lib/document-breakdown/tree-map-layout'
import {
  openingState,
  setOpen,
  viewOf,
} from '#lib/document-breakdown/view-state'

const tree = testTrees.step_by_step
const box = boxNamed(
  tree,
  '/not_cited_in_budget_documents/budget_and_procedural_texts'
)
const closed = viewOf(tree, openingState(tree))
const opened = viewOf(tree, setOpen(closed, box, true))
const parentOf = (n: number) => tree.boxes[n].parent

const flow = [closed, opened].map(
  (view) => layoutFlow(view, 1024, testMeasure).boxes
)
const map = [closed, opened].map(
  (view) => layoutTreeMap(view, 1014, testMeasure).boxes
)

test('easing starts, ends and turns in the middle', () => {
  assert.deepEqual([0, 0.5, 1].map(easeInOut), [0, 0.5, 1])
})

test('the box opened stays still in every frame', () => {
  const flowMove = planMove(atRest(flow[0]), flow[1], parentOf, flowMotion)
  const mapMove = planMove(atRest(map[0]), map[1], parentOf, treeMapMotion)
  for (const time of [0, 0.2, 0.5, 0.8, 1]) {
    const inFlow = frameAt(flowMove, time, flowMotion).get(box)!
    assert.equal(inFlow.box.y, flow[0].get(box)!.y)
    const inMap = frameAt(mapMove, time, treeMapMotion).get(box)!
    assert.equal(inMap.box.x, map[0].get(box)!.x)
    assert.equal(inMap.box.width, map[0].get(box)!.width)
  }
})

test('parts grow out of their box and go back into it', () => {
  const part = tree.parts[box][0]
  const parent = flow[0].get(box)!
  const open = planMove(atRest(flow[0]), flow[1], parentOf, flowMotion)
  const first = frameAt(open, 0, flowMotion).get(part)!
  assert.equal(first.seen, 0)
  assert.equal(first.box.x, parent.x + 12)
  assert.equal(first.box.y, parent.y)
  const last = frameAt(open, 1, flowMotion).get(part)!
  assert.deepEqual([last.box, last.seen, last.ink], [flow[1].get(part), 1, 1])

  const close = planMove(atRest(map[1]), map[0], parentOf, treeMapMotion)
  const gone = frameAt(close, 1, treeMapMotion).get(part)!
  const outer = map[0].get(box)!
  assert.equal(gone.seen, 0)
  assert.ok(gone.box.x >= outer.x - 0.01)
  assert.ok(gone.box.x + gone.box.width <= outer.x + outer.width + 0.01)
})
