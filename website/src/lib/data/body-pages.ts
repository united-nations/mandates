/**
 * Data of the /bodies pages beyond the agenda (read-only, cached): titles of
 * the documents under the agenda items (to leave out elections and
 * appointments) and the newest documents of a smaller body.
 */
import 'server-only'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import { queryMany } from '../db/query'
import { mandateMembershipSql } from '../mandate-membership'

const norm = (symbol: string) => symbol.normalize('NFKC').replace(/\s/g, '').toUpperCase()

/** Normalised symbol → title, from the registry, else the Digital Library. */
export const getDocumentTitles = cache(async (symbols: string[]): Promise<Map<string, string>> => {
  const wanted = [...new Set(symbols.map(norm))].sort()
  if (!wanted.length) return new Map()
  const rows = await queryMany<{ sym: string; title: string | null }>(
    `/* trace:bodies.document-titles */
    WITH wanted AS (SELECT UNNEST($1::text[]) AS sym)
    SELECT w.sym,
           COALESCE(
             (SELECT COALESCE(NULLIF(d.display_title, ''), d.ppb_description)
              FROM public.unified_documents d
              WHERE UPPER(REGEXP_REPLACE(d.ppb_full_document_symbol, '[[:space:]]', '', 'g')) = w.sym
              LIMIT 1),
             (SELECT dl.display_title FROM digitallibrary.documents dl
              WHERE dl.symbol_normalized = w.sym AND dl.deleted_at IS NULL
              ORDER BY dl.recid DESC LIMIT 1)
           ) AS title
    FROM wanted w`,
    [wanted]
  )
  return new Map(rows.filter((r) => r.title).map((r) => [r.sym, r.title!]))
})

export const normaliseSymbol = norm

export type BodyDocument = { symbol: string; title: string | null; year: number | null }

/** The newest registry documents of one body (by year, then symbol). */
export const getBodyNewest = cache(
  unstable_cache(
    async (body: string): Promise<BodyDocument[]> =>
      queryMany<BodyDocument>(
        `/* trace:bodies.newest */
        SELECT d.ppb_full_document_symbol AS symbol,
               COALESCE(NULLIF(d.display_title, ''), d.ppb_description) AS title,
               d.ppb_year AS year
        FROM public.unified_documents d
        WHERE d.ppb_body = $1 AND ${mandateMembershipSql('d')}
        ORDER BY d.ppb_year DESC NULLS LAST, d.ppb_full_document_symbol DESC
        LIMIT 12`,
        [body]
      ),
    ['bodies-newest-v1'],
    { revalidate: 3600 }
  )
)
