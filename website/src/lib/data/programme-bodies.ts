/**
 * Mandating bodies per budget location, and an overview per body, for the
 * redesign prototypes of /secretariat (read-only).
 *
 * Scope: citations in the default budget version (ppb2026.budget_versions
 * is_default), the same version predicate as every other registry count
 * (versionPredicateSql). Counts are distinct documents.
 */

import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { versionPredicateSql } from '@/lib/mandate-membership'
import { queryMany } from '../db/query'

/** Section key of the peacekeeping budget's offices (missions and support
 * offices have no budget section). */
export const PKO_SECTION = 'pko'

/** Same NULLIF as subProgrammeExpr in ./mandates.ts. */
const GENERIC_SUBPROGRAMME_LABEL = 'All Subprogrammes'

export type BodyCount = { body: string | null; count: number }

/** Key of a programme-budget location, aligned with the tree row path of
 * entities-programmes-tree.ts: section, entity, and for a subprogramme its
 * number and printed label. */
export const locationKey = (
  section: string,
  entity: string,
  subprogramme?: { number: number | null; label: string } | null
) =>
  JSON.stringify(
    subprogramme
      ? [section, entity, subprogramme.number, subprogramme.label]
      : [section, entity]
  )

interface LocationBodyRow {
  section: string
  entity: string
  sp_number: number | null
  sub_programme: string | null
  is_entity: boolean
  body: string | null
  count: string
}

/** Distinct cited documents per mandating body, for each office in a section
 * and for each of its subprogrammes (programme budget), and for each office
 * of the peacekeeping budget (section key PKO_SECTION). */
export const getProgrammeBodyCounts = cache(
  unstable_cache(
    async (): Promise<Record<string, BodyCount[]>> => {
      const rows = await queryMany<LocationBodyRow>(
        `/* trace:redesign.programme-bodies */
        WITH cites AS MATERIALIZED (
          SELECT c.ppb_full_document_symbol AS sym,
                 CASE WHEN bd.doc_type = 'pko' THEN $2 ELSE c.section END AS section,
                 c.entity,
                 c.sub_programme_number AS sp_number,
                 NULLIF(c.sub_programme, $1) AS sub_programme,
                 d.ppb_body AS body
          FROM ppb2026.source_document_citations c
          JOIN ppb2026.budget_documents bd ON c.origin_document ~ bd.match_pattern
          JOIN public.unified_documents d
            ON d.ppb_full_document_symbol = c.ppb_full_document_symbol
          WHERE bd.doc_type IN ('ppb', 'pko')
            AND c.entity IS NOT NULL AND c.entity <> ''
            AND ${versionPredicateSql('c', 'NULL::text')}
        )
        SELECT section, entity, sp_number, sub_programme,
               GROUPING(sp_number, sub_programme) = 3 AS is_entity,
               body, COUNT(DISTINCT sym)::text AS count
        FROM cites
        GROUP BY GROUPING SETS (
          (section, entity, body),
          (section, entity, sp_number, sub_programme, body)
        )
        HAVING GROUPING(sp_number, sub_programme) = 3 OR sub_programme IS NOT NULL`,
        [GENERIC_SUBPROGRAMME_LABEL, PKO_SECTION]
      )
      const result: Record<string, BodyCount[]> = {}
      for (const row of rows) {
        const key = locationKey(
          row.section,
          row.entity,
          row.is_entity
            ? null
            : { number: row.sp_number, label: row.sub_programme! }
        )
        ;(result[key] ??= []).push({ body: row.body, count: Number(row.count) })
      }
      for (const list of Object.values(result))
        list.sort((a, b) => b.count - a.count)
      return result
    },
    ['redesign-programme-bodies-v2'],
    { revalidate: 3600 }
  )
)

export interface BodyOverview {
  body: string | null
  documents: number
  offices: number
  /** Distinct cited documents per adoption decade ("1990" = 1990–1999). */
  decades: { decade: number; count: number }[]
  /** Offices that cite the most documents of this body. */
  topOffices: { entity: string; entityLong: string | null; count: number }[]
  /** The most recent cited documents of this body. */
  recent: {
    symbol: string
    title: string | null
    year: number | null
    offices: number
  }[]
}

interface BodyRow {
  body: string | null
  documents: string
  offices: string
  decades: { decade: number; count: number }[] | null
  top_offices:
    | { entity: string; entity_long: string | null; count: number }[]
    | null
  recent:
    | {
        symbol: string
        title: string | null
        year: number | null
        offices: number
      }[]
    | null
}

/** One row per mandating body over the documents cited in the default
 * budget version (all budget documents: PPB, peacekeeping, plan outline). */
