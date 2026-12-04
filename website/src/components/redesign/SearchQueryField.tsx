import { Search } from 'lucide-react'
import search from './search.module.css'

/** The one search field of the prototypes: a bottom rule, a light large
 * text, the search icon in front. `name="keyword"` is the explorer's key. */
export function SearchQueryField({
  defaultValue,
  placeholder = 'For example: climate, Haiti, A/RES/70/1',
  label = 'Words in the title or symbol',
  size = 'large',
}: {
  defaultValue?: string
  placeholder?: string
  label?: string
  size?: 'large' | 'medium'
}) {
  return (
    <label className={search.query} data-size={size}>
      <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        name="keyword"
        defaultValue={defaultValue}
        placeholder={placeholder}
      />
    </label>
  )
}

/** A search box that opens the "Search first" version with the words. */
export function MandateSearchBox({ className }: { className?: string }) {
  return (
    <form
      action="/secretariat"
      method="get"
      role="search"
      aria-label="Search the mandates"
      className={`${search.box} ${className ?? ''}`}
    >
      <input type="hidden" name="view" value="search" />
      <SearchQueryField size="medium" />
      <button type="submit" className={search.submit}>
        Search
      </button>
    </form>
  )
}
