'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import type { SuggestGroup } from '@/lib/suggest/search-index'

/** The search logic that the home field (MandateAutocomplete) and the
 * header dialog (HeaderSearch) share: the /api/suggest requests, the links
 * into the site's own pages, and the navigation. */

export type SuggestAnswer = {
  groups: SuggestGroup[]
  didYouMean: string | null
}

const DEBOUNCE_MS = 120

/** The id of the documents table on the home. */
export const TABLE_ANCHOR = 'mandates'

/** At least two characters that are not spaces. */
export const isSearchable = (query: string) =>
  query.replace(/\s/g, '').length >= 2

/**
 * Grouped suggestions for the query, from /api/suggest. The answers stay
 * for the life of the component, so typing back is instant. A failed
 * request shows as `failed` and in the console.
 */
export function useSuggestions(query: string) {
  const trimmed = query.trim()
  const searchable = isSearchable(trimmed)
  const [results, setResults] = useState<
    Record<string, SuggestAnswer | 'failed'>
  >({})

  useEffect(() => {
    if (!searchable || results[trimmed] !== undefined) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/suggest?${new URLSearchParams({ q: trimmed })}`,
          {
            signal: controller.signal,
          }
        )
        if (!response.ok)
          throw new Error(`Suggestions failed: HTTP ${response.status}`)
        const data = (await response.json()) as SuggestAnswer
        setResults((all) => ({
          ...all,
          [trimmed]: {
            groups: data.groups,
            didYouMean: data.didYouMean ?? null,
          },
        }))
      } catch (error) {
        if (controller.signal.aborted) return
        console.error(error)
        setResults((all) => ({ ...all, [trimmed]: 'failed' }))
      }
    }, DEBOUNCE_MS)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [trimmed, searchable, results])

  const answer = searchable ? results[trimmed] : undefined
  return {
    trimmed,
    searchable,
    loading: searchable && answer === undefined,
    failed: answer === 'failed',
    groups: answer && answer !== 'failed' ? answer.groups : [],
    didYouMean: answer && answer !== 'failed' ? answer.didYouMean : null,
  }
}

/** The full keyword search: the documents table of the home, or the
 * "Search first" prototype when there is no anchor. */
export function fullSearchHref(words: string, anchor?: string) {
  return anchor
    ? `/secretariat?${new URLSearchParams({ keyword: words })}#${anchor}`
    : `/secretariat?${new URLSearchParams({ view: 'search', keyword: words })}`
}

/** On the site's own pages, entities and the smaller bodies filter the
 * documents table (the four main bodies open their agenda page, see
 * bodyHref), and the groups use the site's own words. */
const ON_PAGE: Partial<
  Record<
    SuggestGroup['id'],
    { label: string; key: string; code: (url: URL) => string | null }
  >
> = {
  body: {
    label: 'Mandating bodies',
    key: 'organ',
    code: (url) =>
      url.pathname === '/secretariat' ? url.searchParams.get('organ') : null,
  },
  office: {
    label: 'Entities',
    key: 'entity',
    code: (url) =>
      url.pathname === '/programme' ? url.searchParams.get('entity') : null,
  },
}

/** Agenda items open the site's agenda page (with "Related items"), not
 * the prototype body page. */
function agendaOnPage(href: string) {
  const url = new URL(href, 'https://local.invalid')
  if (!url.pathname.startsWith('/bodies/')) return href
  const body = decodeURIComponent(url.pathname.slice('/bodies/'.length))
  const session = url.searchParams.get('session')
  return `/secretariat/agenda-items?${new URLSearchParams({
    agenda_body: body,
    ...(session ? { agenda_session: session } : {}),
  })}`
}

/** Landing D: each thing opens its own page. An entity opens its entity
 * page and an agenda item its body page (as the suggestions give them);
 * one of the four main bodies opens its body page, not the agenda view. */
function toOwnPage(group: SuggestGroup): SuggestGroup {
  if (group.id !== 'body') return group
  return {
    ...group,
    items: group.items.map((item) => {
      const url = new URL(item.href, 'https://local.invalid')
      const body = url.searchParams.get('agenda_body')
      return url.pathname === '/secretariat/agenda-items' && body
        ? { ...item, href: `/bodies/${encodeURIComponent(body)}` }
        : item
    }),
  }
}

/** A suggestion group with links into the site's own pages. With
 * `ownPages` (Landing D), entities, bodies and agenda items open their
 * own page, not a filtered table. */
export function onSitePages(
  group: SuggestGroup,
  anchor: string,
  ownPages = false
): SuggestGroup {
  if (ownPages) return toOwnPage(group)
  if (group.id === 'agenda')
    return {
      ...group,
      items: group.items.map((item) => ({
        ...item,
        href: agendaOnPage(item.href),
      })),
    }
  const rule = ON_PAGE[group.id]
  if (!rule) return group
  return {
    ...group,
    label: rule.label,
    items: group.items.map((item) => {
      const code = rule.code(new URL(item.href, 'https://local.invalid'))
      return code
        ? {
            ...item,
            href: `/secretariat?${new URLSearchParams({ [rule.key]: code })}#${anchor}`,
          }
        : item
    }),
  }
}

/** Opens a suggestion. With an anchor, a link into the "Current" explorer
 * (subjects) filters the table of the home instead of switching versions. */
export function useOpenSuggestion(anchor?: string) {
  const router = useRouter()
  return useCallback(
    (href: string) => {
      if (anchor && href.startsWith('/secretariat?')) {
        const url = new URL(href, window.location.origin)
        if (url.searchParams.get('view') === 'current') {
          url.searchParams.delete('view')
          router.push(`/secretariat?${url.searchParams}#${anchor}`)
          return
        }
      }
      router.push(href)
    },
    [router, anchor]
  )
}
