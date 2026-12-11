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
  /** Other versions of the same series (documents only): year → page. */
  chips?: { label: string; href: string }[]
  /** The query is this entry's code ("DESA", "GA"): Enter opens it. */
  exact?: boolean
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
  /** Series key per document: body and folded title (same title, same
   * body = one series, shown as one row with year chips). */
  seriesKeys: string[]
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
  const seriesKeys: string[] = []
  docs.forEach((document, doc) => {
    const canonical = canonicalSymbol(document.symbol)
    const parts = canonical.split('/')
    for (let i = 0; i < parts.length; i++)
      symbolKeys.push({ key: parts.slice(i).join('/'), doc })
    compactKeys.push({ key: compactSymbol(document.symbol), doc })
    const titleWords = foldWords(document.title)
    foldedTitles.push(titleWords.join(' '))
    seriesKeys.push(`${document.body ?? ''}|${titleWords.filter((w) => !/^\d+$/.test(w)).join(' ')}`)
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
    seriesKeys,
    entries,
    bodyNames: input.bodyNames,
    builtAt: Date.now(),
  }
}

/** Ranking of a document that matched: cited in the budget, recent (a
 * strong bonus for the last 25 years) and big-four first. */
function documentPrior(document: SuggestDocument, thisYear = new Date().getUTCFullYear()) {
  const age = document.year ? thisYear - document.year : 80
  return (
    (document.cited ? 30 : 0) +
    (document.body && BIG_FOUR.has(document.body) ? 6 : 0) +
    Math.max(0, 25 - age) * 1.2 +
    (document.year ? Math.max(0, document.year - 1945) / 8 : 0)
  )
}

/** "DESA", "UNICEF": a query typed as an acronym. It must match whole words,
 * never the start of a longer word ("desalination"). */
const isAcronym = (query: string) => /^[A-Z][A-Z0-9]{1,7}$/.test(query.trim())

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

/** Documents whose title has a word starting with every query word. Whole
 * words rank above prefixes; with `wholeOnly` a prefix is not enough. */
function titleMatches(index: SuggestIndex, words: string[], limit: number, wholeOnly = false) {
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
  const thisYear = new Date().getUTCFullYear()
  const scored = candidates.flatMap((doc) => {
    const title = index.foldedTitles[doc]
    const padded = ` ${title} `
    const whole = words.filter((word) => padded.includes(` ${word} `)).length
    if (wholeOnly && whole < words.length) return []
    let score = documentPrior(index.docs[doc], thisYear)
    if (title.startsWith(phrase)) score += 25
    else if (title.includes(phrase)) score += 12
    // Whole words over prefixes inside a longer word.
    score += whole * 15
    score -= index.docWordsLength[doc] / 4
    return [[doc, score] as const]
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
  limit: number,
  acronym = false
) {
  const phrase = words.join(' ')
  const found: [SuggestIndex['entries'][number], number][] = []
  for (const entry of index.entries) {
    if (entry.kind !== kind) continue
    const exactCode = entry.codesUpper.includes(upperQuery.trim())
    // A symbol query ("S/2025") finds a report by its symbol, at a token
    // boundary, not by the words of its title.
    const matched =
      exactCode ||
      (symbolQuery !== null && kind === 'report'
        ? entry.codeKeys.some((key) => key.startsWith(symbolQuery))
        : words.every((word) => entry.words.some((w) => (acronym ? w === word : w.startsWith(word)))))
    if (!matched) continue
    let score = Math.log10(entry.weight + 1) * 4
    if (exactCode) score += 100
    score += words.filter((word) => entry.words.includes(word)).length * 10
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
  office: 'Entities',
  subject: 'Subjects',
  agenda: 'Agenda items',
  report: 'Reports of the Secretary-General',
}

const docHref = (symbol: string) => `/mandate/${symbol.split('/').map(encodeURIComponent).join('/')}`

/** Rows of the documents group: one row per series (same body and title),
 * the newest document first, the other versions as year chips. */
function documentRows(index: SuggestIndex, ranked: number[], limit: number): SuggestItem[] {
  const groups = new Map<string, number[]>()
  for (const doc of ranked) {
    const key = index.seriesKeys[doc]
    const list = groups.get(key)
    if (list) list.push(doc)
    else if (groups.size < limit) groups.set(key, [doc])
  }
  return [...groups.values()].map((members) => {
    const sorted = [...members].sort((a, b) => (index.docs[b].year ?? 0) - (index.docs[a].year ?? 0) || b - a)
    const lead = index.docs[sorted[0]]
    const body = lead.body ? (index.bodyNames[lead.body] ?? lead.body) : null
    return {
      id: `doc:${lead.symbol}`,
      label: lead.title,
      sub: [lead.symbol, body, lead.year].filter(Boolean).join(' · '),
      href: docHref(lead.symbol),
      ...(sorted.length > 1
        ? {
            chips: sorted.slice(1, 6).map((doc) => ({
              label: String(index.docs[doc].year ?? index.docs[doc].symbol),
              href: docHref(index.docs[doc].symbol),
            })),
          }
        : {}),
    }
  })
}

/** Edit distance with a cap (Levenshtein + adjacent swaps); > cap → cap + 1. */
export function editDistance(a: string, b: string, cap: number) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1
  let prev2: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1)
      cur.push(v)
      if (v < best) best = v
    }
    if (best > cap) return cap + 1
    prev2 = prev
    prev = cur
  }
  return prev[b.length]
}

