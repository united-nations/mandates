import { normalizePagination } from '#lib/pagination'

export type ReviewList = 'absent' | 'fewer'

export interface ReviewDocument {
  symbol: string
  title: string | null
  body: string | null
  year: number | null
  citing2026: number
  /** Set on the `fewer` list only. */
  citing2027?: number
  /** Set on the `absent` list only. */
  laterCited?: string
}

export interface ListQuery {
  list: ReviewList
  symbol: string
  page: number
  limit: number
}

type SearchParams = Record<string, string | string[] | undefined>

export function parseListQuery(params: SearchParams): ListQuery {
  return {
    list: params.list === 'fewer' ? 'fewer' : 'absent',
    symbol: typeof params.symbol === 'string' ? params.symbol : '',
    ...normalizePagination(params.page, params.limit),
  }
}

/** Most cited first, then by symbol with its numbers in numeric order. */
export function sortDocuments(documents: ReviewDocument[]): ReviewDocument[] {
  const { compare } = new Intl.Collator('en', { numeric: true })
  return documents.toSorted(
    (a, b) => b.citing2026 - a.citing2026 || compare(a.symbol, b.symbol)
  )
}

const foldSymbol = (symbol: string) => symbol.replace(/\s+/g, '').toUpperCase()

/** The page of documents whose symbol contains the text searched for. */
export function pageOfDocuments(
  documents: ReviewDocument[],
  { symbol, page, limit }: ListQuery
) {
  const term = foldSymbol(symbol)
  const matches = documents.filter((document) =>
    foldSymbol(document.symbol).includes(term)
  )
  const totalPages = Math.max(1, Math.ceil(matches.length / limit))
  const currentPage = Math.min(page, totalPages)
  return {
    documents: matches.slice((currentPage - 1) * limit, currentPage * limit),
    total: matches.length,
    currentPage,
    totalPages,
  }
}
