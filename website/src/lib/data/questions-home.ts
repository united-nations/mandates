/**
 * Data of the "Questions" version of /secretariat (read-only, cached one
 * hour): registry figures, newest documents, subject domains, mandating
 * bodies, the example document and the example pairs of the compare tool.
 */

import 'server-only'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { queryMany } from '../db/query'
import { mandateMembershipSql, versionPredicateSql } from '../mandate-membership'

const BIG_FOUR = ['GA', 'SC', 'ECOSOC', 'HRC']

export type RegistryFigures = {
  documents: number
  firstYear: number
  lastYear: number
  /** Documents of the last complete year (the current year minus one). */
  lastCompleteYear: number
  lastCompleteYearDocuments: number
  cited: number
}

export const getRegistryFigures = cache(
  unstable_cache(
    async (): Promise<RegistryFigures> => {
      const lastCompleteYear = new Date().getUTCFullYear() - 1
      const [row] = await queryMany<{
        documents: string
        first_year: number
        last_year: number
        year_documents: string
        cited: string
      }>(
        `/* trace:questions.figures */
        WITH cited AS MATERIALIZED (
          SELECT DISTINCT c.ppb_full_document_symbol AS sym
          FROM ppb2026.source_document_citations c
          WHERE ${versionPredicateSql('c', 'NULL::text')}
        )
        SELECT COUNT(*)::text AS documents,
               MIN(d.ppb_year) AS first_year, MAX(d.ppb_year) AS last_year,
               COUNT(*) FILTER (WHERE d.ppb_year = $1)::text AS year_documents,
               COUNT(*) FILTER (WHERE d.ppb_full_document_symbol IN (SELECT sym FROM cited))::text AS cited
        FROM public.unified_documents d
        WHERE ${mandateMembershipSql('d')}`,
        [lastCompleteYear]
      )
      if (!row) throw new Error('Registry figures: no row')
      return {
        documents: Number(row.documents),
        firstYear: row.first_year,
        lastYear: row.last_year,
        lastCompleteYear,
        lastCompleteYearDocuments: Number(row.year_documents),
        cited: Number(row.cited),
      }
    },
    ['questions-figures-v1'],
    { revalidate: 3600 }
  )
)

export type NewestDocument = {
  symbol: string
  title: string
  body: string
  type: string | null
  date: string
}

/** The latest resolutions, decisions and statements of the big four, by
 * publication date in the Digital Library. */
export const getNewestDocuments = cache(
  unstable_cache(
    async (): Promise<NewestDocument[]> =>
      queryMany<NewestDocument>(
        `/* trace:questions.newest */
        SELECT d.ppb_full_document_symbol AS symbol,
               COALESCE(NULLIF(d.display_title, ''), d.ppb_description, d.ppb_full_document_symbol) AS title,
               d.ppb_body AS body, NULLIF(d.ppb_type, '') AS type,
               dl.date_publication::text AS date
        FROM public.unified_documents d
        JOIN digitallibrary.documents dl
          ON dl.symbol_normalized = UPPER(REGEXP_REPLACE(d.ppb_full_document_symbol, '[[:space:]]', '', 'g'))
        WHERE d.ppb_year >= $1 AND d.ppb_body = ANY($2)
          AND dl.deleted_at IS NULL AND dl.date_publication IS NOT NULL
          AND ${mandateMembershipSql('d')}
        ORDER BY dl.date_publication DESC, d.ppb_full_document_symbol DESC
        LIMIT 6`,
        [new Date().getUTCFullYear() - 1, BIG_FOUR]
      ),
    ['questions-newest-v1'],
    { revalidate: 3600 }
  )
)

export type DomainCount = { code: string; documents: number }

/** Documents per subject domain of the library thesaurus, with the same
 * mapping as the explorer's `subject_domain` filter (unmapped headings are
 * domain 17). A document with subjects in several domains counts in each. */
