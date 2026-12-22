import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assertSame, readFigures } from '#lib/citation-review/figures'

const cell = (row_key: string, column_key: string, value: string) => ({
  analytic_name: 'example',
  row_key,
  column_key,
  value,
})
const LABELS = { second: 'Second', first: 'First' }

test('a column is read as numbers, labelled, in the order asked for', () => {
  const figures = readFigures([
    cell('first', 'n', '10'),
    cell('second', 'n', '9'),
  ])
  const column = figures.column('example', 'n', LABELS)
  assert.deepEqual(Object.values(column), [
    { label: 'Second', value: 9 },
    { label: 'First', value: 10 },
  ])
})

test('a table is read by row and column', () => {
  const figures = readFigures([
    cell('first', 'a', '1'),
    cell('first', 'b', '0'),
  ])
  assert.deepEqual(figures.table('example', ['a', 'b'], { first: 'First' }), {
    first: { label: 'First', values: { a: 1, b: 0 } },
  })
})

test('a missing cell is an error, not a zero', () => {
  const figures = readFigures([cell('first', 'n', '10')])
  assert.throws(
    () => figures.column('example', 'n', LABELS),
    /missing cells \[example \/ second \/ n\]/
  )
})

test('a row or column with no label is an error', () => {
  const cells = [cell('first', 'n', '10'), cell('second', 'n', '9')]
  assert.throws(
    () =>
      readFigures([...cells, cell('third', 'n', '1')]).column(
        'example',
        'n',
        LABELS
      ),
    /unexpected cells \[example \/ third \/ n\]/
  )
  assert.throws(
    () =>
      readFigures([...cells, cell('first', 'm', '1')]).column(
        'example',
        'n',
        LABELS
      ),
    /unexpected cells \[example \/ first \/ m\]/
  )
})

test('a value that is not a number, or a repeated cell, is an error', () => {
  for (const value of ['', 'NaN', '1e3', '-1'])
    assert.throws(
      () => readFigures([cell('first', 'n', value)]),
      /is not a number/
    )
  assert.throws(
    () => readFigures([cell('first', 'n', '1'), cell('first', 'n', '1')]),
    /duplicate cell/
  )
})

test('two counts of the same thing must agree', () => {
  assert.doesNotThrow(() => assertSame('example', 2, 2))
  assert.throws(() => assertSame('example', 2, 3), /example: 2 and 3 differ/)
})
