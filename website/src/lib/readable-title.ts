/** A document title as the source writes it (the Digital Library display
 * title is in sentence case with proper nouns kept), with the catalogue
 * spacing fixed: "Transforming our world : the 2030 Agenda" ->
 * "Transforming our world: the 2030 Agenda". ALL-CAPS titles are set in
 * sentence case. Falls back to the source description. */
export function readableTitle(
  record: { display_title?: string | null; description?: string | null },
  fallback = 'Untitled'
) {
  const raw =
    (record.display_title ?? '').trim() || (record.description ?? '').trim()
  if (!raw) return fallback
  let text = raw
    .replace(/\s+:\s*/g, ': ')
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s:;,]+$/, '')
  if (/[A-Z]{4}/.test(text) && text === text.toUpperCase())
    text = text.charAt(0) + text.slice(1).toLowerCase()
  return text
}

/** Singular, sentence-case names of the source's document types. */
const KINDS: Record<string, string> = {
  Resolutions: 'Resolution',
  Resolution: 'Resolution',
  Decisions: 'Decision',
  'Presidential Statements': 'Presidential statement',
  Statements: 'Statement',
  Conclusions: 'Conclusions',
  Letters: 'Letter',
  Reports: 'Report',
  Report: 'Report',
  'Ministerial Communiqués': 'Ministerial communiqué',
  'Conventions and Protocols': 'Convention or protocol',
  Conventions: 'Convention',
  Charter: 'Charter or statute',
  'Ministerial Declarations': 'Ministerial declaration',
  Declarations: 'Declaration',
  Declaration: 'Declaration',
  Recommendations: 'Recommendation',
  Notes: 'Note',
  Bulletin: 'Bulletin',
  Mandates: 'Mandate',
  Budget: 'Budget document',
  'Strategic Plans': 'Strategic plan',
}

/** What kind of document it is: the source's type, or, where the source
 * gives none, what the UN symbol says ("S/RES/2814(2026)" is a
 * resolution). "Document" when neither tells. */
export function documentKind(record: {
  type?: string | null
  full_document_symbol: string
}) {
  const type = record.type?.trim()
  if (type && type !== 'Unknown' && type !== 'Other') return KINDS[type] ?? type
  const symbol = record.full_document_symbol.toUpperCase()
  if (/\/RES[/.]|^RES\b/.test(symbol)) return 'Resolution'
  if (/\/DEC[/.]/.test(symbol)) return 'Decision'
  if (/\/PRST\//.test(symbol)) return 'Presidential statement'
  return 'Document'
}
