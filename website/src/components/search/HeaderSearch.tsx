'use client'

import { Search, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { Command as CommandPrimitive } from 'cmdk'
import {
  TABLE_ANCHOR,
  fullSearchHref,
  onSitePages,
  useOpenSuggestion,
  useSuggestions,
} from './suggestions'
import { useHomeLayout } from '@/lib/home-layout-client'
import { OPEN_SEARCH_EVENT } from './events'

/** The same examples as the search field of the home. */
const EXAMPLES = [
  'A/RES/79/1',
  'climate',
  'Haiti',
  'DESA',
  'pattern of conferences',
]

const SHORTCUTS = '/ Control+K Meta+K'

/**
 * The search of the site header, on every page: a button that opens a
 * search dialog (as on OpenUN). "/" and Ctrl/Cmd+K open it too. It uses the
 * same suggestions as the field of the home; bodies, entities and subjects
 * filter the documents table of the home. The first row searches all
 * documents; a new search clears the active filters.
 */
export function HeaderSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  // The row the reader moved to, for one result set only.
  const [picked, setPicked] = useState({ results: '', value: '' })
  const input = useRef<HTMLInputElement>(null)
  const { trimmed, searchable, loading, failed, groups, didYouMean } =
    useSuggestions(query)
  const openSuggestion = useOpenSuggestion(TABLE_ANCHOR)
  const ownPages = useHomeLayout() === 'landing-d'
  const shown = groups.map((group) =>
    onSitePages(group, TABLE_ANCHOR, ownPages)
  )

  const show = useCallback((initial = '') => {
    setQuery(initial)
    setOpen(true)
  }, [])

  // The first row is selected after each new result set, so Enter opens
  // it: the full search, or the entry whose code the query is.
  const exact = shown[0]?.items[0]?.exact === true
  const first = !trimmed
    ? ''
    : exact
      ? `${shown[0].id}:${shown[0].items[0].id}`
      : 'search-all'
  const results = `${trimmed}|${loading}|${failed}`
  const value = picked.results === results ? picked.value : first
  const setValue = (next: string) => setPicked({ results, value: next })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const shortcut =
        ((event.key === 'k' || event.key === 'K') &&
          (event.metaKey || event.ctrlKey)) ||
        (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey)
      if (!shortcut) return
      // Open: the shortcut goes back to the field and keeps the query.
      if (document.activeElement && input.current?.isConnected) {
        if (event.key === '/' && document.activeElement === input.current)
          return
        event.preventDefault()
        input.current.focus()
        input.current.select()
        return
      }
      // Another dialog (the mandate panel, a menu) has the keys.
      if (
        document.querySelector(
          '[role="dialog"][data-state="open"], [role="menu"]'
        )
      )
        return
      const target = event.target as HTMLElement | null
      const typing =
        target?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '')
      if (event.key === '/' && typing) return
      event.preventDefault()
      show()
    }
    // The search field of the home opens the dialog with its words.
    const onOpen = (event: Event) =>
      show((event as CustomEvent<{ query: string }>).detail?.query ?? '')
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpen)
    }
  }, [show])

  const go = (href: string) => {
    setOpen(false)
    openSuggestion(href)
  }

  const searchAll = (
    <CommandGroup>
      <CommandItem
        value="search-all"
        onSelect={() => go(fullSearchHref(trimmed, TABLE_ANCHOR))}
        className="min-h-11 px-3 py-2 text-un-blue-text"
      >
        Search all documents for “{trimmed}”
      </CommandItem>
    </CommandGroup>
  )

  const count = shown.reduce((sum, group) => sum + group.items.length, 0)
  const status = !searchable
    ? ''
    : loading
      ? ''
      : failed
        ? 'Suggestions are not available. Press Enter to search all documents.'
        : `${count} ${count === 1 ? 'suggestion' : 'suggestions'}`

  return (
    <>
      <button
        type="button"
        onClick={() => show()}
        aria-keyshortcuts={SHORTCUTS}
        aria-haspopup="dialog"
        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full px-2.5 text-sm text-foreground/80 ring-1 ring-border transition-colors ring-inset hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-un-blue focus-visible:outline-none lg:px-3"
      >
        <Search aria-hidden className="size-4" />
        <span className="max-lg:sr-only">Search</span>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-0 left-0 flex h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none p-0 max-sm:data-[state=closed]:slide-out-to-left-0 max-sm:data-[state=closed]:slide-out-to-top-0 max-sm:data-[state=closed]:zoom-out-100 max-sm:data-[state=open]:slide-in-from-left-0 max-sm:data-[state=open]:slide-in-from-top-0 max-sm:data-[state=open]:zoom-in-100 sm:top-[12vh] sm:left-1/2 sm:h-auto sm:max-h-[76vh] sm:max-w-2xl sm:-translate-x-1/2 sm:rounded-lg [&>button:last-child]:hidden">
          <DialogTitle className="sr-only">Search the registry</DialogTitle>
          <DialogDescription className="sr-only">
            Search documents by symbol or title, mandating bodies, entities,
            subjects, agenda items and reports. Use the arrow keys to move and
            Enter to open. The first row searches all documents.
          </DialogDescription>
          <Command
            shouldFilter={false}
            value={value}
            onValueChange={setValue}
            loop
            vimBindings={false}
            className="min-h-0 flex-1 rounded-none [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground"
          >
            <div className="flex h-14 items-center gap-2 border-b ps-4 pe-1.5">
              <Search
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground"
              />
              <CommandPrimitive.Input
                ref={input}
                value={query}
                onValueChange={(next) => {
                  setQuery(next)
                }}
                placeholder="Symbol, title, body, entity, subject or agenda item"
                aria-label="Search the registry"
                className="h-full w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
              {loading && (
                <span
                  aria-hidden
                  className="size-4 shrink-0 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground"
                />
              )}
              <DialogClose className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-un-blue/50 focus-visible:outline-none">
                <X aria-hidden className="size-5" />
                <span className="sr-only">Close</span>
              </DialogClose>
            </div>
            <p aria-live="polite" role="status" className="sr-only">
              {status}
            </p>
            <CommandList className="max-h-none min-h-0 flex-1 overscroll-contain pb-2 sm:max-h-[calc(76vh-6rem)]">
              {!searchable && (
                <div className="px-4 py-5 text-sm text-muted-foreground">
                  <p>
                    Find a document by its symbol or title, a mandating body, an
                    entity, a subject, an agenda item or a report.
                  </p>
                  <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span>Try:</span>
                    {EXAMPLES.map((example) => (
                      <button
                        key={example}
                        type="button"
                        onClick={() => {
                          setQuery(example)
                          input.current?.focus()
                        }}
                        className="cursor-pointer text-un-blue-text underline underline-offset-4 hover:no-underline focus-visible:ring-2 focus-visible:ring-un-blue/50 focus-visible:outline-none"
                      >
                        {example}
                      </button>
                    ))}
                  </p>
                </div>
              )}
              {didYouMean && (
                <p className="px-4 pt-3 text-sm text-muted-foreground">
                  No match for “{trimmed}”. Did you mean{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setQuery(didYouMean)
                      input.current?.focus()
                    }}
                    className="cursor-pointer text-un-blue-text underline underline-offset-4 hover:no-underline"
                  >
                    {didYouMean}
                  </button>
                  ? Showing results for it.
                </p>
              )}
              {failed && (
                <p aria-hidden className="px-4 pt-3 text-sm text-destructive">
                  Suggestions are not available. Press Enter to search all
                  documents.
                </p>
              )}
              {searchable && !loading && !failed && count === 0 && (
                <p className="px-4 pt-3 text-sm text-muted-foreground">
                  No suggestions for “{trimmed}”.
                </p>
              )}
              {trimmed && !exact && searchAll}
              {shown.map((group) => (
                <CommandGroup key={group.id} heading={group.label}>
                  {group.items.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={`${group.id}:${item.id}`}
                      onSelect={() => go(item.href)}
                      className="min-h-11 flex-col items-start gap-0.5 px-3 py-2"
                    >
                      <span className="w-full truncate">{item.label}</span>
                      {item.sub && (
                        <span className="w-full truncate text-xs text-muted-foreground">
                          {item.sub}
                        </span>
                      )}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
              {trimmed && exact && searchAll}
            </CommandList>
            <p className="hidden border-t px-4 py-2 text-xs text-muted-foreground sm:block">
              <kbd className="font-sans">↑↓</kbd> move ·{' '}
              <kbd className="font-sans">Enter</kbd> open ·{' '}
              <kbd className="font-sans">Esc</kbd> close
            </p>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  )
}
