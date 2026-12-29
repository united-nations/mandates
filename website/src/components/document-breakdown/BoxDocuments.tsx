'use client'

import { SearchInput } from '@un-eosg/ui/components/search-input'
import { useEffect, useRef, useState } from 'react'
import { useBoxDocuments } from '@/components/document-breakdown/use-box-documents'
import { DocumentSymbol } from '@/components/DocumentSymbol'
import { PaginationControls } from '@/components/PaginationControls'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { MAX_SEARCH_LENGTH } from '@/lib/document-breakdown/address'
import type {
  BreakdownDocument,
  ListQuery,
} from '@/lib/document-breakdown/list-request'
import { page as words } from '@/lib/document-breakdown/words'
import { mandatePath } from '@/lib/seo'
import { typography } from '@/lib/typography'
import { cn } from '@/lib/utils'

const TYPING_PAUSE_MS = 300
const HEADING = `h-auto px-3 py-2 ${typography.tableHeader}`

export function BoxDocuments({
  caption,
  query,
  onSearch,
  onPage,
  onLimit,
}: {
  caption: string
  query: ListQuery
  onSearch: (search: string) => void
  onPage: (page: number) => void
  onLimit: (limit: number) => void
}) {
  const { page, isPending, retry } = useBoxDocuments(query)
  return (
    <div>
      <DocumentSearch search={query.search} onSearch={onSearch} />
      <div
        aria-busy={isPending}
        className={cn(
          'min-h-40 border-y border-border transition-opacity duration-150 lg:overflow-hidden lg:rounded-lg lg:border-x',
          isPending && page && 'opacity-50'
        )}
      >
        {page && page.documents.length > 0 ? (
          <>
            <WideList caption={caption} documents={page.documents} />
            <NarrowList documents={page.documents} />
          </>
        ) : (
          <div
            role="status"
            className="px-3 py-8 text-center text-sm text-muted-foreground"
          >
            {isPending ? words.loading : page ? words.noResults : words.failed}
            {!isPending && !page && (
              <Button
                variant="outline"
                size="sm"
                className="ml-3"
                onClick={retry}
              >
                {words.retry}
              </Button>
            )}
          </div>
        )}
      </div>
      {page && page.total > 0 && (
        <>
          <p
            role="status"
            className={
              page.totalPages > 1 ? 'sr-only' : `mt-3 ${typography.meta}`
            }
          >
            {page.total.toLocaleString('en-GB')}{' '}
            {page.total === 1 ? 'document' : 'documents'}
          </p>
          <PaginationControls
            className="mt-3"
            currentPage={page.currentPage}
            totalPages={page.totalPages}
            totalItems={page.total}
            pageSize={query.limit}
            onPageChange={onPage}
            onPageSizeChange={onLimit}
          />
        </>
      )}
    </div>
  )
}

function DocumentSearch({
  search,
  onSearch,
}: {
  search: string
  onSearch: (search: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  const latestSearch = useRef(onSearch)
  const [typed, setTyped] = useState<string>()

  useEffect(() => {
    latestSearch.current = onSearch
  }, [onSearch])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const find = (value: string) => {
    window.clearTimeout(timer.current)
    setTyped(undefined)
    latestSearch.current(value)
  }
  return (
    <div className="mt-1 mb-3 w-full sm:ml-auto sm:w-76">
      <SearchInput
        ref={inputRef}
        aria-label={words.search}
        placeholder={words.search}
        className="focus-visible:ring-2 focus-visible:ring-un-blue"
        maxLength={MAX_SEARCH_LENGTH}
        value={typed ?? search}
        onChange={({ target: { value } }) => {
          setTyped(value)
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => find(value), TYPING_PAUSE_MS)
        }}
        showClear
        onClear={() => {
          find('')
          inputRef.current?.focus()
        }}
      />
    </div>
  )
}

function SymbolLink({ symbol, displayedSymbol }: BreakdownDocument) {
  return (
    <DocumentSymbol href={mandatePath(symbol)} className="wrap-anywhere">
      {displayedSymbol}
    </DocumentSymbol>
  )
}

function WideList({
  caption,
  documents,
}: {
  caption: string
  documents: BreakdownDocument[]
}) {
  return (
    <div className="hidden lg:block">
      <Table className="table-fixed">
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow className="bg-muted hover:bg-muted">
            <TableHead scope="col" className={cn(HEADING, 'w-48')}>
              {words.columns.symbol}
            </TableHead>
            <TableHead scope="col" className={HEADING}>
              {words.columns.title}
            </TableHead>
            <TableHead scope="col" className={cn(HEADING, 'w-56')}>
              {words.columns.body}
            </TableHead>
            <TableHead scope="col" className={cn(HEADING, 'w-28')}>
              {words.columns.year}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documents.map((document) => (
            <TableRow key={document.symbol}>
              <TableHead scope="row" className="h-auto px-3 py-2 align-top">
                <SymbolLink {...document} />
              </TableHead>
              <TableCell className="px-3 py-2 align-top">
                {document.title ?? words.missingTitle}
              </TableCell>
              <TableCell className="px-3 py-2 align-top">
                {document.body ?? words.missingBodyOrYear}
              </TableCell>
              <TableCell className="px-3 py-2 align-top tabular-nums">
                {document.year ?? words.missingBodyOrYear}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

function NarrowList({ documents }: { documents: BreakdownDocument[] }) {
  return (
    <ul className="divide-y divide-border lg:hidden">
      {documents.map((document) => (
        <li key={document.symbol} className="space-y-0.5 py-2.5 text-sm">
          <SymbolLink {...document} />
          <p>{document.title ?? words.missingTitle}</p>
          <p className="text-muted-foreground">
            {[document.body, document.year].filter(Boolean).join(' · ') ||
              words.missingBodyOrYear}
          </p>
        </li>
      ))}
    </ul>
  )
}
