import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readableTitle } from '#lib/readable-title'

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