export const getSubjectDomainCounts = cache(
  unstable_cache(
    async (): Promise<DomainCount[]> => {
      const rows = await queryMany<{ code: string; documents: string }>(
        `/* trace:questions.domains */
        SELECT COALESCE(t.domain_code, '17') AS code,
               COUNT(DISTINCT d.ppb_full_document_symbol)::text AS documents
        FROM public.unified_documents d
        CROSS JOIN LATERAL UNNEST(d.subjects) s
        LEFT JOIN ppb2026.subject_thesaurus t ON t.subject_norm = UPPER(TRIM(s))
        WHERE TRIM(s) <> '' AND ${mandateMembershipSql('d')}
        GROUP BY 1
        ORDER BY 2 DESC`
      )
      return rows.map((row) => ({ code: row.code, documents: Number(row.documents) }))
    },
    ['questions-domains-v1'],
    { revalidate: 3600 }
  )
)

export type BodyFigure = {
  short: string
  long: string
  documents: number
  firstYear: number | null
  lastYear: number | null
}

/** Every mandating body of ppb2026.organs with its documents in the
 * registry, in the source order. */
export const getBodyFigures = cache(
  unstable_cache(
    async (): Promise<BodyFigure[]> => {
      const rows = await queryMany<{
        short: string
        long: string
        documents: string
        first_year: number | null
        last_year: number | null
      }>(
        `/* trace:questions.bodies */
        SELECT o.short, o.long, COUNT(d.ppb_full_document_symbol)::text AS documents,
               MIN(d.ppb_year) AS first_year, MAX(d.ppb_year) AS last_year
        FROM ppb2026.organs o
        LEFT JOIN public.unified_documents d
          ON d.ppb_body = o.short AND ${mandateMembershipSql('d')}
        GROUP BY o.short, o.long, o.sort_order
        ORDER BY o.sort_order`
      )
      return rows.map((row) => ({
        short: row.short,
        long: row.long,
        documents: Number(row.documents),
        firstYear: row.first_year,
        lastYear: row.last_year,
      }))
    },
    ['questions-bodies-v1'],
    { revalidate: 3600 }
  )
)

export type ExampleParagraph = {
  symbol: string
  title: string
  body: string
  year: number
  /** The first operative paragraph that asks the Secretary-General to act
   * (one that asks for more than a report first), verbatim from
   * digitallibrary.document_paragraphs. */
  paragraph: { prefix: string | null; text: string } | null
  offices: { code: string; name: string | null }[]
  newer: string | null
}

/** One real document that answers all five questions of the home. */
export const getExampleDocument = cache(
  unstable_cache(
    async (symbol: string): Promise<ExampleParagraph | null> => {
      const [row] = await queryMany<{
        title: string
        body: string
        year: number
        prefix: string | null
        text: string | null
        offices: { code: string; name: string | null }[] | null
        newer: string | null
      }>(
        `/* trace:questions.example */
        SELECT COALESCE(NULLIF(d.display_title, ''), d.ppb_description) AS title,
               d.ppb_body AS body, d.ppb_year AS year,
               p.prefix, p.text,
               (SELECT jsonb_agg(jsonb_build_object('code', x.entity, 'name', x.name) ORDER BY x.entity)
                FROM (SELECT DISTINCT c.entity, s.entity_long AS name
                      FROM ppb2026.source_document_citations c
                      LEFT JOIN systemchart.entities s ON s.entity = c.entity
                      WHERE c.ppb_full_document_symbol = d.ppb_full_document_symbol
                        AND c.entity <> '' AND ${versionPredicateSql('c', 'NULL::text')}) x) AS offices,
               (SELECT rs.superseded_by FROM digitallibrary.resolution_series rs
                WHERE rs.document_symbol = d.ppb_full_document_symbol AND rs.superseded_by IS NOT NULL
                LIMIT 1) AS newer
        FROM public.unified_documents d
        LEFT JOIN LATERAL (
          SELECT dp.prefix, dp.text
          FROM digitallibrary.document_paragraphs dp
          WHERE dp.symbol_normalized = UPPER(REGEXP_REPLACE(d.ppb_full_document_symbol, '[[:space:]]', '', 'g'))
            AND dp.lang = 'en' AND dp.paragraph_type = 'operative'
            AND dp.text ~* '^(requests|urges|calls upon|decides|invites) .{0,40}the Secretary-General'
          -- Real work first: a paragraph that does not only ask for a report.
          ORDER BY (dp.text !~* '\\mreport') DESC, dp.position
          LIMIT 1
        ) p ON TRUE
        WHERE d.ppb_full_document_symbol = $1`,
        [symbol]
      )
      if (!row) return null
      return {
        symbol,
        title: row.title,
        body: row.body,
        year: row.year,
        paragraph: row.text ? { prefix: row.prefix, text: row.text } : null,
        offices: row.offices ?? [],
        newer: row.newer,
      }
    },
    ['questions-example-v2'],
    { revalidate: 3600 }
  )
)

