import {
  countChart,
  formatCount,
  shareBar,
  type ReviewChart,
} from '#lib/citation-review/chart'
import {
  assertSame,
  sum,
  type Count,
  type Figures,
} from '#lib/citation-review/figures'

/**
 * The text of /secretariat/citation-review, and the figures behind each chart.
 * Each chart is one function, placed on the page in page.tsx.
 */

/** The snapshot shown. The text describes its results, so the two change together. */
export const REVIEW_SNAPSHOT_ID = 'review-2027-v1'

/**
 * Whether the page has the sections that compare the 2026 budget with the
 * proposed budget for 2027: the chart, the document table and their text.
 */
export const SHOW_BUDGET_COMPARISON: boolean = true

export const opening = {
  status: 'Draft for discussion',
  title: 'Mandate citations in the 2027 programme plans',
  lead: 'While preparing their programme plans for 2027, Secretariat entities were asked to review the mandates their plans cite, with the aim of a more current list. On a review platform they could keep, remove or update each citation in the 2026 budget, add new ones, and give a reason if they wished. The platform was piloted with some entities and open to the others on a voluntary basis.',
  note: 'The decisions recorded in the review concern how programme plans cite mandates; the standing of each mandate is a matter for the body that adopted it.',
}

/** The names of the sections in the contents bar. */
export const nav = {
  decisions: 'Decisions',
  reasons: 'Reasons',
  documents: 'Documents',
  budget: 'Proposed budget for 2027',
  findADocument: 'Find a document',
  about: 'About the data',
}

export const labels = {
  contents: 'On this page',
  info: 'About this section',
  figures: 'Figures',
}

export const reading = {
  title: 'Reading these results',
  paragraphs: [
    'The review asked entities which documents their plans should cite, so the figures bear only indirectly on which mandates remain active.',
    'Where a citation was removed as delivered, the entity was describing its own part of the work; other entities may still be carrying out the rest.',
    'A small share of removals pointed to another resolution covering the same request.',
  ],
}

