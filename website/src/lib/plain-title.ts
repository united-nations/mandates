import { readableTitle } from '#lib/readable-title'

/**
 * The one title normaliser for the round-8 pages (home, search, /compare,
 * /reports, /bodies, /programme lists, Reader). A data transformation of
 * digitallibrary.documents.display_title, not new text:
 *
 * - Catalogue records carry their subject in brackets after a generic head
 *   ("Security Council resolution 2820 (2026) [on extension of the mandate
 *   of …]"): the bracket becomes the title.
 * - A presidential statement gets the agenda item it was made under.
 * - Two catalogue titles joined with " : " where the second is a title of
 *   its own (A/RES/75/290 A) are joined with "; ". A subtitle stays "X: y".
 * - Other brackets ("… [on …]") lose the square brackets.
 * - Spacing and ALL-CAPS as in readableTitle.
 */
export function plainTitle(title: string | null | undefined, fallback: string) {
  const raw = (title ?? '').trim()
  if (!raw) return fallback
  // Two joined titles: both halves long and the second starts like a title.
  const joined = raw.match(/^(.{40,}?)\s+:\s+([A-Z][a-z]+\b.{40,})$/)
  let text = joined
    ? `${readableTitle({ display_title: joined[1] }, fallback)}; ${lowerFirst(readableTitle({ display_title: joined[2] }, ''))}`
    : readableTitle({ display_title: raw }, fallback)
  const item = text.match(/^Statement \[.*item entitled "(.+?)"\]?\s*$/i)
  if (item) return `Statement on “${item[1]}”`
  const generic = text.match(
    /^(?:(?:Security Council|General Assembly|Economic and Social Council|Human Rights Council)\s+)?(?:resolution|decision|presidential statement|statement)\b[^[]*\[(.+)\]\s*$/i
  )
  if (generic) {
    const inner = generic[1].replace(/^(on|concerning|regarding)\s+/i, '')
    return inner.charAt(0).toUpperCase() + inner.slice(1)
  }
  // Any other catalogue bracket: "X [on Y]" → "X on Y".
  text = text.replace(/\s*\[([^\]]+)\]\s*$/, ' $1').replace(/\[|\]/g, '')
  return text.replace(/\s{2,}/g, ' ').trim()
}

/** "Review of …" → "review of …", but "United Nations …" and "HIV …" stay. */
function lowerFirst(text: string) {
  const [first, second] = text.split(' ')
  if (!first || /[A-Z].*[A-Z]/.test(first) || (second && /^[A-Z]/.test(second))) return text
  return first.charAt(0).toLowerCase() + text.slice(1)
}

/** Sources-overlay attributes for a normalised title: a data field, marked
 * as transformed when plainTitle changed it (the raw title is in the note). */
export function titleSrc(raw: string | null | undefined, from: string, fallback = '') {
  const shown = plainTitle(raw, fallback)
  const changed = (raw ?? '').trim() !== shown
  return {
    'data-src-kind': 'data',
    'data-src-from': from,
    'data-src-note': changed
      ? `Data transformation: title normalised by src/lib/plain-title.ts (plainTitle). Raw: ${raw ?? '(none)'}`
      : 'Title as in the source',
  } as Record<string, string>
}
