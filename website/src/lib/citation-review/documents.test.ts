import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  pageOfDocuments,
  parseListQuery,
  sortDocuments,
} from '#lib/citation-review/documents'

const document = (symbol: string, citing2026: number) => ({
  symbol,
  citing2026,
  title: null,
  body: null,
  year: null,
})
const query = { list: 'absent', symbol: '', page: 1, limit: 2 } as const

test('the most cited come first, then symbols in numeric order', () => {
  const sorted = sortDocuments([
    document('X/RES/9/10', 1),
    document('X/RES/9/9', 1),
    document('Y/RES/1', 3),
  ])
  assert.deepEqual(
    sorted.map(({ symbol }) => symbol),
    ['Y/RES/1', 'X/RES/9/9', 'X/RES/9/10']
  )
})

test('a page past the end shows the last page', () => {
  const documents = ['A/1', 'A/2', 'A/3'].map((s) => document(s, 1))
  const page = pageOfDocuments(documents, { ...query, page: 9 })
  assert.equal(page.currentPage, 2)
  assert.equal(page.totalPages, 2)
  assert.deepEqual(page.documents, [documents[2]])
})

test('symbols are searched without regard to case or spaces', () => {
  const documents = [document('Y/RES/12 (2000)', 1), document('A/1', 1)]
  const search = (symbol: string) =>
    pageOfDocuments(documents, { ...query, symbol }).total
  assert.equal(search('y/res/12(2000)'), 1)
  assert.equal(search(' a/1 '), 1)
  assert.equal(search('none'), 0)
  assert.equal(search(''), 2)
})

test('URL parameters fall back to the first page of the first list', () => {
  assert.deepEqual(parseListQuery({}), {
    list: 'absent',
    symbol: '',
    page: 1,
    limit: 15,
  })
  assert.deepEqual(
    parseListQuery({
      list: 'other',
      symbol: ['a', 'b'],
      page: '-1',
      limit: 'x',
    }),
    { list: 'absent', symbol: '', page: 1, limit: 15 }
  )
  assert.deepEqual(
    parseListQuery({ list: 'fewer', symbol: 'A/', page: '3', limit: '50' }),
    { list: 'fewer', symbol: 'A/', page: 3, limit: 50 }
  )
})
