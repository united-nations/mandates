import assert from 'node:assert/strict'
import { test } from 'node:test'
import data from './data/programme-results-2027.json' with { type: 'json' }
import {
  resultsDigest,
  slimProgrammeLinks,
} from '../../scripts/programme-links.mjs'
import { programmeResults } from '#lib/programme-results'

const desa = JSON.stringify([
  'stream',
  'ppb',
  'part',
  'IV',
  'section',
  '9',
  'entity',
  'DESA',
  'subprogramme',
  JSON.stringify([
    1,
    'Subprogramme 1. Intergovernmental support and coordination for sustainable development',
  ]),
])

test('slim programme results match their recorded hashes', () => {
  assert.match(data.source.sha256, /^[0-9a-f]{64}$/)
  assert.equal(
    data.source.url,
    'https://results.un.org/data/programme-links-2027.json'
  )
  assert.equal(resultsDigest(data.results), data.resultsSha256)
})

test('looks up results by row id for PPB 2027 only', () => {
  const section = programmeResults(
    '["stream","ppb","part","I","section","1"]',
    'ppb2027'
  )
  assert.ok(section && section.count > 0)
  assert.match(
    section.href,
    /^https:\/\/results\.un\.org\/secretariat\/results\/\?section=1$/
  )
  assert.equal(
    programmeResults(desa, 'ppb2027')?.href,
    'https://results.un.org/secretariat/results/?programme=desa%3A9-sp-1'
  )
  assert.ok(
    programmeResults(
      '["stream","ppb","part","IV","section","9","entity","DESA"]',
      'ppb2027'
    )
  )
  assert.equal(programmeResults(desa, 'ppb2026'), undefined)
  assert.equal(programmeResults('["stream","pko"]', 'ppb2027'), undefined)
})

const source = (byMandatesRow: Record<string, string[]>) =>
  Buffer.from(
    JSON.stringify({
      edition: 2027,
      rows: {
        'section:9': {
          level: 'section',
          results: { count: 3, href: 'https://results.un.org/a' },
        },
        'office:desa': {
          level: 'office',
          results: { count: 2, href: 'https://results.un.org/b' },
        },
      },
      byMandatesRow,
    })
  )
const entity = '["stream","ppb","part","IV","section","9","entity","DESA"]'

test('prefers the row whose level matches the row kind', () => {
  const slim = slimProgrammeLinks(
    source({ [entity]: ['section:9', 'office:desa'] })
  )
  assert.deepEqual((slim.results as Record<string, unknown>)[entity], {
    count: 2,
    href: 'https://results.un.org/b',
  })
})

test('fails loudly on ambiguous or foreign rows', () => {
  assert.throws(
    () =>
      slimProgrammeLinks(
        source({ [entity]: ['section:9'].concat('section:9') })
      ),
    /Ambiguous/
  )
  assert.throws(
    () => slimProgrammeLinks(source({ '["stream","pko"]': ['section:9'] })),
    /Not a PPB row/
  )
})
