import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  canonicalSymbol,
  compactSymbol,
  looksLikeSymbol,
  queryWords,
} from '#lib/suggest/normalize'
import { buildSuggestIndex, suggest } from '#lib/suggest/search-index'

test('normalises the spellings of one symbol to one form', () => {
  for (const spelling of ['a/res/79 1', 'A RES 79/1', 'A/RES/79/1', ' a / res / 79 / 1 '])
    assert.equal(canonicalSymbol(spelling), 'A/RES/79/1')
  assert.equal(canonicalSymbol('S/RES/2719 (2023)'), 'S/RES/2719/2023')
  assert.equal(canonicalSymbol('S/RES/2719(2023)'), 'S/RES/2719/2023')
  assert.equal(compactSymbol('A/RES/48/216 B'), 'ARES48216B')
})

test('tells symbols from words', () => {
  assert.equal(looksLikeSymbol('A/RES'), true)
  assert.equal(looksLikeSymbol('res 2719'), true)
  assert.equal(looksLikeSymbol('climate change'), false)
  assert.deepEqual(queryWords('the right to food'), ['right', 'food'])
  assert.deepEqual(queryWords('on'), ['on'])
})

const index = buildSuggestIndex({
  documents: [
    { symbol: 'A/RES/79/1', title: 'The Pact for the Future', body: 'GA', year: 2024, cited: true },
    { symbol: 'A/RES/79/10', title: 'Cooperation between the UN and others', body: 'GA', year: 2024, cited: false },
    { symbol: 'A/RES/79/100', title: 'Oceans and the law of the sea', body: 'GA', year: 2024, cited: true },
    { symbol: 'A/RES/78/123', title: 'International Day of Potato', body: 'GA', year: 2023, cited: false },
    { symbol: 'S/RES/2719 (2023)', title: 'Security Council resolution 2719 (2023) [on financing of AU peace support operations]', body: 'SC', year: 2023, cited: true },
    { symbol: 'S/RES/2719(2023)', title: 'Duplicate spelling', body: 'SC', year: 2023, cited: false },
    { symbol: 'A/RES/79/206', title: 'Protection of global climate for present and future generations of humankind', body: 'GA', year: 2024, cited: true },
  ],
  entries: [
    { kind: 'body', label: 'General Assembly', sub: '26,849 documents', href: '/bodies/GA', codes: ['GA'], weight: 26849 },
    { kind: 'office', label: 'Department of Economic and Social Affairs', sub: 'DESA', href: '/x?entity=DESA', codes: ['DESA'], keys: 'DESA', weight: 900 },
    { kind: 'subject', label: 'Climate change', sub: '400 documents', href: '/x?subject=CLIMATE+CHANGE', weight: 400 },
  ],
  bodyNames: { GA: 'General Assembly', SC: 'Security Council' },
})

const labels = (query: string, group: string) =>
  suggest(index, query).find((entry) => entry.id === group)?.items.map((item) => item.sub.split(' · ')[0]) ?? []

test('finds a document by any spelling of its symbol, exact first', () => {
  for (const query of ['a/res/79 1', 'A RES 79/1', 'A/RES/79/1'])
    assert.equal(labels(query, 'documents')[0], 'A/RES/79/1')
  assert.deepEqual(labels('A/RES/79/1', 'documents').slice(0, 3), ['A/RES/79/1', 'A/RES/79/10', 'A/RES/79/100'])
  assert.equal(labels('78/123', 'documents')[0], 'A/RES/78/123')
  assert.equal(labels('res 2719', 'documents')[0], 'S/RES/2719 (2023)')
})

test('keeps one entry per symbol, the cited spelling', () => {
  assert.equal(index.docs.filter((doc) => doc.symbol.startsWith('S/RES/2719')).length, 1)
})

test('finds documents by title word prefixes', () => {
  assert.equal(labels('clim', 'documents')[0], 'A/RES/79/206')
  assert.equal(labels('global climate', 'documents')[0], 'A/RES/79/206')
  assert.deepEqual(labels('potato pact', 'documents'), [])
})

