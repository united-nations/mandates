/**
 * All documents behind the Mandates facet of the programme page: the same
 * selection as the facet's "Open on" link (`/secretariat?<facet.query>`),
 * read live from the registry (SELECT only), with symbol, title, body and
 * year for the list on /programme.
 */

import { cache } from 'react'
import { getFilteredDocumentSymbols } from '@/lib/data/mandates'
import { queryMany } from '@/lib/db/query'
import { parseSearchParams } from '@/lib/filter-constants'

export type CitedDocument = {
  symbol: string
  title: string | null
  body: string | null
  year: number | null
}

export const getProgrammeDocuments = cache(
  async (facetQuery: string): Promise<CitedDocument[]> => {
    const filters = parseSearchParams(
      Object.fromEntries(new URLSearchParams(facetQuery))
    )
    const symbols = await getFilteredDocumentSymbols(filters)
    if (symbols.length === 0) return []
    const rows = await queryMany<{
      symbol: string
      title: string | null
      body: string | null
      year: number | null
    }>(
      `/* trace:programme.cited-documents */
      SELECT u.ppb_full_document_symbol AS symbol,
             coalesce(nullif(u.display_title, ''), u.ppb_description) AS title,
             u.ppb_body AS body,
             u.ppb_year::int AS year
      FROM public.unified_documents u
      WHERE u.ppb_full_document_symbol = ANY($1)`,
      [symbols]
    )
    const bySymbol = new Map(rows.map((row) => [row.symbol, row]))
    return symbols
      .map(
        (symbol): CitedDocument =>
          bySymbol.get(symbol) ?? {
            symbol,
            title: null,
            body: null,
            year: null,
          }
      )
      .sort(
        (a, b) =>
          (b.year ?? 0) - (a.year ?? 0) ||
          a.symbol.localeCompare(b.symbol, 'en', { numeric: true })
      )
  }
)
