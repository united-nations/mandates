import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reportBody, reportSeriesKey } from '#lib/report-series'

test('reads the body from the report symbol', () => {
  assert.equal(reportBody('A/HRC/58/37'), 'HRC')
  assert.equal(reportBody('A/80/94'), 'GA')
  assert.equal(reportBody('S/2025/6'), 'SC')
  assert.equal(reportBody('E/CN.5/2025/3'), 'ECOSOC')
  assert.equal(reportBody('ST/SGB/2024/1'), 'Other')
})

test('puts issues of one report into one series', () => {
  const a = reportSeriesKey(
    'S/2007/671',
    'Twenty-fourth report of the Secretary-General on the United Nations Organization Mission in the Democratic Republic of the Congo'
  )
  const b = reportSeriesKey(
    'S/2008/43',
    'Twenty-fifth report of the Secretary-General on the United Nations Organization Mission in the Democratic Republic of the Congo'
  )
  assert.equal(a, b)
  assert.equal(
    reportSeriesKey('A/80/94', 'Pattern of conferences report of the Secretary-General'),
    reportSeriesKey('A/79/116', 'Pattern of conferences report of the Secretary-General')
  )
})

test('keeps resolution numbers, drops years, separates symbol families', () => {
  assert.notEqual(
    reportSeriesKey('S/2016/1', 'Implementation of Security Council resolutions 2139 (2014) and 2165 (2014)'),
    reportSeriesKey('S/2016/2', 'Implementation of Security Council resolution 2231 (2015)')
  )
  assert.notEqual(
    reportSeriesKey('A/1', 'Oceans and the law of the sea'),
    reportSeriesKey('S/1', 'Oceans and the law of the sea')
  )
  assert.equal(
    reportSeriesKey('A/79/1', 'Report of the Secretary-General.'),
    'GA|#A/79/1'
  )
})
