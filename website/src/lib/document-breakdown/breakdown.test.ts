import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  isWithin,
  lineage,
  readBreakdowns,
} from '#lib/document-breakdown/breakdown'
import {
  boxNamed,
  testRows,
  testTrees,
} from '#lib/document-breakdown/test-snapshot'
import { BREAKDOWN_KEYS } from '#lib/document-breakdown/views'

test('every view divides the same documents', () => {
  assert.equal(testRows.length, 249)
  for (const key of BREAKDOWN_KEYS) {
    const { documents, cited } = testTrees[key].boxes[0].counts
    assert.deepEqual([documents, cited], [42948, 2722])
  }
})

test('the steps lead to the recent uncited policy texts', () => {
  const tree = testTrees.step_by_step
  const last = boxNamed(tree, 'adopted_2016_to_2025')
  assert.deepEqual(
    lineage(tree, last).map((box) => tree.boxes[box].counts.documents),
    [42948, 40226, 29317, 11798, 909]
  )
  assert.ok(isWithin(tree, last, 0))
  assert.ok(!isWithin(tree, 0, last))
})

const altered = (at: number, change: object) =>
  testRows.map((row, n) => (n === at ? { ...row, ...change } : row))

test('parts that do not add up are refused', () => {
  assert.throws(() => readBreakdowns(altered(2, { document_count: 1 })), /hold/)
})

test('rows out of order, without a parent or of an unknown view are refused', () => {
  assert.throws(
    () => readBreakdowns(altered(3, { box_position: 9 })),
    /out of order/
  )
  assert.throws(
    () => readBreakdowns(altered(3, { parent_box_path: 'nowhere' })),
    /no parent/
  )
  assert.throws(
    () => readBreakdowns(altered(0, { breakdown_key: 'by_colour' })),
    /unknown breakdown/
  )
})

test('a missing view is refused', () => {
  assert.throws(
    () =>
      readBreakdowns(
        testRows.filter(({ breakdown_key }) => breakdown_key !== 'by_subject')
      ),
    /no by_subject/
  )
})
