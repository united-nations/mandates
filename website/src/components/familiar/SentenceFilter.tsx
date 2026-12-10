'use client'

import { useFilters } from '@/contexts/FilterContext'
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
 * "Show [all] documents from [any body] for [any entity] about [any subject]
 * adopted [in any year]": a second way into the table's own filters. Every
 * choice writes the same URL key as the table's column filters, so the
 * sentence, the filter chips and the table never disagree.
 */
export function SentenceFilter({
  bodies,
  entities,
  subjects,
  years,
}: {
  bodies: SentenceOption[]
  entities: SentenceGroup[]
  subjects: SentenceGroup[]
  years: number[]
}) {
  const { filters, setFilter } = useFilters()
  const yearOptions = years.map((year) => ({
    value: String(year),
    label: `since ${year}`,
  }))
  const slots: Slot[] = [
    {
      word: '',
      key: 'cited',
      label: 'Cited in the budget or not',
      any: 'all',
      groups: [{ label: '', options: [{ value: '1', label: 'cited' }] }],
    },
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
  ]

  return (
    <p className={styles.sentence}>
      Show{' '}
      {slots.map((s) => {
        const value = (filters[s.key] as string | undefined) ?? ''
        const known = s.groups.some((g) =>
          g.options.some((o) => o.value === value)
        )
        return (
          <span key={s.key}>
            {s.word && `${s.word} `}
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
                  {s.key === 'start_year' ? `since ${value}` : value}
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
            </select>{' '}
            {s.key === 'cited' && 'documents '}
            {s.key === 'start_year' &&
              filters.end_year &&
              `to ${filters.end_year} `}
          </span>
        )
      })}
    </p>
  )
}
