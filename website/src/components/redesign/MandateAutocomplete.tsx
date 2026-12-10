'use client'

import { Search } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Src } from '@/components/look/SourceOverlay'
import {
  fullSearchHref,
  onSitePages,
  useOpenSuggestion,
  useSuggestions,
} from '@/components/search/suggestions'
import styles from './autocomplete.module.css'

type Option = {
  id: string
  label: string
  sub: string
  href: string
  exact?: boolean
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
  initialQuery = '',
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
  /** The words of the search the page shows (the keyword filter). */
  initialQuery?: string
}) {
  const inputId = useId()
  const listId = useId()
  const hintId = useId()
  const [query, setQuery] = useState(initialQuery)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const { trimmed, loading, failed, groups, didYouMean } = useSuggestions(query)
  const openSuggestion = useOpenSuggestion(searchAnchor)

  const fullSearch = useCallback(
    (words: string) => fullSearchHref(words, searchAnchor),
    [searchAnchor]
  )
  const shown = searchAnchor
    ? groups.map((g) => onSitePages(g, searchAnchor))
    : groups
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
    (list, group, i) => [
      ...list,
      i === 0 ? 0 : list[i - 1] + groups[i - 1].items.length,
    ],
    []
  )

  const go = useCallback(
    (href: string) => {
      setOpen(false)
      openSuggestion(href)
    },
    [openSuggestion]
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
        <label htmlFor={inputId} className={plain ? 'sr-only' : styles.label}>
          <Src kind="agent" from="QuestionsView hero (draft copy)">
            Search by symbol, title, mandating body, entity, subject or agenda
            item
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
            placeholder={
              plain
                ? 'For example: A/RES/79/1, climate, Haiti, DESA'
                : 'A/RES/79/1, climate, Haiti, Security Council …'
            }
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
                        <span
                          className={styles.chips}
                          aria-label="Earlier versions"
                        >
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
        <Src
          kind="agent"
          from="QuestionsView hero: example queries chosen by the agent"
        >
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
