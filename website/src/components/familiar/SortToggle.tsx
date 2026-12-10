'use client'

import { useFilters } from '@/contexts/FilterContext'
import { positiveTerms } from '@/lib/search-query'
import { cn } from '@/lib/utils'

/** The two orders most readers want, above the table. "Most cited" is the
 * table's default (no `sort_by`); the column headers still offer the rest. */
const SORTS = [
  { value: undefined, label: 'Most cited', title: 'Documents cited by the most entities first' },
  { value: 'year_desc', label: 'Most recent', title: 'Newest documents first' },
] as const

export function SortToggle() {
  const { filters, setFilter } = useFilters()
  const ranked = !!filters.keyword && positiveTerms(filters.keyword).length > 0
  const current = filters.sort_by
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="text-muted-foreground">Sort by</span>
      <div role="group" aria-label="Sort the documents" className="inline-flex rounded-md border">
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
              className={cn(
                'px-3 py-1 first:rounded-l-md last:rounded-r-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-foreground hover:bg-accent'
              )}
            >
              {sort.label}
            </button>
          )
        })}
      </div>
      {ranked && !current && (
        <span className="text-muted-foreground">
          Best matches for your search first
        </span>
      )}
    </div>
  )
}
