'use client'

import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Src } from '@/components/look/SourceOverlay'
import type { SuggestGroup } from '@/lib/suggest/search-index'
import styles from './autocomplete.module.css'

type Option = { id: string; label: string; sub: string; href: string; exact?: boolean }
type Answer = { groups: SuggestGroup[]; didYouMean: string | null }

const DEBOUNCE_MS = 120

/** Where Enter goes when no suggestion is chosen: the full search. */
const searchHref = (query: string) =>
  `/secretariat?${new URLSearchParams({ view: 'search', keyword: query })}`

/** On a page that holds the table (the "Familiar" home), bodies and
 * entities filter that table instead of opening their prototype pages, and
 * the groups use the site's own words. */
const ON_PAGE: Partial<
  Record<SuggestGroup['id'], { label: string; key: string; code: (url: URL) => string | null }>
> = {
  body: {
    label: 'Mandating bodies',
    key: 'organ',
    code: (url) =>
      url.pathname.startsWith('/bodies/')
        ? decodeURIComponent(url.pathname.slice('/bodies/'.length))
        : url.searchParams.get('organ'),
  },
  office: {
    label: 'Entities',
    key: 'entity',
    code: (url) => (url.pathname === '/programme' ? url.searchParams.get('entity') : null),
  },
}

/** Agenda items open the site's agenda page (with "Related items"), not
 * the prototype body page. */
function agendaOnPage(href: string) {
  const url = new URL(href, 'https://local.invalid')
  if (!url.pathname.startsWith('/bodies/')) return href
  const body = decodeURIComponent(url.pathname.slice('/bodies/'.length))
  const session = url.searchParams.get('session')
  return `/secretariat/agenda-items?${new URLSearchParams({ agenda_body: body, ...(session ? { agenda_session: session } : {}) })}`
}
function onPage(group: SuggestGroup, anchor: string): SuggestGroup {
  if (group.id === 'agenda')
    return { ...group, items: group.items.map((item) => ({ ...item, href: agendaOnPage(item.href) })) }
  const rule = ON_PAGE[group.id]
  if (!rule) return group
  return {
    ...group,
    label: rule.label,
    items: group.items.map((item) => {
      const code = rule.code(new URL(item.href, 'https://local.invalid'))
      return code
        ? { ...item, href: `/secretariat?${new URLSearchParams({ [rule.key]: code })}#${anchor}` }
        : item
    }),
  }
}

/**
 * The search of the home: an ARIA 1.2 combobox with a grouped listbox.
 * Up/Down move through the suggestions, Enter opens the active one (or the
 * full search), Escape closes the list, then clears the field.
 */
