import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  readAddress,
  writeAddress,
  type PageState,
} from '#lib/document-breakdown/address'
import { boxNamed, testTrees } from '#lib/document-breakdown/test-snapshot'
import { openingState } from '#lib/document-breakdown/view-state'

const read = (query: string) =>
  readAddress(new URLSearchParams(query), testTrees)
const tree = testTrees.by_type
const decisions = boxNamed(tree, '/decisions')

test('the opening view has no parameters', () => {
  assert.equal(writeAddress(read(''), testTrees), '')
})

test('an address reopens the same picture', () => {
  const page: PageState = {
    breakdown: 'by_type',
    form: 'treeMap',
    limit: 25,
    views: {
      ...read('').views,
      by_type: {
        ...openingState(tree),
        selected: decisions,
        open: new Set([0, decisions]),
        excluded: [boxNamed(tree, '/presidential_statements')],
        mapRoot: decisions,
        search: '"human rights" -2019',
        page: 3,
      },
    },
  }
  const address = writeAddress(page, testTrees)
  assert.match(address, /box=all_documents\/decisions/)
  assert.deepEqual(read(address), page)
})

test('closing every box is kept', () => {
  const page = read('')
  const state = { ...openingState(testTrees.step_by_step), open: new Set([0]) }
  const address = writeAddress(
    { ...page, views: { ...page.views, step_by_step: state } },
    testTrees
  )
  assert.equal(address, '?open=')
  assert.deepEqual(read(address).views.step_by_step.open, new Set([0]))
})

test('unknown values give the opening view', () => {
  assert.deepEqual(
    read('view=x&form=y&box=z&open=nowhere&exclude=z&limit=-1&page=x'),
    {
      ...read(''),
      views: {
        ...read('').views,
        step_by_step: {
          ...openingState(testTrees.step_by_step),
          open: new Set([0]),
        },
      },
    }
  )
})

test('exclusions that repeat, nest or leave nothing are dropped', () => {
  const nested = read(
    'view=by_type&exclude=all_documents/decisions&exclude=all_documents/decisions&exclude=all_documents&box=all_documents/decisions'
  ).views.by_type
  assert.deepEqual(nested.excluded, [decisions])
  assert.equal(nested.selected, null)
})

test('the other views keep what they showed', () => {
  const { views } = read('view=by_type&box=all_documents/decisions')
  const back = readAddress(new URLSearchParams(), testTrees, views)
  assert.equal(back.breakdown, 'step_by_step')
  assert.equal(back.views.by_type.selected, decisions)
})
