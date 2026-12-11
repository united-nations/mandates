/**
 * Cross-citations: for each entity, the entities that cite the same
 * documents in the same budget version (read-only).
 *
 * Scope: programme and peacekeeping budget citations of one budget
 * version, the same version predicate as the entity counts
 * (versionPredicateSql). Counts are distinct documents. Documents are
 * matched by symbol only: the budget gives no paragraph, so "cited
 * together" in one passage cannot be told.
 */

import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { versionPredicateSql } from '@/lib/mandate-membership'
import { queryMany } from '../db/query'

/** Entities shown per entity. */
const TOP = 5

export type CrossCitations = {
  /** Documents of this entity that no other entity cites. */
  onlyHere: number
  /** The entities that share the most documents, most first. */
  others: { code: string; shared: number }[]
}

interface Row {
  entity: string
  only_here: string
  /** Null: no other entity cites a document of this entity. */
  other: string | null
  shared: string | null
}

export const getEntityCrossCitations = cache((version: string) =>
  unstable_cache(
    async (): Promise<Record<string, CrossCitations>> => {
      const rows = await queryMany<Row>(
        `/* trace:redesign.entity-cross-citations */
        WITH cites AS MATERIALIZED (
          SELECT DISTINCT c.entity, c.ppb_full_document_symbol AS sym
          FROM ppb2026.source_document_citations c
          JOIN ppb2026.budget_documents bd ON c.origin_document ~ bd.match_pattern
          WHERE bd.doc_type IN ('ppb', 'pko')
            AND c.entity IS NOT NULL AND c.entity <> '' AND c.entity <> 'NA'
            AND ${versionPredicateSql('c', '$1')}
        ), pairs AS (
          SELECT a.entity, b.entity AS other, COUNT(*) AS shared,
                 ROW_NUMBER() OVER (
                   PARTITION BY a.entity ORDER BY COUNT(*) DESC, b.entity
                 ) AS rank
          FROM cites a JOIN cites b ON b.sym = a.sym AND b.entity <> a.entity
          GROUP BY a.entity, b.entity
        ), solo AS (
          SELECT a.entity, COUNT(*) FILTER (WHERE NOT EXISTS (
            SELECT 1 FROM cites b WHERE b.sym = a.sym AND b.entity <> a.entity
          )) AS only_here
          FROM cites a GROUP BY a.entity
        )
        SELECT s.entity, s.only_here::text, p.other, p.shared::text
        FROM solo s
        LEFT JOIN pairs p ON p.entity = s.entity AND p.rank <= $2
        ORDER BY s.entity, p.rank`,
        [version, TOP]
      )
      const result: Record<string, CrossCitations> = {}
      for (const row of rows) {
        const entry = (result[row.entity] ??= {
          onlyHere: Number(row.only_here),
          others: [],
        })
        if (row.other !== null)
          entry.others.push({ code: row.other, shared: Number(row.shared) })
      }
      return result
    },
    ['redesign-entity-cross-citations-v1', version],
    { revalidate: 3600 }
  )()
)
