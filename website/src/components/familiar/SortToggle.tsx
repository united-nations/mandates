'use client'

import { useFilters } from '@/contexts/FilterContext'
import { positiveTerms } from '@/lib/search-query'
import styles from './familiar.module.css'

/** The orders most readers want, above the table. Without a search, "Most
 * cited" is the table's default (no `sort_by`); with a search, the default
 * is the best match, and "Most cited" is written out. The column headers
 * still offer the other orders. */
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
      title: 'Documents cited by the most entities first',
    },
    {
      value: 'year_desc',
      label: 'Most recent',
      title: 'Newest documents first',
    },
  ]
  const isActive = (order: Order) =>
    current === order.value ||
    (!ranked &&
      order.label === 'Most cited' &&
      current === 'citing_entities_desc')
  return (
    <div className={styles.sort}>
      <span>Order:</span>
      <span
        role="group"
        aria-label="Order of the documents"
        className="contents"
      >
        {orders.map((order) => (
          <button
            key={order.label}
            type="button"
            title={order.title}
            aria-pressed={isActive(order)}
            onClick={() => setFilter('sort_by', order.value)}
          >
            {order.label}
          </button>
        ))}
      </span>
    </div>
  )
}
