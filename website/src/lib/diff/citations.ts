/**
 * Cited document symbols in resolution text, for the reader's links.
 *
 * Two forms:
 * - literal symbols: "A/HRC/52/56", "S/RES/2723 (2024)", "E/2023/74";
 * - named resolutions and decisions: "General Assembly resolution 70/1",
 *   "Human Rights Council resolutions 50/13 and 53/14", "Security Council
 *   resolution 2719 (2023)", "its resolution 21/5" (the document's own
 *   body).
 *
 * Returns spans with the normalised symbol (upper case, no whitespace); the
 * caller links only those that exist. Pure.
 */

export interface Citation {
  start: number
  end: number
  /** Upper case, no whitespace: digitallibrary.documents.symbol_normalized. */
  normalized: string
}

type Body = 'GA' | 'HRC' | 'SC' | 'ECOSOC'

const BODY_NAMES: [RegExp, Body][] = [
  [/^General Assembly$/i, 'GA'],
  [/^Human Rights Council$/i, 'HRC'],
  [/^Security Council$/i, 'SC'],
  [/^Economic and Social Council$/i, 'ECOSOC'],
]

/** The body of a document symbol ("A/HRC/RES/59/7" → HRC). */
export function bodyOfSymbol(symbol: string): Body | null {
  const s = symbol.toUpperCase()
  if (s.startsWith('A/HRC/')) return 'HRC'
  if (s.startsWith('S/')) return 'SC'
  if (s.startsWith('E/')) return 'ECOSOC'
  if (s.startsWith('A/')) return 'GA'
  return null
}

function symbolFor(body: Body, type: 'resolution' | 'decision', number: string): string | null {
  const n = number.replace(/\s+/g, '')
  const res = type === 'resolution'
  switch (body) {
    case 'GA':
      return /^\d+\/\d+[A-Z]?$/.test(n) ? `A/${res ? 'RES' : 'DEC'}/${n}` : null
    case 'HRC':
      return /^\d+\/\d+$/.test(n) ? `A/HRC/${res ? 'RES' : 'DEC'}/${n}` : null
    case 'ECOSOC':
      return /^\d{4}\/\d+$/.test(n) ? `E/${res ? 'RES' : 'DEC'}/${n}` : null
    case 'SC':
      return res && /^\d{1,4}\(\d{4}\)$/.test(n) ? `S/RES/${n}` : null
  }
}

/** A literal UN symbol. Ends before a trailing full stop or comma. */
const LITERAL =
  /\b(?:A\/HRC|A\/C\.\d|A\/CONF\.\d+|A|S|E\/CN\.\d+|E|ST\/SGB|ST\/AI|UNEP\/EA\.\d+)\/(?:[A-Z]+\/)*\d[\w.]*(?:\/[\w.]+)*(?:\s\(\d{4}\))?/g

const NAMED =
  /\b(General Assembly|Human Rights Council|Security Council|Economic and Social Council|its|Council|Assembly)\s+(resolutions?|decisions?)\s+((?:\d+\/\d+[A-Z]?|\d{1,4}\s?\(\d{4}\))(?:(?:,\s*|,?\s+and\s+)(?:\d+\/\d+[A-Z]?|\d{1,4}\s?\(\d{4}\)))*)/g

const NUMBER = /\d+\/\d+[A-Z]?|\d{1,4}\s?\(\d{4}\)/g

export function findCitations(text: string, ownSymbol: string): Citation[] {
  const out: Citation[] = []
  const own = bodyOfSymbol(ownSymbol)
  for (const m of text.matchAll(NAMED)) {
    const who = m[1]
    let body: Body | null = null
    for (const [pattern, b] of BODY_NAMES) if (pattern.test(who)) body = b
    // "its resolution", "the Council resolution": the document's own body,
    // but only where the short name agrees with it.
    if (!body) {
      if (who === 'its') body = own
      else if (who === 'Council' && (own === 'HRC' || own === 'SC' || own === 'ECOSOC')) body = own
      else if (who === 'Assembly' && own === 'GA') body = own
    }
    if (!body) continue
    const type = m[2].startsWith('resolution') ? 'resolution' : 'decision'
    const listStart = m.index + m[0].length - m[3].length
    for (const n of m[3].matchAll(NUMBER)) {
      const symbol = symbolFor(body, type, n[0])
      if (!symbol) continue
      const start = listStart + n.index
      out.push({ start, end: start + n[0].length, normalized: symbol.replace(/\s+/g, '').toUpperCase() })
    }
  }
  for (const m of text.matchAll(LITERAL)) {
    let raw = m[0]
    while (/[.,;:]$/.test(raw)) raw = raw.slice(0, -1)
    const start = m.index
    const end = start + raw.length
    if (out.some((c) => c.start < end && start < c.end)) continue
    out.push({ start, end, normalized: raw.replace(/\s+/g, '').toUpperCase() })
  }
  return out
    .filter((c) => c.normalized !== ownSymbol.replace(/\s+/g, '').toUpperCase())
    .sort((x, y) => x.start - y.start)
}