/** "clmate chnage" → "climate change": each word that starts no title word
 * becomes the most frequent title word within 1 edit (2 for long words).
 * Null when nothing needs or allows a correction. */
export function correctQuery(index: SuggestIndex, words: string[]): string | null {
  let changed = false
  const out: string[] = []
  for (const word of words) {
    const [start, end] = prefixRange(index.vocab, word, self)
    if (start < end || word.length < 4 || /\d/.test(word)) {
      out.push(word)
      continue
    }
    const cap = word.length >= 8 ? 2 : 1
    let best: string | null = null
    let bestScore = -Infinity
    for (let v = 0; v < index.vocab.length; v++) {
      const candidate = index.vocab[v]
      if (Math.abs(candidate.length - word.length) > cap || candidate[0] !== word[0] && cap === 1 && candidate[1] !== word[1]) continue
      const d = editDistance(word, candidate, cap)
      if (d > cap) continue
      const score = Math.log(index.postings[v].length + 1) - d * 3
      if (score > bestScore) {
        bestScore = score
        best = candidate
      }
    }
    if (!best) return null
    out.push(best)
    changed = true
  }
  return changed ? out.join(' ') : null
}

/** Grouped suggestions for a query; empty for fewer than two characters. */
export function suggest(index: SuggestIndex, rawQuery: string): SuggestGroup[] {
  return suggestFull(index, rawQuery).groups
}

/** Suggestions, and when the query finds nothing, the suggestions of the
 * nearest spelling ("Did you mean …"). */
export function suggestFull(index: SuggestIndex, rawQuery: string): { groups: SuggestGroup[]; didYouMean: string | null } {
  const groups = suggestExact(index, rawQuery)
  if (groups.length || looksLikeSymbol(rawQuery)) return { groups, didYouMean: null }
  const corrected = correctQuery(index, queryWords(rawQuery))
  if (!corrected) return { groups, didYouMean: null }
  return { groups: suggestExact(index, corrected), didYouMean: corrected }
}

function suggestExact(index: SuggestIndex, rawQuery: string): SuggestGroup[] {
  const query = rawQuery.trim().slice(0, 120)
  if (query.replace(/\s/g, '').length < 2) return []
  const words = queryWords(query)
  const upper = query.toUpperCase()
  const symbolish = looksLikeSymbol(query)
  const acronym = isAcronym(query)

  const docIds: number[] = []
  if (symbolish) docIds.push(...symbolMatches(index, query, 6))
  if (docIds.length < 6)
    for (const doc of titleMatches(index, words, 60, acronym))
      if (!docIds.includes(doc)) docIds.push(doc)

  // A symbol query lists documents one by one; a word query folds series.
  const documentItems: SuggestItem[] = symbolish
    ? docIds.slice(0, 6).map((doc) => documentRows(index, [doc], 1)[0])
    : documentRows(index, docIds, 6)

  const toItems = (entries: SuggestEntry[]): SuggestItem[] =>
    entries.map((entry) => ({
      id: `${entry.kind}:${entry.href}`,
      label: entry.label,
      sub: entry.sub,
      href: entry.href,
      ...((entry.codes ?? []).some((code) => code.toUpperCase() === upper.trim()) ? { exact: true } : {}),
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
        limit,
        acronym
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
