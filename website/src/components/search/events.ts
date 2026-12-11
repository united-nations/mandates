/** Opens the one search dialog of the site header (HeaderSearch). */
export const OPEN_SEARCH_EVENT = 'header-search:open'

export function openHeaderSearch(query = ''): void {
  window.dispatchEvent(
    new CustomEvent<{ query: string }>(OPEN_SEARCH_EVENT, { detail: { query } })
  )
}
