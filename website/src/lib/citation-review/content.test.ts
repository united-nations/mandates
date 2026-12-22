import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatShare, type ReviewChart } from '#lib/citation-review/chart'
import * as content from '#lib/citation-review/content'
import { readFigures } from '#lib/citation-review/figures'

/** Sample figures, in the shape of the database view. */
const SAMPLE: Record<string, Record<string, Record<string, number>>> = {
  decisions_on_baseline_citations: {
    decision_kept: { baseline_citations: 1000 },
    decision_removed: { baseline_citations: 600 },
    decision_replaced: { baseline_citations: 300 },
    decision_none_recorded: { baseline_citations: 100 },
  },
  removed_citations_by_reason_family: {
    reason_renewal: { removed_citations: 200 },
    reason_left_to_another_holder: { removed_citations: 150 },
    reason_ending_reported: { removed_citations: 100 },
    reason_moved_within_plan: { removed_citations: 50 },
    reason_duplication: { removed_citations: 40 },
    reason_age_or_relevance: { removed_citations: 1 },
    reason_none_usable: { removed_citations: 59 },
  },
  kept_citations_by_reason: {
    kept_request_still_applies: { kept_citations: 400 },
    kept_influences_programme_of_work: { kept_citations: 300 },
    kept_foundational: { kept_citations: 200 },
    kept_other_reason: { kept_citations: 60 },
    kept_no_reason_recorded: { kept_citations: 40 },
  },
  added_citations_by_year_of_adoption: {
    added_2025_or_later: { added_citations: 10 },
    added_2020_to_2024: { added_citations: 10 },
    added_2010_to_2019: { added_citations: 10 },
    added_2000_to_2009: { added_citations: 10 },
    added_before_2000: { added_citations: 10 },
    added_year_not_held: { added_citations: 0 },
  },
  baseline_documents_by_what_removals_did: {
    documents_no_citation_removed: { documents_cited_2026: 500 },
    documents_some_citers_removed: { documents_cited_2026: 199 },
    documents_every_citer_decided_to_drop: { documents_cited_2026: 300 },
    documents_every_citer_decided_to_drop_re_entered: {
      documents_cited_2026: 1,
    },
  },
  documents_by_number_of_citing_entities: Object.fromEntries(
    ['1', '2', '3_to_5', '6_or_more'].map((n) => [
      `citing_entities_${n}`,
      { documents_cited_2026: 250, documents_dropped_by_every_citer: 75 },
    ])
  ),
  baseline_documents_by_decade_and_outcome: Object.fromEntries(
    ['before_1990', '1990s', '2000s', '2010s', '2020s', 'year_not_held'].map(
      (decade) => [
        `decade_${decade}`,
        {
          cited_by_as_many_or_more: 50,
          cited_by_fewer: 10,
          not_cited_later_same_title_cited: 20,
          not_cited_no_later_same_title_cited: 15,
          not_cited_same_title_cannot_tell: 5,
          not_comparable_held_out: 7,
        },
      ]
    )
  ),
}

const cells = Object.entries(SAMPLE).flatMap(([analytic_name, rows]) =>
  Object.entries(rows).flatMap(([row_key, columns]) =>
    Object.entries(columns).map(([column_key, value]) => ({
      analytic_name,
      row_key,
      column_key,
      value: String(value),
    }))
  )
)
const figures = readFigures(cells)

const values = (chart: ReviewChart) =>
  [
    ...chart.bars.groups.flatMap((group) => group.rows),
    ...(chart.bars.apart ?? []),
  ].map((row) => [row.label, ...row.bars.map((bar) => bar.value)])

test('removals are split into renewals and the rest', () => {
  const chart = content.decisions(figures)
  assert.match(chart.title, /the 2,000 citations/)
  assert.deepEqual(values(chart), [
    ['Kept', '1,000'],
    ['Updated to another symbol', '300'],
    ['Removed as renewed by a later resolution', '200'],
    ['Removed for another reason, or with none given', '400'],
    ['No decision recorded', '100'],
  ])
  assert.deepEqual(chart.table.total, [
    'Citations in the 2026 budgets',
    2000,
    '100%',
  ])
})

test('bars share one scale, and a small share is not shown as none', () => {
  const { groups, apart } = content.reasonsForRemoval(figures).bars
  const bars = [...groups.flatMap((group) => group.rows), ...(apart ?? [])].map(
    (row) => row.bars[0]
  )
  assert.deepEqual(new Set(bars.map((bar) => bar.fullLength)), new Set([200]))
  assert.equal(groups[3].rows[0].bars[0].share, '<1%')
  assert.equal(apart?.[0].bars[0].parts[0].mark, 'unknown')
})

test('each column of citing entities is a share of its own total', () => {
  const chart = content.citingEntities(figures)
  assert.deepEqual(values(chart)[0], ['One', '25%', '25%'])
  assert.deepEqual(chart.table.total, ['All', 1000, 300])
})

test('outcomes add up over the decades', () => {
  const chart = content.budget(figures)
  assert.match(chart.info ?? '', /the 642 documents/)
  assert.deepEqual(chart.table.rows[0], [
    'Absent, later one of the same title cited',
    120,
    '19%',
  ])
})

test('a decade’s bar covers the documents compared, in three parts', () => {
  const chart = content.budgetByDecade(figures)
  const [bar] = chart.bars.groups[0].rows[0].bars
  assert.equal(bar.fullLength, 100)
  assert.equal(bar.value, '40%')
  assert.deepEqual(
    bar.parts.map((part) => part.value),
    [15, 20, 5]
  )
  assert.equal(chart.bars.apart?.[0].label, 'Year not known')
})

test('the totals in the notes are sums of cells', () => {
  const { paragraphs } = content.about(figures, '2026-01-02')
  assert.match(paragraphs[0], /on 2 January 2026,/)
  assert.match(
    paragraphs[1],
    /1,950 decisions adds the 50 additions to the 1,900/
  )
})

test('every chart stops where a cell it reads is missing', () => {
  const charts = {
    decisions: 'decision_kept',
    reasonsForKeeping: 'kept_foundational',
    reasonsForRemoval: 'reason_duplication',
    documents: 'documents_some_citers_removed',
    citingEntities: 'citing_entities_2',
    budget: 'decade_1990s',
    budgetByDecade: 'decade_1990s',
  } as const
  for (const [name, row] of Object.entries(charts)) {
    const without = readFigures(cells.filter((cell) => cell.row_key !== row))
    assert.throws(
      () => content[name as keyof typeof charts](without),
      /missing cells/,
      name
    )
  }
})

test('totals that disagree are an error', () => {
  const changed = cells.map((cell) =>
    cell.row_key === 'reason_renewal' ? { ...cell, value: '201' } : cell
  )
  assert.throws(
    () => content.decisions(readFigures(changed)),
    /removed citations: 600 and 601 differ/
  )
})

test('two counts of the same documents must agree', () => {
  const changed = cells.map((cell) =>
    cell.row_key === 'documents_some_citers_removed'
      ? { ...cell, value: '198' }
      : cell
  )
  assert.throws(
    () => content.citingEntities(readFigures(changed)),
    /documents cited: 1000 and 999 differ/
  )
})

test('a share of nothing is an error', () => {
  assert.equal(formatShare(0, 10), '0%')
  assert.throws(() => formatShare(0, 0), /no share of 0/)
})