test('groups bodies, offices and subjects; codes match exactly', () => {
  const groups = suggest(index, 'GA')
  assert.equal(groups[0].id, 'body')
  assert.equal(groups[0].items[0].href, '/bodies/GA')
  assert.equal(suggest(index, 'desa')[0].items[0].label, 'Department of Economic and Social Affairs')
  assert.ok(suggest(index, 'climate').some((group) => group.id === 'subject'))
  assert.deepEqual(suggest(index, 'a'), [])
})

test('sets subject headings in title case', async () => {
  const { subjectLabel } = await import('#lib/suggest/links')
  assert.equal(subjectLabel('COORDINATION WITHIN UN SYSTEM'), 'Coordination Within UN System')
  assert.equal(subjectLabel('DEMOCRATIC REPUBLIC OF THE CONGO'), 'Democratic Republic of the Congo')
})

test('reads words with a number as words', () => {
  assert.equal(looksLikeSymbol('2030 agenda'), false)
  assert.equal(looksLikeSymbol('A RES 79 1'), true)
  assert.equal(looksLikeSymbol('78/123'), true)
})

const ranked = buildSuggestIndex({
  documents: [
    { symbol: 'A/RES/63/32', title: 'Protection of global climate for present and future generations of humankind', body: 'GA', year: 2008, cited: false },
    { symbol: 'A/RES/78/153', title: 'Protection of global climate for present and future generations of humankind', body: 'GA', year: 2023, cited: true },
    { symbol: 'A/RES/79/206', title: 'Protection of global climate for present and future generations of humankind', body: 'GA', year: 2024, cited: true },
    { symbol: 'A/RES/80/1', title: 'Climate and water security', body: 'GA', year: 2025, cited: false },
    { symbol: 'A/RES/50/1', title: 'Water desalination technology', body: 'GA', year: 1995, cited: false },
    { symbol: 'A/RES/79/300', title: 'Report of DESA on statistics', body: 'GA', year: 2024, cited: false },
  ],
  entries: [
    { kind: 'office', label: 'Department of Economic and Social Affairs', sub: 'DESA', href: '/programme?entity=DESA', codes: ['DESA'], keys: 'DESA', weight: 900 },
  ],
  bodyNames: { GA: 'General Assembly' },
})

test('an acronym matches whole words, not the start of a longer word', () => {
  const docs = suggest(ranked, 'DESA').find((g) => g.id === 'documents')?.items.map((i) => i.sub.split(' · ')[0]) ?? []
  assert.deepEqual(docs, ['A/RES/79/300'])
  assert.equal(suggest(ranked, 'DESA')[0].items[0].href, '/programme?entity=DESA')
  // Typed in lower case, a prefix still works (autocomplete while typing).
  assert.ok((suggest(ranked, 'desal').find((g) => g.id === 'documents')?.items ?? []).some((i) => i.sub.startsWith('A/RES/50/1')))
})

test('one row per series with year chips, newest first', () => {
  const docs = suggest(ranked, 'climate').find((g) => g.id === 'documents')!.items
  const series = docs.find((i) => i.sub.startsWith('A/RES/79/206'))!
  assert.deepEqual(series.chips?.map((c) => c.label), ['2023', '2008'])
  assert.equal(docs.filter((i) => i.label.startsWith('Protection of global climate')).length, 1)
})

test('a typo falls back to the nearest spelling', async () => {
  const { suggestFull } = await import('#lib/suggest/search-index')
  const result = suggestFull(ranked, 'clmate')
  assert.equal(result.didYouMean, 'climate')
  assert.ok(result.groups.some((g) => g.id === 'documents'))
  assert.equal(suggestFull(ranked, 'climate').didYouMean, null)
  assert.equal(suggestFull(ranked, 'zzzzzz').groups.length, 0)
})