export function about(figures: Figures, asAt: string) {
  const decision = decisionCounts(figures)
  const decided =
    sum(Object.values(decision)) - decision.decision_none_recorded.value
  const added = addedCitations(figures)
  const date = new Date(`${asAt}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  const comparison = SHOW_BUDGET_COMPARISON
    ? ', and the comparison uses the proposed programme budget for 2027 as extracted from its fascicles'
    : ''
  return {
    title: nav.about,
    paragraphs: [
      `The decisions are those recorded on the review platform on ${date}, after the review closed. The baseline is the programme budget for 2026 (A/80/6) with the peacekeeping budgets${comparison}.`,
      `Percentages are rounded. The platform’s own total of ${formatCount(decided + added)} decisions adds the ${formatCount(added)} additions to the ${formatCount(decided)} citations with a decision.`,
    ],
  }
}

export const documentList = {
  title: nav.findADocument,
  line: 'Documents cited in the 2026 regular budget that fewer entities, or none, cite in the proposed budget for 2027.',
  info: 'Some resolutions of the Human Rights Council and of commissions appear under General Assembly symbols in the 2027 data and are being corrected. A hand check of a sample of documents on each list found them correctly listed.',
  listLabel: 'List',
  lists: {
    absent: 'Absent from the proposed budget for 2027',
    fewer: 'Cited by fewer entities',
  },
  search: 'Find a symbol',
  noResults: 'No documents found.',
  results: (count: number, page: number, pages: number) =>
    `${formatCount(count)} ${count === 1 ? 'document' : 'documents'}` +
    (pages > 1 ? `, page ${page} of ${pages}` : ''),
  columns: {
    symbol: 'Symbol',
    title: 'Title',
    body: 'Body',
    year: 'Year',
    citing2026: 'Entities citing, 2026',
    citing2027: 'Entities citing, 2027',
    laterCited: 'Later one cited',
  },
  /** The same columns where each value carries its own label. */
  labels: {
    citing2026: 'Entities citing it in 2026',
    citing2027: 'Entities citing it in 2027',
    laterCited: 'Later one of the same title cited',
  },
  laterCited: {
    same_title_later_cited: 'Yes',
    same_title_later_not_cited: 'No',
    same_title_cannot_tell: 'Could not be checked',
  },
}

export function decisions(figures: Figures): ReviewChart {
  const decision = decisionCounts(figures)
  const removed = decision.decision_removed.value
  const reasons = removalReasonCounts(figures)
  assertSame('removed citations', removed, sum(Object.values(reasons)))
  const renewed = reasons.reason_renewal.value
  const added = addedCitations(figures)
  const total = sum(Object.values(decision))
  const rows = [
    decision.decision_kept,
    decision.decision_replaced,
    { label: 'Removed as renewed by a later resolution', value: renewed },
    {
      label: 'Removed for another reason, or with none given',
      value: removed - renewed,
    },
  ]
  return {
    title: `What entities recorded for the ${formatCount(total)} citations in the 2026 regular and peacekeeping budgets`,
    info: `A citation is an entity’s reference to a document at a given place in its plan. The kept figure includes some additions of documents already cited; the other ${formatCount(added)} additions are counted separately.`,
    ...countChart({
      total: { label: 'Citations in the 2026 budgets', value: total },
      groups: [{ rows }],
      unknown: [decision.decision_none_recorded],
      columns: ['Decision', 'Citations', 'Share'],
    }),
  }
}

export function reasonsForKeeping(figures: Figures): ReviewChart {
  const { kept_no_reason_recorded, ...reasons } = figures.column(
    'kept_citations_by_reason',
    'kept_citations',
    {
      kept_influences_programme_of_work: 'Shapes the programme of work',
      kept_request_still_applies: 'A request to the entity still applies',
      kept_foundational: 'Foundational to the entity’s work',
      kept_other_reason: 'Another reason',
      kept_no_reason_recorded: 'No reason given',
    }
  )
  return {
    title: 'Reasons recorded for keeping a citation',
    line: 'Keeping a citation suggests the entity still relies on the document, whatever the state of the work.',
    ...countChart({
      total: {
        label: 'Kept citations',
        value: decisionCounts(figures).decision_kept.value,
      },
      groups: [{ rows: Object.values(reasons) }],
      unknown: [kept_no_reason_recorded],
      columns: ['Reason recorded for keeping', 'Citations', 'Share'],
    }),
  }
}

export function reasonsForRemoval(figures: Figures): ReviewChart {
  const reason = removalReasonCounts(figures)
  const groups = [
    {
      heading: 'Reported as finished, or covered elsewhere',
      rows: [reason.reason_ending_reported, reason.reason_duplication],
    },
    {
      heading: 'Renewed or moved',
      rows: [reason.reason_renewal, reason.reason_moved_within_plan],
    },
    { heading: 'Another entity', rows: [reason.reason_left_to_another_holder] },
    { heading: 'Other reasons', rows: [reason.reason_age_or_relevance] },
  ]
  const total = sum(Object.values(reason))
  return {
    title: `Reasons recorded for the ${formatCount(total)} removed citations`,
    info: 'Two readers sorted the reasons entities wrote into these groups; the texts are kept private.',
    ...countChart({
      total: { label: 'Removed citations', value: total },
      groups,
      unknown: [reason.reason_none_usable],
      columns: ['Reason recorded', 'Removed citations', 'Share'],
    }),
  }
}

export function documents(figures: Figures): ReviewChart {
  const rows = Object.values(documentCounts(figures))
  const total = sum(rows)
  return {
    title: `How the decisions fall across the ${formatCount(total)} documents cited in the 2026 regular and peacekeeping budgets`,
    line: 'Where several entities cite a document, a removal by one may leave it cited by the others.',
    ...countChart({
      total: { label: 'Documents cited in 2026', value: total },
      groups: [{ rows }],
      columns: ['Document', 'Documents', 'Share'],
    }),
  }
}

export function citingEntities(figures: Figures): ReviewChart {
  const rows = Object.values(
    figures.table(
      'documents_by_number_of_citing_entities',
      ['documents_cited_2026', 'documents_dropped_by_every_citer'],
      {
        citing_entities_1: 'One',
        citing_entities_2: 'Two',
        citing_entities_3_to_5: 'Three to five',
        citing_entities_6_or_more: 'Six or more',
      }
    )
  ).map(({ label, values }) => ({
    label,
    all: values.documents_cited_2026,
    removedByAll: values.documents_dropped_by_every_citer,
  }))
  const all = sum(rows.map((row) => row.all))
  const removedByAll = sum(rows.map((row) => row.removedByAll))
  const documents = documentCounts(figures)
  assertSame('documents cited', all, sum(Object.values(documents)))
  assertSame(
    'documents removed by every entity',
    removedByAll,
    documents.documents_every_citer_decided_to_drop.value
  )
  const columns = [
    'All documents',
    'Removed or updated by every entity citing them',
  ]
  return {
    title: 'How many entities cite each document',
    line: 'Most documents in the budget are cited by a single entity, including most of those removed or updated by every entity citing them.',
    bars: {
      framed: true,
      columns,
      groups: [
        {
          rows: rows.map((row) => ({
            label: row.label,
            bars: [
              shareBar([{ value: row.all, mark: 'counted' }], all),
              shareBar(
                [{ value: row.removedByAll, mark: 'counted' }],
                removedByAll
              ),
            ],
          })),
        },
      ],
    },
    table: {
      columns: ['Entities citing the document in 2026', ...columns],
      rows: rows.map((row) => [row.label, row.all, row.removedByAll]),
      total: ['All', all, removedByAll],
    },
  }
}

export function budget(figures: Figures): ReviewChart {
  const decades = Object.values(outcomesByDecade(figures))
  const outcome = (key: Outcome, label: string): Count => ({
    label,
    value: sum(decades.map((decade) => decade.values[key])),
  })
  const total = sum(decades.flatMap((decade) => Object.values(decade.values)))
  return {
    title:
      'Documents cited in the 2026 regular budget, and how the proposed budget for 2027 cites them',
    line: 'A document that drops out of the budget may still guide the work of another body or set a lasting standard.',
    info: `Symbols are matched across the two years, and some 2027 records are still being corrected. Shares are of the ${formatCount(total)} documents in the 2026 regular budget; documents first cited in 2027 are left out.`,
    ...countChart({
      total: {
        label: 'Documents cited in the regular budget for 2026',
        value: total,
      },
      groups: [
        {
          heading: 'Absent from the proposed budget for 2027',
          rows: [
            outcome(
              'not_cited_later_same_title_cited',
              'Later one of the same title cited'
            ),
            outcome(
              'not_cited_no_later_same_title_cited',
              'No later one of the same title cited'
            ),
          ],
        },
        {
          heading: 'Still cited',
          rows: [
            outcome('cited_by_fewer', 'By fewer entities than in 2026'),
            outcome(
              'cited_by_as_many_or_more',
              'By as many entities as in 2026, or more'
            ),
          ],
        },
      ],
      unknown: [
        outcome(
          'not_cited_same_title_cannot_tell',
          'Absent, and could not be checked for a later one'
        ),
        outcome(
          'not_comparable_held_out',
          'Symbols unmatched across the two years'
        ),
      ],
      columns: ['In the proposed budget for 2027', 'Documents', 'Share'],
      tableRows: [
        outcome(
          'not_cited_later_same_title_cited',
          'Absent, later one of the same title cited'
        ),
        outcome(
          'not_cited_no_later_same_title_cited',
          'Absent, no later one of the same title cited'
        ),
        outcome(
          'not_cited_same_title_cannot_tell',
          'Absent, could not be checked'
        ),
        outcome('cited_by_fewer', 'Cited by fewer entities'),
        outcome(
          'cited_by_as_many_or_more',
          'Cited by as many entities, or more'
        ),
        outcome(
          'not_comparable_held_out',
          'Symbols unmatched across the two years'
        ),
      ],
    }),
  }
}

export function budgetByDecade(figures: Figures): ReviewChart {
  const { decade_year_not_held, ...decades } = outcomesByDecade(figures)
  const compared = (values: Record<Outcome, number>) =>
    sum(Object.values(values)) - values.not_comparable_held_out
  const toBar = ({ label, values }: typeof decade_year_not_held) => ({
    label,
    bars: [
      shareBar(
        [
          {
            value: values.not_cited_no_later_same_title_cited,
            mark: 'counted',
          },
          { value: values.not_cited_later_same_title_cited, mark: 'related' },
          { value: values.not_cited_same_title_cannot_tell, mark: 'unknown' },
        ],
        compared(values)
      ),
    ],
  })
  return {
    title:
      'Documents no longer cited, by decade, and whether a later one of the same title is cited',
    bars: {
      framed: true,
      legend: [
        { mark: 'counted', label: 'No later one of the same title cited' },
        { mark: 'related', label: 'Later one of the same title cited' },
        { mark: 'unknown', label: 'Could not be checked' },
      ],
      groups: [{ rows: Object.values(decades).map(toBar) }],
      apart: [toBar(decade_year_not_held)],
    },
    table: {
      columns: [
        'Adopted',
        'Documents compared',
        'Absent, no later one of the same title cited',
        'Absent, later one of the same title cited',
        'Absent, could not be checked',
      ],
      rows: [...Object.values(decades), decade_year_not_held].map(
        ({ label, values }) => [
          label,
          compared(values),
          values.not_cited_no_later_same_title_cited,
          values.not_cited_later_same_title_cited,
          values.not_cited_same_title_cannot_tell,
        ]
      ),
    },
  }
}

const decisionCounts = (figures: Figures) =>
  figures.column('decisions_on_baseline_citations', 'baseline_citations', {
    decision_kept: 'Kept',
    decision_replaced: 'Updated to another symbol',
    decision_removed: 'Removed',
    decision_none_recorded: 'No decision recorded',
  })

const removalReasonCounts = (figures: Figures) =>
  figures.column('removed_citations_by_reason_family', 'removed_citations', {
    reason_ending_reported: 'Entity’s own part delivered or expired',
    reason_duplication: 'Covered by another resolution',
    reason_renewal: 'Renewed by a later resolution',
    reason_moved_within_plan: 'Moved within the plan',
    reason_left_to_another_holder:
      'Another entity better placed, or no request to this entity',
    reason_age_or_relevance: 'Age or relevance',
    reason_none_usable: 'No reason given, or only a note on the data',
  })

const documentCounts = (figures: Figures) =>
  figures.column(
    'baseline_documents_by_what_removals_did',
    'documents_cited_2026',
    {
      documents_every_citer_decided_to_drop:
        'Removed or updated by every entity citing it',
      documents_every_citer_decided_to_drop_re_entered:
        'Removed or updated by all, then added again',
      documents_some_citers_removed: 'Removed by some, kept by others',
      documents_no_citation_removed:
        'Removed by none of the entities citing it',
    }
  )

const addedCitations = (figures: Figures) =>
  sum(
    Object.values(
      figures.column('added_citations_by_year_of_adoption', 'added_citations', {
        added_before_2000: 'Before 2000',
        added_2000_to_2009: '2000s',
        added_2010_to_2019: '2010s',
        added_2020_to_2024: '2020 to 2024',
        added_2025_or_later: '2025 or later',
        added_year_not_held: 'Year not known',
      })
    )
  )

const OUTCOMES = [
  'cited_by_as_many_or_more',
  'cited_by_fewer',
  'not_cited_later_same_title_cited',
  'not_cited_no_later_same_title_cited',
  'not_cited_same_title_cannot_tell',
  'not_comparable_held_out',
] as const
type Outcome = (typeof OUTCOMES)[number]

const outcomesByDecade = (figures: Figures) =>
  figures.table('baseline_documents_by_decade_and_outcome', OUTCOMES, {
    decade_before_1990: 'Before 1990',
    decade_1990s: '1990s',
    decade_2000s: '2000s',
    decade_2010s: '2010s',
    decade_2020s: '2020s',
    decade_year_not_held: 'Year not known',
  })
