import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  readListQuery,
  writeListQuery,
  type ListQuery,
} from '#lib/document-breakdown/list-request'
import {
  boxNamed,
  testRows,
  testTrees,
} from '#lib/document-breakdown/test-snapshot'

const tree = testTrees.step_by_step
const path = (ending: string) => tree.paths[boxNamed(tree, ending)]
const uncited = path('/not_cited_in_budget_documents')
const policy = path('/policy_texts')
const procedural = path(
  '/not_cited_in_budget_documents/budget_and_procedural_texts'
)

const query: ListQuery = {
  breakdown: 'step_by_step',
  box: uncited,
  excluded: [],
  search: '',
  page: 1,
  limit: 15,
}
const read = (change: Partial<ListQuery>) =>
  readListQuery(
    new URLSearchParams(writeListQuery({ ...query, ...change })),
    testRows
  )

test('a box is read as its range of positions', () => {
  const { box, count, leftOut, terms } = read({})
  const row = testRows.find(({ box_path }) => box_path === uncited)!
  assert.deepEqual(box, {
    first: row.box_position,
    last: row.last_position_inside_box,
  })
  assert.deepEqual([count, leftOut, terms], [40226, [], []])
})

test('boxes left out are counted once', () => {
  assert.equal(read({ excluded: [procedural, procedural] }).count, 29317)
  const inner = path('/no_later_text_of_same_title')
  const nested = read({ excluded: [inner, policy] })
  assert.equal(nested.count, 10909)
  assert.equal(nested.leftOut.length, 1)
  assert.equal(read({ box: inner, excluded: [policy] }).count, 0)
})

test('the page size is capped and a search is parsed', () => {
  assert.equal(read({ limit: 100000 }).limit, 100)
  assert.deepEqual(read({ search: '"Human Rights" -2019' }).terms, [
    { term: 'human rights', exclude: false },
    { term: '2019', exclude: true },
  ])
})

test('unknown keys and invalid searches are refused', () => {
  assert.throws(() => read({ box: 'nowhere' }), { status: 404 })
  assert.throws(() => read({ excluded: ["'; --"] }), { status: 404 })
  assert.throws(() => read({ search: 'a'.repeat(201) }), { status: 400 })
  assert.throws(() => read({ search: 'a\0b' }), { status: 400 })
  for (const change of [{ view: 'by_colour' }, { snapshot: 'other' }]) {
    const params = new URLSearchParams(writeListQuery(query))
    for (const [name, value] of Object.entries(change)) params.set(name, value)
    assert.throws(() => readListQuery(params, testRows), { status: 404 })
  }
})
