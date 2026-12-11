'use client'

import { useFilters } from '@/contexts/FilterContext'
import { positiveTerms } from '@/lib/search-query'

/** The orders most readers want, as a segmented control on the row under
 * the filter sentence: every choice visible. Without a search, "Most cited"
 * is the table's default (no `sort_by`); with a search, the default is the
 * best match, and "Most cited" is written out. The column headers still
 * offer the other orders. */
type Order = { value: string | undefined; label: string; title: string }

export function SortToggle() {
  const { filters, setFilter } = useFilters()
  const ranked = !!filters.keyword && positiveTerms(filters.keyword).length > 0
  const current = filters.sort_by
  const orders: Order[] = [
    ...(ranked
      ? [
          {
            value: undefined,
            label: 'Best match',
            title: 'Best matches for the search first',
          },
        ]
      : []),
    {
      value: ranked ? 'citing_entities_desc' : undefined,
      label: 'Most cited',
      title: ranked
        ? 'Best matches first, then documents cited by the most entities'
        : 'Documents cited by the most entities first',
    },
    {
      value: 'year_desc',
      label: 'Newest first',
      title: 'Newest documents first',
    },
  ]
  const isActive = (order: Order) =>
    current === order.value ||
    (!ranked &&
      order.label === 'Most cited' &&
      current === 'citing_entities_desc')
  return (
    <div
      role="group"
      aria-label="Order of the documents"
      className="inline-flex h-8 items-center rounded-full border p-0.5 text-sm"
    >
      {orders.map((order) => (
        <button
          key={order.label}
          type="button"
          title={order.title}
          aria-pressed={isActive(order)}
          onClick={() => setFilter('sort_by', order.value)}
          className="h-full cursor-pointer rounded-full px-3 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-un-blue aria-pressed:bg-un-blue-surface aria-pressed:font-semibold aria-pressed:text-un-blue-text"
        >
          {order.label}
        </button>
      ))}
    </div>
  )
}
