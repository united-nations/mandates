import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  besideCount,
  boxName,
  cardWords,
  countText,
  describe,
  excludedName,
  formatShare,
  openingSentence,
  preliminaryNote,
  readingLine,
} from '#lib/document-breakdown/sentences'
import { boxNamed, testTrees } from '#lib/document-breakdown/test-snapshot'
import {
  exclude,
  openingState,
  viewOf,
} from '#lib/document-breakdown/view-state'

const tree = testTrees.step_by_step
const view = viewOf(tree, openingState(tree))
const box = (ending: string) => boxNamed(tree, ending)
const procedural = box(
  '/not_cited_in_budget_documents/budget_and_procedural_texts'
)
const without = viewOf(tree, exclude(view, procedural))

test('a selected box is counted from the group it is part of', () => {
  const { main, more } = describe(view, box('/adopted_2016_to_2025'))
  assert.equal(
    main,
    'Of the 11,798 uncited policy texts with no later text of the same title, 909 are from 2016 to 2025'
  )
  assert.match(
    more,
    /^That is 8% of the 11,798, and 2% of all 42,948 documents\. /
  )
})

test('later texts that are not cited either are counted', () => {
  const later = describe(
    view,
    box('/policy_texts/with_later_text_of_same_title')
  )
  assert.match(
    later.more,
    /10,299 of the 17,519 have no later text that is cited\./
  )
})

test('a box straight under all documents has one share', () => {
  assert.match(
    describe(view, box('/not_cited_in_budget_documents')).more,
    /^That is 94% of all 42,948 documents\./
  )
})

test('every description is different within a view', () => {
  for (const each of Object.values(testTrees)) {
    const all = viewOf(each, openingState(each))
    const said = each.boxes.map((_, n) => describe(all, n).main)
    assert.equal(new Set(said).size, said.length)
  }
})

test('one document takes a verb in the singular', () => {
  const singles = Object.values(testTrees).flatMap((each) =>
    each.boxes.flatMap(({ counts }, n) =>
      counts.documents === 1
        ? [describe(viewOf(each, openingState(each)), n).main]
        : []
    )
  )
  for (const main of singles) assert.match(main, /, 1 (is|has|was) |^All 1 /)
})

test('what is left out is said wherever it changes a count', () => {
  assert.equal(boxName(without, 0), 'Documents shown')
  assert.equal(countText(without, 0), '32,039 of 42,948')
  const uncited = box('/not_cited_in_budget_documents')
  assert.equal(countText(without, uncited), '29,317 shown')
  assert.match(describe(without, uncited).more, /10,909 more are excluded\./)
  assert.match(
    describe(without, box('/policy_texts')).main,
    /^All 29,317 uncited documents shown are policy texts$/
  )
  assert.equal(
    excludedName(tree, procedural),
    'Budget and procedural texts, 10,909, from “Not cited in 2027 budget documents”'
  )
})

test('a view shows shares or cited counts beside a count', () => {
  assert.equal(besideCount(view, procedural), '27%')
  const types = testTrees.by_type
  const byType = viewOf(types, openingState(types))
  assert.match(besideCount(byType, 0), /^2,722 cited$/)
})

test('shares are rounded and never shown as none', () => {
  assert.equal(formatShare(1, 1000), 'under 1%')
  assert.equal(formatShare(0, 1000), '0%')
  assert.equal(formatShare(275, 1000), '28%')
})

test('a card names the box, its group, its share and examples', () => {
  assert.deepEqual(cardWords(view, procedural), {
    name: 'Budget and procedural texts',
    group: 'Part of: Not cited in 2027 budget documents, 40,226',
    figures: '10,909 documents, 27% of the 40,226',
    examples: 'Financing, elections, credentials, agendas',
  })
  const outer = cardWords(without, box('/not_cited_in_budget_documents'))
  assert.equal(outer.examples, undefined)
})

test('the line on how to read the chart follows what is shown', () => {
  assert.match(readingLine(view, 'flow'), /first is all 42,948\. Percentages/)
  assert.match(readingLine(without, 'flow'), /^The first bar is the 32,039/)
  const inside = { ...view, state: { ...view.state, mapRoot: procedural } }
  assert.match(readingLine(inside, 'treeMap'), /the 10,909 named above\./)
  const types = testTrees.by_type
  assert.doesNotMatch(
    readingLine(viewOf(types, openingState(types)), 'flow'),
    /Percentages/
  )
})

test('the opening sentence rounds the total to thousands', () => {
  assert.match(
    openingSentence(tree.boxes[0].counts.documents),
    /^The Registry holds about 43,000 documents\. /
  )
  assert.match(openingSentence(43500), / about 44,000 documents\. /)
})

test('the note gives the date of the figures', () => {
  assert.equal(
    preliminaryNote('2026-12-28'),
    'Preliminary figures from the Mandate Registry, as at 28 December 2026.'
  )
})
