/**
 * The in-memory autocomplete index (pure: no database, no Next.js). The route
 * builds it once from read-only queries (src/lib/suggest/load.ts) and asks it
 * for grouped suggestions; one query takes well under a millisecond to a few
 * milliseconds on the full registry.
 *
 * - Documents: by symbol (any spelling: "a/res/79 1", "res 2719", "78/123")
 *   and by the words of the title (every query word must start a title word).
 * - Bodies, offices, subjects, agenda items and reports: small lists, matched
 *   by the words of the label and their codes.
 */

import {
  canonicalSymbol,
  compactSymbol,
  foldWords,
  looksLikeSymbol,
  queryWords,
} from '#lib/suggest/normalize'

export type SuggestDocument = {
  symbol: string
  title: string
  body: string | null
  year: number | null
  /** Cited in the budget documents of the default budget version. */
  cited: boolean
}

export type SuggestKind = 'body' | 'office' | 'subject' | 'agenda' | 'report'

export type SuggestEntry = {
  kind: SuggestKind
  label: string
  /** One short line under the label ("General Assembly · item 139"). */
  sub: string
  href: string
  /** Extra words that find the entry (codes, abbreviations). */
  keys?: string
  /** Codes that, typed exactly, put the entry first ("GA", "DESA"). */
  codes?: string[]
  /** Size of the entry (documents, reports); larger ranks higher. */
  weight: number
}

export type SuggestItem = {
  id: string
  label: string
  sub: string
  href: string
}

export type SuggestGroup = {
  id: 'documents' | SuggestKind
  label: string
  items: SuggestItem[]
}

type Keyed = { key: string; doc: number }

export type SuggestIndex = {
  docs: SuggestDocument[]
  /** Canonical symbols from each token start ("A/RES/79/1", "RES/79/1",
   * "79/1", "1"), sorted, so a query matches at any token boundary. */
  symbolKeys: Keyed[]
  compactKeys: Keyed[]
  vocab: string[]
  postings: Int32Array[]
  docWordsLength: Uint16Array
  foldedTitles: string[]
  entries: (SuggestEntry & {
    words: string[]
    codesUpper: string[]
    /** Canonical codes from each token start, for symbol queries. */
    codeKeys: string[]
  })[]
  bodyNames: Record<string, string>
  builtAt: number
}

const BIG_FOUR = new Set(['GA', 'SC', 'ECOSOC', 'HRC'])

const byKey = (a: Keyed, b: Keyed) =>
  a.key < b.key ? -1 : a.key > b.key ? 1 : a.doc - b.doc

/** First index whose value is >= `target` (keys sorted ascending). */
function lowerBound<T>(items: T[], target: string, read: (item: T) => string) {
  let lo = 0
  let hi = items.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (read(items[mid]) < target) lo = mid + 1
    else hi = mid
  }
  return lo
}

/** [start, end) of the items whose key starts with `prefix`. */
function prefixRange<T>(items: T[], prefix: string, read: (item: T) => string) {
  const start = lowerBound(items, prefix, read)
  const end = lowerBound(items, `${prefix}\uffff`, read)
  return [start, end] as const
}

const self = (value: string) => value
const keyOf = (item: Keyed) => item.key

