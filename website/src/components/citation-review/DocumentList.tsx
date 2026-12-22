import type { ReactNode } from 'react'
import { Card } from '@/components/citation-review/Card'
import { DocumentListControls } from '@/components/citation-review/DocumentListControls'
import { DocumentSymbol } from '@/components/DocumentSymbol'
import { PaginationControls } from '@/components/PaginationControls'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCount } from '@/lib/citation-review/chart'
import { documentList as text } from '@/lib/citation-review/content'
import {
  pageOfDocuments,
  type ListQuery,
  type ReviewDocument,
  type ReviewList,
} from '@/lib/citation-review/documents'
import { getReviewDocuments } from '@/lib/data/citation-review'
import { getOrganMap } from '@/lib/data/organs'
import { mandatePath } from '@/lib/seo'
import { typography } from '@/lib/typography'
import { cn } from '@/lib/utils'
import type { Organ } from '@/types'

const ABSENT = '–'

interface Column {
  heading: string
  /** Names the value where there is no column heading above it. */
  label?: string
  className?: string
  descending?: boolean
  value: (document: ReviewDocument) => ReactNode
}

function laterCited({ symbol, laterCited: key }: ReviewDocument) {
  if (!key || !(key in text.laterCited))
    throw new Error(`Citation review: ${symbol} has an unknown value: ${key}`)
  return text.laterCited[key as keyof typeof text.laterCited]
}

const citing2026: Column = {
  heading: text.columns.citing2026,
  label: text.labels.citing2026,
  className: 'w-36 text-right tabular-nums',
  descending: true,
  value: (document) => formatCount(document.citing2026),
}

/** The columns each list has beside the document's own. */
const COUNT_COLUMNS: Record<ReviewList, Column[]> = {
  absent: [
    citing2026,
    {
      heading: text.columns.laterCited,
      label: text.labels.laterCited,
      className: 'w-28',
      value: laterCited,
    },
  ],
  fewer: [
    citing2026,
    {
      heading: text.columns.citing2027,
      label: text.labels.citing2027,
      className: 'w-36 text-right tabular-nums',
      value: ({ symbol, citing2027 }) => {
        if (typeof citing2027 !== 'number')
          throw new Error(`Citation review: ${symbol} has no 2027 count`)
        return formatCount(citing2027)
      },
    },
  ],
}

export async function DocumentList({
  snapshotId,
  query,
}: {
  snapshotId: string
  query: ListQuery
}) {
  const [absent, fewer, organs] = await Promise.all([
    getReviewDocuments(snapshotId, 'absent'),
    getReviewDocuments(snapshotId, 'fewer'),
    getOrganMap(),
  ])
  const lists = { absent, fewer }
  const { documents, total, currentPage, totalPages } = pageOfDocuments(
    lists[query.list],
    query
  )
  const option = (list: ReviewList) => ({
    value: list,
    label: `${text.lists[list]} (${formatCount(lists[list].length)})`,
  })
  const view = {
    caption: text.lists[query.list],
    documents,
    organs,
    counts: COUNT_COLUMNS[query.list],
  }

  return (
    <Card title={text.title} line={text.line} info={text.info}>
      <DocumentListControls
        label={text.listLabel}
        options={[option('absent'), option('fewer')]}
        list={query.list}
        searchLabel={text.search}
        symbol={query.symbol}
      />
      <div className="border-y border-border lg:overflow-hidden lg:rounded-lg lg:border-x">
        {documents.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            {text.noResults}
          </p>
        ) : (
          <>
            <WideList {...view} />
            <NarrowList {...view} />
          </>
        )}
      </div>
      <p
        role="status"
        className={
          totalPages > 1 || total === 0 ? 'sr-only' : `mt-3 ${typography.meta}`
        }
      >
        {text.results(total, currentPage, totalPages)}
      </p>
      <PaginationControls
        className="mt-3"
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={total}
        pageSize={query.limit}
      />
    </Card>
  )
}

interface ViewProps {
  caption: string
  documents: ReviewDocument[]
  organs: Map<string, Organ>
  counts: Column[]
}

const bodyName = (body: string, organs: ViewProps['organs']) =>
  organs.get(body)?.long ?? body

function SymbolLink({ symbol }: { symbol: string }) {
  return (
    <DocumentSymbol href={mandatePath(symbol)} className="wrap-anywhere">
      {symbol}
    </DocumentSymbol>
  )
}

const HEADING = `h-auto px-3 py-2 align-bottom ${typography.tableHeader}`

function WideList({ caption, documents, organs, counts }: ViewProps) {
  const columns: Column[] = [
    { heading: text.columns.title, value: ({ title }) => title ?? ABSENT },
    {
      heading: text.columns.body,
      className: 'w-36',
      value: ({ body }) => (body ? bodyName(body, organs) : ABSENT),
    },
    {
      heading: text.columns.year,
      className: 'w-16 tabular-nums',
      value: ({ year }) => year ?? ABSENT,
    },
    ...counts,
  ]
  return (
    <div className="hidden lg:block">
      <Table className="table-fixed">
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow className="bg-muted hover:bg-muted">
            <TableHead scope="col" className={cn(HEADING, 'w-40')}>
              {text.columns.symbol}
            </TableHead>
            {columns.map(({ heading, className, descending }) => (
              <TableHead
                key={heading}
                scope="col"
                aria-sort={descending ? 'descending' : undefined}
                className={cn(HEADING, className)}
              >
                {heading}
                {descending && <span aria-hidden>{'\u00a0↓'}</span>}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <TableRow key={document.symbol}>
              <TableHead scope="row" className="h-auto px-3 py-2 align-top">
                <SymbolLink symbol={document.symbol} />
              </TableHead>
              {columns.map(({ heading, className, value }) => (
                <TableCell
                  key={heading}
                  className={cn('px-3 py-2 align-top', className)}
                >
                  {value(document)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function NarrowList({ documents, organs, counts }: ViewProps) {
  return (
    <ul className="divide-y divide-border lg:hidden">
      {documents.map((document) => (
        <li key={document.symbol} className="space-y-0.5 py-2.5 text-sm">
          <SymbolLink symbol={document.symbol} />
          <p>{document.title ?? ABSENT}</p>
          {(document.body || document.year) && (
            <p className="text-muted-foreground">
              {[document.body && bodyName(document.body, organs), document.year]
                .filter(Boolean)
                .join(' · ')}
            </p>
          )}
          {counts.map(({ label, value }) => (
            <p key={label} className="text-muted-foreground">
              {label}:{' '}
              <span className="text-foreground">{value(document)}</span>
            </p>
          ))}
        </li>
      ))}
    </ul>
  )
}
