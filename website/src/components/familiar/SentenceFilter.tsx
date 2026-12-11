'use client'

import { useFilters } from '@/contexts/FilterContext'
import { positiveTerms } from '@/lib/search-query'
import type { FilterParamKey } from '@/lib/filter-constants'
import styles from './familiar.module.css'

export type SentenceOption = { value: string; label: string }
export type SentenceGroup = { label: string; options: SentenceOption[] }

type Slot = {
  word: string
  key: FilterParamKey
  label: string
  any: string
  groups: SentenceGroup[]
}

/**
 * "Show documents from [any body] for [any entity] about [any subject]
 * adopted [in any year], [cited or not], [most cited first]": a second way
 * into the table's own filters and order. Every choice writes the same URL
 * key as the table's column filters and headers, so the sentence, the
 * filter chips and the table never disagree.
 */
export function SentenceFilter({
  bodies,
  entities,
  subjects,
  years,
  citedLabel,
}: {
  bodies: SentenceOption[]
  entities: SentenceGroup[]
  subjects: SentenceGroup[]
  years: number[]
  /** "cited in the budget for 2027". */
  citedLabel: string
}) {
  const { filters, setFilter } = useFilters()
  // With a search the default order is the best match; without, the most
  // cited (the table's default, no `sort_by`).
  const ranked = !!filters.keyword && positiveTerms(filters.keyword).length > 0
  const orders: SentenceOption[] = ranked
    ? [
        { value: 'citing_entities_desc', label: 'most cited first' },
        { value: 'year_desc', label: 'newest first' },
      ]
    : [{ value: 'year_desc', label: 'newest first' }]
  const yearOptions = years.map((year) => ({
    value: String(year),
    label: `since ${year}`,
  }))
  const slots: Slot[] = [
    {
      word: 'from',
      key: 'organ',
      label: 'Mandating body',
      any: 'any body',
      groups: [{ label: '', options: bodies }],
    },
    {
      word: 'for',
      key: 'entity',
      label: 'Entity',
      any: 'any entity',
      groups: entities,
    },
    {
      word: 'about',
      key: 'subject_domain',
      label: 'Subject',
      any: 'any subject',
      groups: subjects,
    },
    {
      word: 'adopted',
      key: 'start_year',
      label: 'Adopted since',
      any: 'in any year',
      groups: [{ label: '', options: yearOptions }],
    },
    {
      word: ',',
      key: 'cited',
      label: 'Cited in the budget or not',
      any: 'cited or not',
      groups: [{ label: '', options: [{ value: '1', label: citedLabel }] }],
    },
    {
      word: ',',
      key: 'sort_by',
      label: 'Order',
      any: ranked ? 'best match first' : 'most cited first',
      groups: [{ label: '', options: orders }],
    },
  ]

  return (
    <p
      role="group"
      aria-label="Filter the documents"
      className={styles.sentence}
    >
      Show documents
      {slots
        // A document with a citing entity is cited: no choice to make.
        .filter((s) => !(s.key === 'cited' && filters.entity))
        .map((s) => {
          const raw = (filters[s.key] as string | undefined) ?? ''
          // Without a search, "most cited" is the default order: a sort
          // left over from a cleared search reads as no choice.
          const value =
            s.key === 'sort_by' && !ranked && raw === 'citing_entities_desc'
              ? ''
              : raw
          const known = s.groups.some((g) =>
            g.options.some((o) => o.value === value)
          )
          return (
            <span key={s.key}>
              {s.word === ',' ? ', ' : ` ${s.word} `}
              <select
                aria-label={s.label}
                value={value}
                onChange={(event) =>
                  setFilter(s.key, event.target.value || undefined)
                }
                data-chosen={value ? '' : undefined}
              >
                <option value="">{s.any}</option>
                {/* A value set elsewhere (a column filter, a link) that is not
                  in the list still shows as chosen. */}
                {value && !known && (
                  <option value={value}>
                    {s.key === 'start_year'
                      ? `since ${value}`
                      : s.key === 'sort_by'
                        ? value === 'citing_entities_desc'
                          ? 'most cited first'
                          : 'in the order of a column'
                        : value}
                  </option>
                )}
                {s.groups.map((group) =>
                  group.label ? (
                    <optgroup key={group.label} label={group.label}>
                      {group.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </optgroup>
                  ) : (
                    group.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))
                  )
                )}
              </select>
              {s.key === 'start_year' &&
                filters.end_year &&
                ` to ${filters.end_year}`}
            </span>
          )
        })}
    </p>
  )
}