export const getBodyOverview = cache(
  unstable_cache(
    async (): Promise<BodyOverview[]> => {
      const rows = await queryMany<BodyRow>(
        `/* trace:redesign.body-overview */
        WITH cited AS MATERIALIZED (
          SELECT DISTINCT c.ppb_full_document_symbol AS sym, c.entity
          FROM ppb2026.source_document_citations c
          WHERE ${versionPredicateSql('c', 'NULL::text')}
        ),
        docs AS MATERIALIZED (
          SELECT d.ppb_full_document_symbol AS sym, d.ppb_body AS body,
                 d.ppb_year AS year, d.display_title AS title,
                 COUNT(DISTINCT cited.entity) FILTER (WHERE cited.entity <> '') AS offices
          FROM cited
          JOIN public.unified_documents d ON d.ppb_full_document_symbol = cited.sym
          GROUP BY 1, 2, 3, 4
        ),
        by_entity AS (
          SELECT d.body, cited.entity, COUNT(DISTINCT d.sym) AS count,
                 ROW_NUMBER() OVER (PARTITION BY d.body ORDER BY COUNT(DISTINCT d.sym) DESC, cited.entity) AS rank
          FROM docs d JOIN cited ON cited.sym = d.sym
          WHERE cited.entity IS NOT NULL AND cited.entity <> ''
          GROUP BY d.body, cited.entity
        ),
        by_decade AS (
          SELECT body, (year / 10) * 10 AS decade, COUNT(*) AS count
          FROM docs WHERE year IS NOT NULL GROUP BY 1, 2
        ),
        recent AS (
          SELECT body, sym, title, year, offices,
                 ROW_NUMBER() OVER (PARTITION BY body ORDER BY year DESC NULLS LAST, offices DESC, sym) AS rank
          FROM docs
        )
        SELECT b.body,
               COUNT(*)::text AS documents,
               (SELECT COUNT(*) FROM by_entity e WHERE e.body IS NOT DISTINCT FROM b.body)::text AS offices,
               (SELECT jsonb_agg(jsonb_build_object('decade', decade, 'count', count) ORDER BY decade)
                  FROM by_decade x WHERE x.body IS NOT DISTINCT FROM b.body) AS decades,
               (SELECT jsonb_agg(jsonb_build_object('entity', e.entity, 'entity_long', s.entity_long, 'count', e.count) ORDER BY e.rank)
                  FROM by_entity e LEFT JOIN systemchart.entities s ON s.entity = e.entity
                  WHERE e.body IS NOT DISTINCT FROM b.body AND e.rank <= 6) AS top_offices,
               (SELECT jsonb_agg(jsonb_build_object('symbol', r.sym, 'title', r.title, 'year', r.year, 'offices', r.offices) ORDER BY r.rank)
                  FROM recent r WHERE r.body IS NOT DISTINCT FROM b.body AND r.rank <= 3) AS recent
        FROM docs b
        GROUP BY b.body
        ORDER BY COUNT(*) DESC`,
        []
      )
      return rows.map((row) => ({
        body: row.body,
        documents: Number(row.documents),
        offices: Number(row.offices),
        decades: row.decades ?? [],
        topOffices: (row.top_offices ?? []).map((office) => ({
          entity: office.entity,
          entityLong: office.entity_long,
          count: office.count,
        })),
        recent: row.recent ?? [],
      }))
    },
    ['redesign-body-overview-v1'],
    { revalidate: 3600 }
  )
)

export interface CitationTotals {
  /** Distinct documents cited in any budget document of the version. */
  all: number
  /** Of these, cited by an office in the programme budget or the
   * peacekeeping budget (the base of "By priority area"). */
  byOffices: number
  /** Distinct offices that cite them. */
  offices: number
}

/** One base for the counts of the prototypes: the same documents as the
 * "Current" explorer's cited count (default budget version, all budget
 * documents), split by whether an office cites them. The plan outline
 * names no office. */
export const getCitationTotals = cache(
  unstable_cache(
    async (): Promise<CitationTotals> => {
      const rows = await queryMany<{
        all: string
        by_offices: string
        offices: string
      }>(
        `/* trace:redesign.citation-totals */
        SELECT COUNT(DISTINCT c.ppb_full_document_symbol)::text AS all,
               COUNT(DISTINCT c.ppb_full_document_symbol)
                 FILTER (WHERE c.entity <> '')::text AS by_offices,
               COUNT(DISTINCT c.entity) FILTER (WHERE c.entity <> '')::text AS offices
        FROM ppb2026.source_document_citations c
        WHERE ${versionPredicateSql('c', 'NULL::text')}`,
        []
      )
      const row = rows[0]
      if (!row) throw new Error('No citation totals')
      return {
        all: Number(row.all),
        byOffices: Number(row.by_offices),
        offices: Number(row.offices),
      }
    },
    ['redesign-citation-totals-v1'],
    { revalidate: 3600 }
  )
)
