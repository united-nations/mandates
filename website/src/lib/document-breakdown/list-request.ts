import { MAX_SEARCH_LENGTH } from '#lib/document-breakdown/address'
import type { BoxRow } from '#lib/document-breakdown/breakdown'
import {
  BREAKDOWN_SNAPSHOT_ID,
  isBreakdownKey,
  type BreakdownKey,
} from '#lib/document-breakdown/views'
import { normalizePagination } from '#lib/pagination'
import { parseSearchQuery, type SearchTerm } from '#lib/search-query'

export interface BreakdownDocument {
  symbol: string
  displayedSymbol: string
  title: string | null
  body: string | null
  year: number | null
}

export interface DocumentPage {
  documents: BreakdownDocument[]
  total: number
  currentPage: number
  totalPages: number
}

export interface Range {
  first: number
  last: number
}

export interface ListRequest {
  breakdown: BreakdownKey
  box: Range
  leftOut: Range[]
  count: number
  terms: SearchTerm[]
  page: number
  limit: number
}

export class ListRequestError extends Error {
  readonly status: 400 | 404
  constructor(message: string, status: 400 | 404) {
    super(message)
    this.status = status
  }
}

export interface ListQuery {
  breakdown: BreakdownKey
  box: string
  excluded: string[]
  search: string
  page: number
  limit: number
}

export function writeListQuery(query: ListQuery): string {
  const params = new URLSearchParams({
    snapshot: BREAKDOWN_SNAPSHOT_ID,
    view: query.breakdown,
    box: query.box,
    page: String(query.page),
    limit: String(query.limit),
  })
  for (const path of query.excluded) params.append('exclude', path)
  if (query.search) params.set('search', query.search)
  return params.toString()
}

const isInside = (inner: Range, outer: Range) =>
  inner.first >= outer.first && inner.last <= outer.last

export function readListQuery(
  params: URLSearchParams,
  rows: readonly BoxRow[]
): ListRequest {
  if (params.get('snapshot') !== BREAKDOWN_SNAPSHOT_ID)
    throw new ListRequestError('Unknown snapshot', 404)
  const breakdown = params.get('view')
  if (!isBreakdownKey(breakdown))
    throw new ListRequestError('Unknown view', 404)
  const search = params.get('search') ?? ''
  if (search.length > MAX_SEARCH_LENGTH || search.includes('\0'))
    throw new ListRequestError('Invalid search', 400)

  const boxes = new Map(
    rows
      .filter((row) => row.breakdown_key === breakdown)
      .map((row) => [
        row.box_path,
        {
          first: row.box_position,
          last: row.last_position_inside_box,
          count: row.document_count,
        },
      ])
  )
  const find = (path: string) => {
    const box = boxes.get(path)
    if (!box) throw new ListRequestError('Unknown box', 404)
    return box
  }
  const box = find(params.get('box') ?? '')
  const named = [...new Set(params.getAll('exclude'))].map(find)
  const leftOut = named.filter(
    (inner) => !named.some((outer) => outer !== inner && isInside(inner, outer))
  )
  const count = leftOut.some((outer) => isInside(box, outer))
    ? 0
    : leftOut
        .filter((inner) => isInside(inner, box))
        .reduce((left, inner) => left - inner.count, box.count)

  return {
    breakdown,
    box: { first: box.first, last: box.last },
    leftOut: leftOut.map(({ first, last }) => ({ first, last })),
    count,
    terms: parseSearchQuery(search),
    ...normalizePagination(params.get('page'), params.get('limit')),
  }
}
