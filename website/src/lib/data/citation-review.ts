import { unstable_cache } from 'next/cache'
import {
  sortDocuments,
  type ReviewDocument,
  type ReviewList,
} from '@/lib/citation-review/documents'
import type { FigureCell } from '@/lib/citation-review/figures'
import { getMandateDisplayTitle } from '@/lib/utils'
import type { Mandate } from '@/types'
import { queryMany } from '../db/query'

interface FigureRow extends FigureCell {
  as_at: string
}

/**
 * The figures of one snapshot and its date. Cached across requests; revalidates
 * every hour.
 */
export const getReviewFigures = unstable_cache(
  async (
    snapshotId: string
  ): Promise<{ asAt: string; cells: FigureCell[] }> => {
    const rows = await queryMany<FigureRow>(
      `/* trace:citation-review.figures */
       SELECT as_at::text AS as_at, analytic_name, row_key, column_key,
              value::text AS value
       FROM citation_review_snapshots.review_figures
       WHERE snapshot_id = $1`,
      [snapshotId]
    )
    if (rows.length === 0)
      throw new Error(`Citation review: no figures for ${snapshotId}`)
    return { asAt: rows[0].as_at, cells: rows }
  },
  ['citation-review-figures'],
  { revalidate: 3600 }
)

interface DocumentRow {
  symbol: string
  display_title: string | null
  ppb_description: string | null
  ppb_body: string | null
  ppb_year: number | null
  entities_citing_2026: number
  entities_citing_2027?: number
  later_same_title_cited?: string
}

const LISTS: Record<ReviewList, { view: string; column: string }> = {
  absent: {
    view: 'citation_review_snapshots.review_documents_no_longer_cited',
    column: 'later_same_title_cited',
  },
  fewer: {
    view: 'citation_review_snapshots.review_documents_cited_by_fewer',
    column: 'entities_citing_2027',
  },
}

/**
 * A list of documents in one snapshot, in display order. Title, body and year
 * are joined from the registry, one row to a symbol. Cached across requests;
 * revalidates every hour.
 */
export const getReviewDocuments = unstable_cache(
  async (snapshotId: string, list: ReviewList): Promise<ReviewDocument[]> => {
    const { view, column } = LISTS[list]
    const rows = await queryMany<DocumentRow>(
      `/* trace:citation-review.documents */
       SELECT r.ppb_full_document_symbol AS symbol, r.entities_citing_2026,
              r.${column}, d.display_title, d.ppb_description, d.ppb_body,
              d.ppb_year
       FROM ${view} r
       LEFT JOIN LATERAL (
         SELECT u.display_title, u.ppb_description, u.ppb_body, u.ppb_year
         FROM public.unified_documents u
         WHERE u.ppb_full_document_symbol = r.ppb_full_document_symbol
         ORDER BY u.is_ppb DESC, u.ppb_year DESC NULLS LAST, u.display_title
         LIMIT 1
       ) d ON true
       WHERE r.snapshot_id = $1`,
      [snapshotId]
    )
    if (rows.length === 0)
      throw new Error(`Citation review: no ${list} documents for ${snapshotId}`)
    return sortDocuments(
      rows.map((row) => ({
        symbol: row.symbol,
        title: documentTitle(row),
        body: row.ppb_body,
        year: row.ppb_year,
        citing2026: row.entities_citing_2026,
        citing2027: row.entities_citing_2027,
        laterCited: row.later_same_title_cited,
      }))
    )
  },
  ['citation-review-documents'],
  { revalidate: 3600 }
)

/** The title as the registry's own tables show it, or null where it has none. */
function documentTitle({ display_title, ppb_description }: DocumentRow) {
  if (!display_title?.trim() && !ppb_description?.trim()) return null
  return getMandateDisplayTitle({
    display_title,
    description: ppb_description,
  } as Mandate)
}
