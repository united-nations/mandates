import assert from 'node:assert/strict'
import { test } from 'node:test'
import { boxNamed, testTrees } from '#lib/document-breakdown/test-snapshot'
import {
  canExclude,
  countShown,
  exclude,
  openingState,
  openTo,
  putBack,
  select,
  setOpen,
  viewOf,
} from '#lib/document-breakdown/view-state'

const tree = testTrees.step_by_step
const opening = openingState(tree)
const uncited = boxNamed(tree, '/not_cited_in_budget_documents')
const policy = boxNamed(tree, '/policy_texts')
const procedural = boxNamed(
  tree,
  '/not_cited_in_budget_documents/budget_and_procedural_texts'
)
const recent = boxNamed(tree, '/adopted_2016_to_2025')

test('selecting opens nothing, and selecting again clears', () => {
  const chosen = select(opening, policy)
  assert.equal(chosen.selected, policy)
  assert.equal(chosen.open, opening.open)
  assert.equal(select(chosen, policy).selected, null)
})

test('opening a box leaves the others and the selection alone', () => {
  const chosen = select(opening, policy)
  const opened = setOpen(viewOf(tree, chosen), procedural, true)
  assert.equal(opened.selected, policy)
  assert.deepEqual([...opened.open], [...opening.open, procedural])
  assert.equal(opened.lastToggled, procedural)
})

test('closing a box takes over the selection of a box inside it', () => {
  const inside = viewOf(tree, select(opening, recent))
  assert.equal(setOpen(inside, policy, false).selected, policy)
  const itself = viewOf(tree, select(opening, policy))
  assert.equal(setOpen(itself, policy, false).selected, policy)
})

for (const each of Object.values(testTrees))
  test(`excluding any box and undoing it keeps the sums: ${each.key}`, () => {
    const start = openingState(each)
    each.boxes.forEach(({ counts }, box) => {
      const view = viewOf(each, select(start, box))
      if (!canExclude(view, box)) return
      const without = exclude(view, box)
      const shown = countShown(each, without.excluded)
      assert.equal(without.selected, null)
      assert.equal(shown[0].documents, 42948 - counts.documents)
      each.parts.forEach((parts, n) => {
        if (parts.length > 0)
          assert.equal(
            parts.reduce((sum, part) => sum + shown[part].documents, 0),
            shown[n].documents
          )
      })
      assert.deepEqual(
        countShown(each, putBack(without, box).excluded),
        each.boxes.map((whole) => whole.counts)
      )
    })
  })

test('excluding a box replaces the exclusions inside it', () => {
  const first = exclude(viewOf(tree, opening), recent)
  const second = exclude(viewOf(tree, first), policy)
  assert.deepEqual(second.excluded, [policy])
  assert.equal(countShown(tree, second.excluded)[0].documents, 42948 - 29317)
})

test('all documents, all that is left, and an excluded box cannot be excluded', () => {
  assert.ok(!canExclude(viewOf(tree, opening), 0))
  const cited = boxNamed(tree, '/cited_in_budget_documents')
  const left = viewOf(tree, exclude(viewOf(tree, opening), cited))
  assert.ok(!canExclude(left, uncited))
  assert.ok(!canExclude(left, cited))
})

test('opening to a box opens the boxes around it', () => {
  const closed = { ...opening, open: new Set([0]) }
  assert.deepEqual(openTo(viewOf(tree, closed), recent).open, opening.open)
})
