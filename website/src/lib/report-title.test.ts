import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reportTitle, resolutionsInTitle, symbolKey } from '#lib/report-title'

test('one key for both spellings of a symbol', () => {
  assert.equal(symbolKey('S/RES/2366 (2017)'), symbolKey('S/RES/2366(2017)'))
})

test('resolution numbers in report titles', () => {
  assert.deepEqual(
    resolutionsInTitle('S/2026/706', 'Assessment of progress achieved on the key benchmarks pursuant to paragraph 17 of Security Council resolution 2794 (2025) report of the Secretary-General'),
    ['S/RES/2794(2025)']
  )
  assert.deepEqual(resolutionsInTitle('A/80/300', 'Implementation of General Assembly resolution 79/205'), ['A/RES/79/205'])
  assert.deepEqual(resolutionsInTitle('A/HRC/61/30', 'Report on Human Rights Council resolution 52/10'), ['A/HRC/RES/52/10'])
  assert.deepEqual(resolutionsInTitle('A/80/94', 'Pattern of conferences report of the Secretary-General'), [])
})

test('subject first, kind apart', () => {
  assert.deepEqual(reportTitle('Pattern of conferences report of the Secretary-General'), { title: 'Pattern of conferences', kind: 'Report' })
  assert.deepEqual(reportTitle('Human rights of migrants : note by the Secretary-General'), { title: 'Human rights of migrants', kind: 'Note' })
  assert.deepEqual(reportTitle('Report of the Secretary-General concerning the credentials'), { title: 'Report of the Secretary-General concerning the credentials', kind: null })
})
