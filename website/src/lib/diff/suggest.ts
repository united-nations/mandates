/**
 * Light symbol autocomplete for the comparison: an in-memory list of the
 * documents that have parsed English text (about 25,000), built once per
 * server process from the Digital Library (one read-only query, ~0.5 s).
 */
import 'server-only'

import { queryMany } from '@/lib/db/query'

export interface Suggestion {
  symbol: string
  title: string
  year: number | null
}

interface Entry extends Suggestion {
  key: string
  words: string
}

const store = globalThis as unknown as { _compareSuggest?: Promise<Entry[]> }

function index(): Promise<Entry[]> {
  if (!store._compareSuggest) {
    store._compareSuggest = queryMany<{ document_symbol: string; title: string | null; year: number | null }>(
      `/* trace:compare.suggest-index */
       SELECT d.document_symbol, COALESCE(d.display_title, d.title) AS title,
              EXTRACT(YEAR FROM d.date_publication)::int AS year
       FROM digitallibrary.document_files f
       JOIN LATERAL (
         SELECT document_symbol, display_title, title, date_publication
         FROM digitallibrary.documents d
         WHERE d.symbol_normalized = f.symbol_normalized
         ORDER BY recid DESC LIMIT 1
       ) d ON true
       WHERE f.status = 'parsed' AND f.lang = 'en'`
    ).then((rows) =>
      rows.map((r) => ({
        symbol: r.document_symbol,
        title: r.title ?? '',
        year: r.year,
        key: r.document_symbol.replace(/\s+/g, '').toUpperCase(),
        words: (r.title ?? '').toLowerCase(),
      }))
    )
    store._compareSuggest.catch(() => {
      store._compareSuggest = undefined
    })
  }
  return store._compareSuggest
}

/** Natural order for symbols: A/RES/78/2 before A/RES/78/10. */
const natural = new Intl.Collator('en', { numeric: true })

/** Up to `limit` suggestions: symbol prefix first, then title words. */
export async function suggest(query: string, limit = 8): Promise<Suggestion[]> {
  const q = query.trim()
  if (q.length < 2) return []
  const entries = await index()
  const key = q.replace(/\s+/g, '').toUpperCase()
  const out: Entry[] = []
  const seen = new Set<string>()
  const push = (list: Entry[]) => {
    for (const e of list.sort((x, y) => natural.compare(x.key, y.key))) {
      if (out.length >= limit) return
      if (!seen.has(e.key)) {
        seen.add(e.key)
        out.push(e)
      }
    }
  }
  push(entries.filter((e) => e.key.startsWith(key)).slice(0, 400))
  // "78/120" → A/RES/78/120 and friends.
  if (out.length < limit && /^\d/.test(key)) push(entries.filter((e) => e.key.includes(`/${key}`)).slice(0, 400))
  if (out.length < limit && q.length >= 3) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
    const hits = entries.filter((e) => terms.every((t) => e.words.includes(t))).slice(0, 2000)
    hits.sort((x, y) => (y.year ?? 0) - (x.year ?? 0))
    for (const e of hits) {
      if (out.length >= limit) break
      if (!seen.has(e.key)) {
        seen.add(e.key)
        out.push(e)
      }
    }
  }
  return out.map(({ symbol, title, year }) => ({ symbol, title, year }))
}
