import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

/** A short list of rows in the look of the documents table: a header row
 * on a muted ground, hairlines, figures right-aligned. */
export function Rows({
  label,
  columns = [],
  children,
}: {
  label: string
  columns?: string[]
  children: ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <div
        aria-hidden
        className="flex h-10 items-center gap-4 border-b bg-muted px-3 text-sm font-medium text-muted-foreground"
      >
        <span className="flex-1">{label}</span>
        {columns.map((column) => (
          <span key={column} className="w-24 text-right">
            {column}
          </span>
        ))}
        <span className="w-4" />
      </div>
      <ul aria-label={label}>{children}</ul>
    </div>
  )
}

export function Row({
  href,
  lead,
  title,
  sub,
  figures = [],
}: {
  href: string
  lead?: ReactNode
  title: string
  sub?: string
  figures?: { value: string; label: string }[]
}) {
  return (
    <li className="border-b last:border-b-0">
      <Link
        href={href}
        className="group flex min-h-10 items-center gap-4 px-3 py-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-un-blue"
      >
        {lead && <span className="flex shrink-0 items-center">{lead}</span>}
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-foreground">{title}</span>
          {sub && (
            <span className="mt-0.5 block truncate text-muted-foreground">
              {sub}
            </span>
          )}
        </span>
        {figures.map((figure) => (
          <span key={figure.label} className="w-24 text-right tabular-nums">
            {figure.value}
            <span className="sr-only"> {figure.label}</span>
          </span>
        ))}
        <ChevronRight
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground"
        />
      </Link>
    </li>
  )
}