export function buildSuggestIndex(input: {
  documents: SuggestDocument[]
  entries: SuggestEntry[]
  bodyNames: Record<string, string>
}): SuggestIndex {
  // One document per canonical symbol: the cited spelling, else the first.
  const seen = new Map<string, number>()
  const docs: SuggestDocument[] = []
  for (const document of input.documents) {
    const canonical = canonicalSymbol(document.symbol)
    if (!canonical) continue
    const at = seen.get(canonical)
    if (at === undefined) {
      seen.set(canonical, docs.length)
      docs.push(document)
    } else if (document.cited && !docs[at].cited) docs[at] = document
  }

  const symbolKeys: Keyed[] = []
  const compactKeys: Keyed[] = []
  const words = new Map<string, number[]>()
  const docWordsLength = new Uint16Array(docs.length)
  const foldedTitles: string[] = []
  docs.forEach((document, doc) => {
    const canonical = canonicalSymbol(document.symbol)
    const parts = canonical.split('/')
    for (let i = 0; i < parts.length; i++)
      symbolKeys.push({ key: parts.slice(i).join('/'), doc })
    compactKeys.push({ key: compactSymbol(document.symbol), doc })
    const titleWords = foldWords(document.title)
    foldedTitles.push(titleWords.join(' '))
    docWordsLength[doc] = Math.min(titleWords.length, 65535)
    for (const word of new Set(titleWords)) {
      const list = words.get(word)
      if (list) list.push(doc)
      else words.set(word, [doc])
    }
  })
  symbolKeys.sort(byKey)
  compactKeys.sort(byKey)
  const vocab = [...words.keys()].sort()
  const postings = vocab.map((word) => Int32Array.from(words.get(word)!))

  const entries = input.entries.map((entry) => ({
    ...entry,
    words: foldWords(`${entry.label} ${entry.keys ?? ''}`),
    codesUpper: (entry.codes ?? []).map((code) => code.toUpperCase()),
    codeKeys: (entry.codes ?? []).flatMap((code) => {
      const parts = canonicalSymbol(code).split('/')
      return parts.map((_, i) => parts.slice(i).join('/'))
    }),
  }))

  return {
    docs,
    symbolKeys,
    compactKeys,
    vocab,
    postings,
    docWordsLength,
    foldedTitles,
    entries,
    bodyNames: input.bodyNames,
    builtAt: Date.now(),
  }
}

/** Ranking of a document that matched: cited, big-four and recent first. */
function documentPrior(document: SuggestDocument) {
  return (
    (document.cited ? 30 : 0) +
    (document.body && BIG_FOUR.has(document.body) ? 6 : 0) +
    (document.year ? Math.max(0, document.year - 1945) / 8 : 0)
  )
}

/** Documents whose symbol matches the query at a token boundary. */
function symbolMatches(index: SuggestIndex, query: string, limit: number) {
  const canonical = canonicalSymbol(query)
  if (!canonical) return []
  const scores = new Map<number, number>()
  const consider = (keys: Keyed[], key: string, exactBonus: number) => {
    const [start, end] = prefixRange(keys, key, keyOf)
    // A very short key ("1") matches most of the registry; the first
    // 20,000 keys in order are enough to rank the best ones.
    for (let i = start; i < Math.min(end, start + 20_000); i++) {
      const { key: found, doc } = keys[i]
      const document = index.docs[doc]
      const full = canonicalSymbol(document.symbol)
      let score =
        documentPrior(document) / 3 - full.length * 20 + (found === key ? 400 : 0)
      if (full === canonical) score += exactBonus
      else if (full.startsWith(canonical)) score += 200
      scores.set(doc, Math.max(scores.get(doc) ?? -Infinity, score))
    }
  }
  consider(index.symbolKeys, canonical, 1000)
  if (scores.size === 0)
    consider(index.compactKeys, compactSymbol(query), 1000)
  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, limit)
    .map(([doc]) => doc)
}

/** Documents whose title has a word starting with every query word. */
function titleMatches(index: SuggestIndex, words: string[], limit: number) {
  if (!words.length) return []
  const marks = new Uint8Array(index.docs.length)
  let candidates: number[] = []
  for (let t = 0; t < words.length; t++) {
    const word = words[t]
    let [start, end] = prefixRange(index.vocab, word, self)
    // A one- or two-letter prefix of a non-final word expands to hundreds of
    // words; such a word must then match whole.
    if (end - start > 400 && word.length < 3) {
      const exact = lowerBound(index.vocab, word, self)
      ;[start, end] =
        index.vocab[exact] === word ? [exact, exact + 1] : [exact, exact]
    }
    if (start === end) return []
    for (let v = start; v < end; v++) {
      const list = index.postings[v]
      for (let i = 0; i < list.length; i++) {
        const doc = list[i]
        if (marks[doc] === t) {
          marks[doc] = t + 1
          if (t === 0) candidates.push(doc)
        }
      }
    }
    if (t > 0) candidates = candidates.filter((doc) => marks[doc] === t + 1)
    if (!candidates.length) return []
  }
  const phrase = words.join(' ')
  const scored = candidates.map((doc) => {
    const title = index.foldedTitles[doc]
    let score = documentPrior(index.docs[doc])
    if (title.startsWith(phrase)) score += 25
    else if (title.includes(phrase)) score += 12
    score -= index.docWordsLength[doc] / 4
    return [doc, score] as const
  })
  scored.sort((a, b) => b[1] - a[1] || a[0] - b[0])
  return scored.slice(0, limit).map(([doc]) => doc)
}

