'use client'

import { SearchInput } from '@/components/SearchInput'
import { SystemCategoryNavigation } from '@/components/SystemCategoryNavigation'
import { explainerTexts } from '@/lib/en_text_contents'
import { buildSystemEntityPresentation } from '@/lib/system-entity-presentation'
import {
  matchesSystemEntity,
  type SystemEntitySearchFields,
} from '@/lib/system-entity-search'
import { Fragment, useMemo, useRef, useState, type ReactNode } from 'react'

interface ResourceGroup {
  id: string
  title: string
  entities: (SystemEntitySearchFields & { card: ReactNode })[]
}

export function SystemResourcesExplorer({
  groups,
}: {
  groups: ResourceGroup[]
}) {
  const [query, setQuery] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)
  const clearSearch = () => {
    setQuery('')
    searchInput.current?.focus()
  }
  const text = explainerTexts.systemResources
  const filtered = useMemo(
    () =>
      groups
        .map((group) => ({
          ...group,
          entities: group.entities.filter((entity) =>
            matchesSystemEntity(entity, query)
          ),
        }))
        .filter((group) => group.entities.length),
    [groups, query]
  )
  const navigation = useMemo(
    () => filtered.map((group) => ({ id: group.id, label: group.title })),
    [filtered]
  )
  const searching = query.trim().length > 0
  const count = filtered.reduce(
    (total, group) => total + group.entities.length,
    0
  )
  return (
    <>
      <SystemCategoryNavigation items={navigation} />
      <div className="mx-auto max-w-6xl min-w-0 px-6 pt-5 pb-4 md:px-12 lg:px-16">
        <label htmlFor="system-entity-search" className="sr-only">
          {text.searchLabel}
        </label>
        <div className="max-w-xl min-w-0">
          <SearchInput
            id="system-entity-search"
            ref={searchInput}
            type="search"
            variant="border-bottom"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.searchPlaceholder}
            showClearButton
            onClear={clearSearch}
            className="min-w-0 [&::-webkit-search-cancel-button]:appearance-none"
          />
        </div>
        <p role="status" className="mt-2 text-sm text-muted-foreground">
          {searching ? `${count} ${text.matchingEntities}` : null}
        </p>
      </div>
      <div className="mx-auto max-w-6xl px-6 py-6 md:px-12 lg:px-16">
        {filtered.map((group) => (
          <section
            id={group.id}
            key={group.id}
            className="mb-12 scroll-mt-[var(--system-category-offset,10rem)]"
          >
            <h2 className="mb-6 border-b border-border pb-3 text-2xl font-semibold tracking-tight text-foreground">
              {group.title}
            </h2>
            <ul className="space-y-5">
              {buildSystemEntityPresentation(group.entities).map((entry) =>
                entry.kind === 'entity' ? (
                  <Fragment key={entry.entity.code}>
                    {entry.entity.card}
                  </Fragment>
                ) : (
                  <li
                    key="undp-associates"
                    className="min-w-0 border-l-2 border-un-blue/20 pl-3 sm:pl-5"
                  >
                    <ul className="space-y-5">
                      {entry.entities.map((entity) => (
                        <li key={entity.code} className="min-w-0">
                          <p className="mb-2 text-xs text-muted-foreground">
                            {entity.code === 'UNCDF'
                              ? text.undpRelationships.UNCDF
                              : text.undpRelationships.UNV}
                          </p>
                          <ul>{entity.card}</ul>
                        </li>
                      ))}
                    </ul>
                  </li>
                )
              )}
            </ul>
          </section>
        ))}
        {!count && (
          <div className="rounded-lg border border-border px-5 py-8 text-sm text-muted-foreground">
            <p>{text.noMatches}</p>
            <button
              type="button"
              onClick={clearSearch}
              className="mt-3 rounded-md px-3 py-2 text-un-blue-text hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {text.clearSearch}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