export type ComparePair = {
  older: { symbol: string; year: number | null; paragraphs: number }
  newer: { symbol: string; year: number | null; paragraphs: number; title: string; body: string }
}

/** For each given document, the previous document of its series
 * (digitallibrary.resolution_series: same normalised title, body and type),
 * with the number of parsed paragraphs of both. */
export const getComparePairs = cache(
  unstable_cache(
    async (symbols: string[]): Promise<ComparePair[]> => {
      const rows = await queryMany<{
        newer: string
        newer_year: number | null
        newer_paragraphs: string
        title: string
        body: string
        older: string | null
        older_year: number | null
        older_paragraphs: string
      }>(
        `/* trace:questions.compare-pairs */
        WITH input AS (
          SELECT symbol, ordinality FROM UNNEST($1::text[]) WITH ORDINALITY AS t(symbol, ordinality)
        ),
        me AS (
          SELECT i.symbol, i.ordinality, rs.series_key, rs.un_body, rs.doc_type, rs.year
          FROM input i
          JOIN digitallibrary.resolution_series rs ON rs.document_symbol = i.symbol
        )
        SELECT me.symbol AS newer, me.year AS newer_year,
               (SELECT COUNT(*) FROM digitallibrary.document_paragraphs p
                WHERE p.symbol_normalized = UPPER(REGEXP_REPLACE(me.symbol, '[[:space:]]', '', 'g'))
                  AND p.lang = 'en' AND p.paragraph_type IN ('operative', 'preambular'))::text AS newer_paragraphs,
               COALESCE(NULLIF(d.display_title, ''), d.ppb_description) AS title, d.ppb_body AS body,
               prev.document_symbol AS older, prev.year AS older_year,
               (SELECT COUNT(*) FROM digitallibrary.document_paragraphs p
                WHERE p.symbol_normalized = UPPER(REGEXP_REPLACE(prev.document_symbol, '[[:space:]]', '', 'g'))
                  AND p.lang = 'en' AND p.paragraph_type IN ('operative', 'preambular'))::text AS older_paragraphs
        FROM me
        JOIN public.unified_documents d ON d.ppb_full_document_symbol = me.symbol
        LEFT JOIN LATERAL (
          SELECT rs.document_symbol, rs.year
          FROM digitallibrary.resolution_series rs
          WHERE rs.series_key = me.series_key AND rs.un_body = me.un_body
            AND rs.doc_type = me.doc_type AND rs.year < me.year
          ORDER BY rs.year DESC, rs.document_symbol DESC
          LIMIT 1
        ) prev ON TRUE
        ORDER BY me.ordinality`,
        [symbols]
      )
      return rows.flatMap((row) =>
        row.older
          ? [
              {
                older: {
                  symbol: row.older,
                  year: row.older_year,
                  paragraphs: Number(row.older_paragraphs),
                },
                newer: {
                  symbol: row.newer,
                  year: row.newer_year,
                  paragraphs: Number(row.newer_paragraphs),
                  title: row.title,
                  body: row.body,
                },
              },
            ]
          : []
      )
    },
    ['questions-compare-pairs-v1'],
    { revalidate: 3600 }
  )
)
