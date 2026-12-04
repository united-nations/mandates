import assert from 'node:assert/strict'
import { test } from 'node:test'
import { documentKind, readableTitle } from '#lib/readable-title'

test('keeps source casing and fixes catalogue colons', () => {
  assert.equal(
    readableTitle({
      display_title:
        'Transforming our world : the 2030 Agenda for Sustainable Development',
    }),
    'Transforming our world: the 2030 Agenda for Sustainable Development'
  )
  assert.equal(
    readableTitle({ display_title: 'Statistics in Africa :' }),
    'Statistics in Africa'
  )
})

test('sets all-caps titles in sentence case and falls back', () => {
  assert.equal(
    readableTitle({ display_title: 'QUESTION OF CYPRUS' }),
    'Question of cyprus'
  )
  assert.equal(
    readableTitle({ display_title: '', description: 'A text' }),
    'A text'
  )
  assert.equal(readableTitle({}), 'Untitled')
})

test('names the document kind from the type or the symbol', () => {
  assert.equal(
    documentKind({ type: null, full_document_symbol: 'S/RES/2814(2026)' }),
    'Resolution'
  )
  assert.equal(
    documentKind({ type: 'Unknown', full_document_symbol: 'A/DEC/79/550' }),
    'Decision'
  )
  assert.equal(
    documentKind({
      type: 'Presidential Statements',
      full_document_symbol: 'S/PRST/2026/5',
    }),
    'Presidential statement'
  )
  assert.equal(
    documentKind({ type: null, full_document_symbol: 'S/2025/15' }),
    'Document'
  )
})