export function MandateAutocomplete({
  examples,
  plain = false,
  searchAnchor,
}: {
  /** Example queries under the field, each fills it in. */
  examples: { query: string; label: string }[]
  /** The site's own field style (the "Familiar" home), with no visible
   * label: the page heading says what the field is for. */
  plain?: boolean
  /** The id of the table on the same page: "search all" then fills the
   * table's keyword and scrolls there, and links into the "Current"
   * explorer stay on this page. Without it, the "Search first" version. */
  searchAnchor?: string
}) {
  const router = useRouter()
  const inputId = useId()
  const listId = useId()
  const hintId = useId()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  // Answers by query; 'failed' when the request failed. Kept for the
  // session, so typing back is instant.
  const [results, setResults] = useState<Record<string, Answer | 'failed'>>({})
  const input = useRef<HTMLInputElement>(null)

  const fullSearch = useCallback(
    (words: string) =>
      searchAnchor
        ? `/secretariat?${new URLSearchParams({ keyword: words })}#${searchAnchor}`
        : searchHref(words),
    [searchAnchor]
  )
  const trimmed = query.trim()
  const searchable = trimmed.replace(/\s/g, '').length >= 2
  const answer = searchable ? results[trimmed] : undefined
  const failed = answer === 'failed'
  const groups = answer && answer !== 'failed' ? answer.groups : []
  const shown = searchAnchor ? groups.map((g) => onPage(g, searchAnchor)) : groups
  const didYouMean = answer && answer !== 'failed' ? answer.didYouMean : null
  const loading = searchable && answer === undefined
  // The last option is always "search all documents" for the words.
  const options: Option[] = [
    ...shown.flatMap((group) => group.items),
    ...(trimmed
      ? [
          {
            id: 'search-all',
            label: `Search all documents for “${trimmed}”`,
            sub: 'Full search with filters',
            href: fullSearch(trimmed),
          },
        ]
      : []),
  ]
  const optionId = (index: number) => `${listId}-o${index}`
  // Index of the first option of each group.
  const starts = groups.reduce<number[]>(
    (list, group, i) => [...list, i === 0 ? 0 : list[i - 1] + groups[i - 1].items.length],
    []
  )

  useEffect(() => {
    if (!searchable || results[trimmed] !== undefined) return
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/suggest?${new URLSearchParams({ q: trimmed })}`,
          { signal: controller.signal }
        )
        if (!response.ok)
          throw new Error(`Suggestions failed: HTTP ${response.status}`)
        const data = (await response.json()) as Answer
        setResults((all) => ({ ...all, [trimmed]: { groups: data.groups, didYouMean: data.didYouMean ?? null } }))
      } catch (error) {
        if (controller.signal.aborted) return
        // Visible in the list and in the console; the field still works
        // as a plain search.
        console.error(error)
        setResults((all) => ({ ...all, [trimmed]: 'failed' }))
      }
    }, DEBOUNCE_MS)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [trimmed, searchable, results])

  const go = useCallback(
    (href: string) => {
      setOpen(false)
      // On a page with the table, a link into the "Current" explorer
      // (subjects) filters that table instead of switching versions.
      if (searchAnchor && href.startsWith('/secretariat?')) {
        const url = new URL(href, window.location.origin)
        if (url.searchParams.get('view') === 'current') {
          url.searchParams.delete('view')
          router.push(`/secretariat?${url.searchParams}#${searchAnchor}`)
          return
        }
      }
      router.push(href)
    },
    [router, searchAnchor]
  )

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setOpen(true)
        setActive((index) => (index + 1 >= options.length ? 0 : index + 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setOpen(true)
        setActive((index) => (index <= 0 ? options.length - 1 : index - 1))
        break
      case 'Enter':
        event.preventDefault()
        if (open && active >= 0 && options[active]) go(options[active].href)
        // The query is a body or office code ("DESA"): open its page.
        else if (options[0]?.exact) go(options[0].href)
        else if (trimmed) go(fullSearch(trimmed))
        break
      case 'Escape':
        if (open && options.length) {
          event.preventDefault()
          setOpen(false)
          setActive(-1)
        } else if (query) {
          event.preventDefault()
          setQuery('')
        }
        break
      case 'Home':
      case 'End':
        // Keep the text cursor keys for the field itself.
        setActive(-1)
        break
    }
  }

  // Keep the active option in view while moving with the keys.
  useEffect(() => {
    if (active < 0) return
    document
      .getElementById(optionId(active))
      ?.scrollIntoView({ block: 'nearest' })
    // optionId depends only on listId, which is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  const expanded = open && trimmed.length > 0 && options.length > 0
  const count = groups.reduce((sum, group) => sum + group.items.length, 0)

  return (
    <div className={styles.root} data-plain={plain || undefined}>
      <form
        role="search"
        aria-label="Mandates"
        action="/secretariat"
        method="get"
        onSubmit={(event) => {
          event.preventDefault()
          if (trimmed) go(fullSearch(trimmed))
        }}
      >
        <label
          htmlFor={inputId}
          className={plain ? 'sr-only' : styles.label}
        >
          <Src kind="agent" from="QuestionsView hero (draft copy)">
            Search by symbol, title, mandating body, entity, subject or agenda item
          </Src>
        </label>
        <div className={styles.field} data-open={expanded || undefined}>
          <Search aria-hidden className={styles.icon} />
          <input
            ref={input}
            id={inputId}
            type="text"
            name="keyword"
            role="combobox"
            aria-expanded={expanded}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-describedby={hintId}
            aria-activedescendant={
              expanded && active >= 0 ? optionId(active) : undefined
            }
            autoComplete="off"
            spellCheck={false}
            placeholder={plain ? 'For example: A/RES/79/1, climate, Haiti, DESA' : 'A/RES/79/1, climate, Haiti, Security Council …'}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setOpen(true)
              setActive(-1)
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
          />
          {loading && <span className={styles.spinner} aria-hidden />}
          {!searchAnchor && <input type="hidden" name="view" value="search" />}
        </div>
        <p id={hintId} className="sr-only">
          Type at least two characters. Use the up and down arrow keys to move
          through the suggestions and Enter to open one.
        </p>
        <div
          id={listId}
          role="listbox"
          aria-label="Suggestions"
          className={styles.panel}
          hidden={!expanded}
        >
          {didYouMean && (
            <p className={styles.didYouMean} role="presentation">
              No match for “{trimmed}”. Did you mean{' '}
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setQuery(didYouMean)
                  setActive(-1)
                  input.current?.focus()
                }}
              >
                {didYouMean}
              </button>
              ? Showing results for it.
            </p>
          )}
          {failed && (
            <p className={styles.error} role="presentation">
              Suggestions are not available. Press Enter to search.
            </p>
          )}
          {shown.map((group, groupIndex) => (
            <div
              key={group.id}
              role="group"
              aria-labelledby={`${listId}-${group.id}`}
              className={styles.group}
            >
              <div
                id={`${listId}-${group.id}`}
                role="presentation"
                className={styles.groupLabel}
              >
                {group.label}
              </div>
              {group.items.map((item, itemIndex) => {
                const at = starts[groupIndex] + itemIndex
                return (
                  <div
                    key={item.id}
                    id={optionId(at)}
                    role="option"
                    aria-selected={active === at}
                    className={styles.option}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActive(at)}
                    onClick={() => go(item.href)}
                  >
                    <span className={styles.optionLabel}>{item.label}</span>
                    <span className={styles.optionSub}>
                      {item.sub}
                      {item.chips && (
                        <span className={styles.chips} aria-label="Earlier versions">
                          {item.chips.map((chip) => (
                            <a
                              key={chip.href}
                              href={chip.href}
                              className={styles.chip}
                              tabIndex={-1}
                              onClick={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                go(chip.href)
                              }}
                            >
                              {chip.label}
                            </a>
                          ))}
                        </span>
                      )}
                    </span>
                  </div>
                )
              })}
            </div>
          ))}
          {trimmed && (
            <div
              id={optionId(options.length - 1)}
              role="option"
              aria-selected={active === options.length - 1}
              className={`${styles.option} ${styles.all}`}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActive(options.length - 1)}
              onClick={() => go(fullSearch(trimmed))}
            >
              <span className={styles.optionLabel}>
                Search all documents for “{trimmed}”
              </span>
            </div>
          )}
        </div>
        <p className="sr-only" aria-live="polite">
          {expanded && !loading
            ? count
              ? `${count} suggestions.`
              : 'No suggestions. Press Enter to search.'
            : ''}
        </p>
      </form>
      <p className={styles.examples}>
        <Src kind="agent" from="QuestionsView hero: example queries chosen by the agent">
          <span className={styles.examplesLabel}>Try</span>
        </Src>
        {examples.map((example) => (
          <button
            key={example.query}
            type="button"
            className={styles.example}
            onClick={() => {
              setQuery(example.query)
              setOpen(true)
              setActive(-1)
              input.current?.focus()
            }}
          >
            {example.label}
          </button>
        ))}
      </p>
    </div>
  )
}
