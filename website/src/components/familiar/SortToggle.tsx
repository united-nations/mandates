'use client'

import { useFilters } from '@/contexts/FilterContext'
import { positiveTerms } from '@/lib/search-query'
import styles from './familiar.module.css'

/** The two orders most readers want, above the table. "Most cited" is the
 * table's default (no `sort_by`); the column headers still offer the rest. */
const SORTS = [
  {
    value: undefined,
    label: 'Most cited',
    title: 'Documents cited by the most entities first',
  },
  { value: 'year_desc', label: 'Most recent', title: 'Newest documents first' },
] as const

export function SortToggle() {
  const { filters, setFilter } = useFilters()
  const ranked = !!filters.keyword && positiveTerms(filters.keyword).length > 0
  const current = filters.sort_by
  return (
    <div className={styles.sort}>
      <span>Order:</span>
      <span
        role="group"
        aria-label="Order of the documents"
        className="contents"
      >
        {SORTS.map((sort) => {
          const active =
            sort.value === undefined
              ? current === 'citing_entities_desc' || (!current && !ranked)
              : current === sort.value
          return (
            <button
              key={sort.label}
              type="button"
              title={sort.title}
              aria-pressed={active}
              // Under a keyword no sort_by means "best match", so "Most
              // cited" has to be written out there.
              onClick={() =>
                setFilter(
                  'sort_by',
                  sort.value ?? (ranked ? 'citing_entities_desc' : undefined)
                )
              }
            >
              {sort.label}
            </button>
          )
        })}
      </span>
      {ranked && !current && <span>best matches first</span>}
    </div>
  )
}