function entryMatches(
  index: SuggestIndex,
  kind: SuggestKind,
  words: string[],
  upperQuery: string,
  symbolQuery: string | null,
  limit: number
) {
  const phrase = words.join(' ')
  const found: [SuggestIndex['entries'][number], number][] = []
  for (const entry of index.entries) {
    if (entry.kind !== kind) continue
    const exactCode = entry.codesUpper.includes(upperQuery)
    // A symbol query ("S/2025") finds a report by its symbol, at a token
    // boundary, not by the words of its title.
    const matched =
      exactCode ||
      (symbolQuery !== null && kind === 'report'
        ? entry.codeKeys.some((key) => key.startsWith(symbolQuery))
        : words.every((word) => entry.words.some((w) => w.startsWith(word))))
    if (!matched) continue
    let score = Math.log10(entry.weight + 1) * 4
    if (exactCode) score += 100
    if (entry.words.join(' ').startsWith(phrase)) score += 20
    score -= entry.words.length / 3
    found.push([entry, score])
  }
  found.sort((a, b) => b[1] - a[1] || a[0].label.localeCompare(b[0].label))
  return found.slice(0, limit).map(([entry]) => entry)
}

const GROUP_LABELS: Record<SuggestGroup['id'], string> = {
  documents: 'Documents',
  body: 'Bodies',
  office: 'Offices',
  subject: 'Subjects',
  agenda: 'Agenda items',
  report: 'Reports of the Secretary-General',
}

/** Grouped suggestions for a query; empty for fewer than two characters. */
export function suggest(index: SuggestIndex, rawQuery: string): SuggestGroup[] {
  const query = rawQuery.trim().slice(0, 120)
  if (query.replace(/\s/g, '').length < 2) return []
  const words = queryWords(query)
  const upper = query.toUpperCase()
  const symbolish = looksLikeSymbol(query)

  const docIds: number[] = []
  if (symbolish) docIds.push(...symbolMatches(index, query, 6))
  if (docIds.length < 6)
    for (const doc of titleMatches(index, words, 6))
      if (!docIds.includes(doc) && docIds.length < 6) docIds.push(doc)

  const documentItems: SuggestItem[] = docIds.map((doc) => {
    const document = index.docs[doc]
    const body = document.body
      ? (index.bodyNames[document.body] ?? document.body)
      : null
    return {
      id: `doc:${document.symbol}`,
      label: document.title,
      sub: [document.symbol, body, document.year].filter(Boolean).join(' · '),
      href: `/mandate/${document.symbol.split('/').map(encodeURIComponent).join('/')}`,
    }
  })

  const toItems = (entries: SuggestEntry[]): SuggestItem[] =>
    entries.map((entry) => ({
      id: `${entry.kind}:${entry.href}`,
      label: entry.label,
      sub: entry.sub,
      href: entry.href,
    }))
  const kinds: [SuggestKind, number][] = symbolish
    ? [
        ['report', 4],
        ['body', 2],
        ['office', 2],
        ['agenda', 3],
        ['subject', 3],
      ]
    : [
        ['body', 3],
        ['office', 3],
        ['subject', 4],
        ['agenda', 4],
        ['report', 3],
      ]
  const groups: SuggestGroup[] = []
  const lists = kinds.map(([kind, limit]) => ({
    id: kind as SuggestGroup['id'],
    items: toItems(
      entryMatches(
        index,
        kind,
        words,
        upper,
        symbolish ? canonicalSymbol(query) : null,
        limit
      )
    ),
  }))
  // Bodies and offices are few and specific: a hit goes first. Documents
  // come next (the core of the site), then the rest.
  const head = symbolish ? [] : lists.filter((list) => list.id === 'body' || list.id === 'office')
  const tail = lists.filter((list) => !head.includes(list))
  for (const list of head)
    if (list.items.length) groups.push({ ...list, label: GROUP_LABELS[list.id] })
  if (documentItems.length)
    groups.push({ id: 'documents', label: GROUP_LABELS.documents, items: documentItems })
  for (const list of tail)
    if (list.items.length) groups.push({ ...list, label: GROUP_LABELS[list.id] })
  return groups
}
