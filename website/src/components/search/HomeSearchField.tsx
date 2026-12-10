'use client'

import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { openHeaderSearch } from './events'

/**
 * The large search field of the home (as on OpenUN). It looks like an
 * input and opens the search dialog of the site header, where the typing
 * and the example searches are. It shows the words of the current search.
 */
export function HomeSearchField({
  query,
  className,
}: {
  /** The words of the search the page shows (the keyword filter). */
  query?: string
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={() => openHeaderSearch(query ?? '')}
      aria-keyshortcuts="/ Control+K Meta+K"
      aria-haspopup="dialog"
      aria-label={
        query
          ? `Search: ${query}. Change the search`
          : 'Search by symbol, title, mandating body, entity, subject or agenda item'
      }
      className={cn(
        'flex h-12 w-full max-w-2xl cursor-text items-center gap-3 rounded-lg border border-input bg-background px-4 text-start text-base shadow-xs hover:border-muted-foreground focus-visible:ring-2 focus-visible:ring-un-blue/50 focus-visible:outline-none',
        className
      )}
    >
      <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      <span
        className={cn(
          'min-w-0 flex-1 truncate',
          query ? 'text-foreground' : 'text-muted-foreground'
        )}
      >
        {query ||
          'Search by symbol, title, body, entity, subject or agenda item…'}
      </span>
      <kbd
        aria-hidden
        className="hidden font-sans text-xs text-muted-foreground sm:inline"
      >
        /
      </kbd>
    </button>
  )
}
