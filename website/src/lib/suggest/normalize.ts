/**
 * Text and symbol normalisation for the autocomplete index (pure; shared by
 * the index builder, the route and the tests).
 */

/** Upper-case alphanumeric runs of a document symbol, in order.
 * "a/res/79 1", "A RES 79/1" and "A/RES/79/1" all give A RES 79 1;
 * "S/RES/2719 (2023)" gives S RES 2719 2023. */
export function symbolTokens(value: string): string[] {
  return value
    .normalize('NFKC')
    .toUpperCase()
    .split(/[^A-Z0-9]+/)
    .filter(Boolean)
}

/** One canonical spelling of a symbol: its tokens joined by "/". */
export function canonicalSymbol(value: string): string {
  return symbolTokens(value).join('/')
}

/** The symbol with every separator removed ("A/RES/48/216 B" -> ARES48216B),
 * the fallback key when a query splits a token differently. */
export function compactSymbol(value: string): string {
  return symbolTokens(value).join('')
}

/** True when a query looks like (part of) a document symbol: it has a
 * slash ("A/RES", "78/123"), or a number and only short letter groups
 * ("res 2719", "A RES 79 1"). "2030 agenda" is words. */
export function looksLikeSymbol(query: string): boolean {
  if (/[a-z0-9]\s*\/\s*[a-z0-9]/i.test(query)) return true
  const letters = query.match(/[a-z]+/gi) ?? []
  return /\d/.test(query) && letters.every((group) => group.length <= 4)
}

/** Lower case, no accents, alphanumeric words. */
export function foldWords(value: string): string[] {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

const STOPWORDS = new Set([
  'a',
  'an',
  'and',
  'at',
  'by',
  'for',
  'from',
  'in',
  'into',
  'its',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
])

/** The words of a query that select anything; all of them when every word
 * is a stopword ("on" alone still searches). */
export function queryWords(query: string): string[] {
  const words = foldWords(query)
  const kept = words.filter((word) => !STOPWORDS.has(word))
  return kept.length ? kept : words
}
