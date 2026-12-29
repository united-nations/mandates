import { unstable_cache } from 'next/cache'
import type { BoxRow } from '#lib/document-breakdown/breakdown'
import type {
  BreakdownDocument,
  DocumentPage,
  ListRequest,
} from '#lib/document-breakdown/list-request'
import { likePattern } from '#lib/data/search-query-sql'
import { queryMany, queryOne } from '#lib/db/query'

interface DatedBoxRow extends BoxRow {
  as_at: string
}

export const getBreakdownBoxes = unstable_cache(
  async (
    snapshotId: string
  ): Promise<{ asAt: string; boxes: BoxRow[] }> => {
    const rows = await queryMany<DatedBoxRow>(
      `/* trace:document-breakdown.boxes */
       SELECT as_at::text AS as_at, breakdown_key, box_path, parent_box_path,
              box_meaning_key, box_divided_by_key, document_count,
              cited_document_count,
              documents_with_later_text_of_same_title_count,
              documents_neither_cited_nor_later_text_cited_count,
              examples_of_contents, box_position, last_position_inside_box
       FROM document_breakdown_snapshots.document_breakdown_boxes
       WHERE snapshot_id = $1
       ORDER BY breakdown_key, box_position`,
      [snapshotId]
    )
    if (rows.length === 0)
      throw new Error(`Document breakdown: no boxes for ${snapshotId}`)
    return { asAt: rows[0].as_at, boxes: rows }
  },
  ['document-breakdown-boxes'],
  { revalidate: false }
)

const DOCUMENTS_FOUND = `
       FROM document_breakdown_snapshots.documents_by_breakdown_box d
       WHERE snapshot_id = $1 AND breakdown_key = $2
         AND innermost_box_position BETWEEN $3 AND $4
         AND document_search_text LIKE ALL ($5::text[])
         AND document_search_text NOT LIKE ALL ($6::text[])
         AND NOT EXISTS (
           SELECT 1
           FROM unnest($7::int[], $8::int[]) AS left_out(first_position, last_position)
           WHERE d.innermost_box_position
                 BETWEEN left_out.first_position AND left_out.last_position
         )`

export async function getBreakdownDocuments(
  snapshotId: string,
  { breakdown, box, leftOut, count, terms, page, limit }: ListRequest
): Promise<DocumentPage> {
  const patterns = (excluded: boolean) =>
    terms
      .filter(({ exclude }) => exclude === excluded)
      .map(({ term }) => likePattern(term))
  const params = [
    snapshotId,
    breakdown,
    box.first,
    box.last,
    patterns(false),
    patterns(true),
    leftOut.map(({ first }) => first),
    leftOut.map(({ last }) => last),
  ]
  const found =
    terms.length > 0
      ? await queryOne<{ total: number }>(
          `/* trace:document-breakdown.count */
       SELECT count(*)::int AS total${DOCUMENTS_FOUND}`,
          params
        )
      : { total: count }
  const total = found!.total
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const currentPage = Math.min(page, totalPages)
  const documents = await queryMany<BreakdownDocument>(
    `/* trace:document-breakdown.documents */
       SELECT ppb_full_document_symbol AS symbol,
              displayed_symbol AS "displayedSymbol", displayed_title AS title,
              displayed_issuing_body AS body, adoption_year AS year${DOCUMENTS_FOUND}
       ORDER BY document_list_order
       LIMIT $9 OFFSET $10`,
    [...params, limit, (currentPage - 1) * limit]
  )
  return { documents, total, currentPage, totalPages }
}
