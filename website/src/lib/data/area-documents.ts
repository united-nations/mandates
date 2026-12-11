/**
 * Distinct documents cited per priority area (read-only): the documents
 * that at least one entity of the area cites in the programme or
 * peacekeeping budget of one budget version. The same scope as the
 * entity counts and the cross-citations (versionPredicateSql). An entity
 * belongs to an area by the budget snapshot (getSecretariatProgrammes),
 * so the caller passes the entity codes of each area.
 */

import { unstable_cache } from 'next/cache'
import { versionPredicateSql } from '@/lib/mandate-membership'
import { queryMany } from '../db/query'

export async function getAreaDocumentCounts(
  version: string,
  areas: { key: string; codes: string[] }[]
): Promise<Record<string, number>> {
  const keys = areas.flatMap((area) => area.codes.map(() => area.key))
  const codes = areas.flatMap((area) => area.codes)
  return unstable_cache(
    async () => {
      const rows = await queryMany<{ area: string; documents: string }>(
        `/* trace:redesign.area-documents */
        WITH member AS (
          SELECT * FROM unnest($2::text[], $3::text[]) AS m(area, entity)
        )
        SELECT m.area, COUNT(DISTINCT c.ppb_full_document_symbol)::text AS documents
        FROM ppb2026.source_document_citations c
        JOIN ppb2026.budget_documents bd ON c.origin_document ~ bd.match_pattern
        JOIN member m ON m.entity = c.entity
        WHERE bd.doc_type IN ('ppb', 'pko')
          AND ${versionPredicateSql('c', '$1')}
        GROUP BY m.area`,
        [version, keys, codes]
      )
      return Object.fromEntries(
        rows.map((row) => [row.area, Number(row.documents)])
      )
    },
    ['redesign-area-documents-v1', version, JSON.stringify(areas)],
    { revalidate: 3600 }
  )()
}
