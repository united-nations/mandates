import assert from 'node:assert/strict'
import { test } from 'node:test'
import { divisionOf, wordsFor } from '#lib/document-breakdown/sentences'
import {
  testSnapshotId,
  testTrees,
} from '#lib/document-breakdown/test-snapshot'
import {
  BREAKDOWN_KEYS,
  BREAKDOWN_SNAPSHOT_ID,
  viewSettings,
} from '#lib/document-breakdown/views'
import { boxWordsInPlace, page, views } from '#lib/document-breakdown/words'

test('the boxes tested are those of the snapshot shown', () => {
  assert.equal(testSnapshotId, BREAKDOWN_SNAPSHOT_ID)
})

for (const key of BREAKDOWN_KEYS)
  test(`every box and division has words: ${key}`, () => {
    const tree = testTrees[key]
    assert.ok(views[key].tab && views[key].title)
    tree.boxes.forEach(({ parent, dividedBy }, box) => {
      const { label, verb } = wordsFor(tree, box)
      assert.ok(label)
      if (parent !== null) assert.ok(verb, tree.paths[box])
      if (dividedBy !== null) assert.ok(divisionOf(tree, box))
    })
  })

test('the parts of a box have different labels', () => {
  for (const tree of Object.values(testTrees))
    for (const parts of tree.parts) {
      const labels = parts.map((box) => wordsFor(tree, box).label)
      assert.equal(new Set(labels).size, labels.length)
    }
})

test('words for one place belong to a box of the snapshot', () => {
  const places = Object.values(testTrees).flatMap(({ key, boxes }) =>
    boxes.map(
      ({ parent, meaning }) =>
        `${key}/${parent === null ? '' : boxes[parent].meaning}/${meaning}`
    )
  )
  for (const place of Object.keys(boxWordsInPlace))
    assert.ok(places.includes(place), place)
})

test('boxes named in the settings are in the snapshot', () => {
  for (const { key, paths, boxes } of Object.values(testTrees)) {
    const { openAtFirst, bold } = viewSettings[key]
    for (const path of openAtFirst) assert.ok(paths.includes(path), path)
    for (const meaning of bold)
      assert.ok(boxes.some((box) => box.meaning === meaning))
  }
})

test('the terms name the budget year', () => {
  assert.match(page.terms[0], /2027/)
})
