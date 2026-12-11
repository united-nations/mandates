'use client'

import { useFilters } from '@/contexts/FilterContext'
import type { FilterParamKey } from '@/lib/filter-constants'
import { ChoicePicker } from './ChoicePicker'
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
          const value = (filters[s.key] as string | undefined) ?? ''
          return (
            <span key={s.key}>
              {s.word === ',' ? ', ' : ` ${s.word} `}
              <ChoicePicker
                label={s.label}
                any={s.any}
                value={value}
                groups={s.groups}
                onChange={(next) => setFilter(s.key, next)}
                display={
                  s.key === 'start_year' ? (year) => `since ${year}` : undefined
                }
              />
              {s.key === 'start_year' &&
                filters.end_year &&
                ` to ${filters.end_year}`}
            </span>
          )
        })}
    </p>
  )
}
