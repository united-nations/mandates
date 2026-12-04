/**
 * Pure helpers for report symbols and titles (Reports view, linked-reports
 * loader). Part of the title normalisation of plain-title.ts.
 */

/** One key per document: "S/RES/2366 (2017)" and "S/RES/2366(2017)" are
 * the same resolution (the registry holds both spellings). */
export const symbolKey = (value: string) => value.normalize('NFKC').replace(/\s/g, '').toUpperCase()

/** Resolutions a report title names: "Security Council resolution 2794
 * (2025)" in S/ reports, "resolution 79/205" in A/ reports (A/HRC/RES/…
 * in A/HRC/ reports). Keys as symbolKey. */
export function resolutionsInTitle(reportSymbol: string, title: string): string[] {
  const out = new Set<string>()
  const symbol = symbolKey(reportSymbol)
  if (symbol.startsWith('S/'))
    for (const m of title.matchAll(/resolutions?\s+(\d{3,4})\s*\((\d{4})\)/gi)) out.add(`S/RES/${m[1]}(${m[2]})`)
  else if (symbol.startsWith('A/HRC/'))
    for (const m of title.matchAll(/(?:Council\s+)?resolutions?\s+(\d{1,2}\/\d{1,3})\b/gi)) out.add(`A/HRC/RES/${m[1]}`)
  else if (symbol.startsWith('A/'))
    for (const m of title.matchAll(/resolutions?\s+(\d{2}\/\d{1,3})\b/gi)) out.add(`A/RES/${m[1]}`)
  return [...out]
}

/** "Pattern of conferences report of the Secretary-General" → title
 * "Pattern of conferences", kind "Report". The catalogue appends the kind
 * to the subject; the list shows the subject first and the kind apart. */
export function reportTitle(raw: string): { title: string; kind: 'Report' | 'Note' | null } {
  const text = raw.replace(/\s+:\s*/g, ': ').replace(/\s{2,}/g, ' ').trim()
  const m = text.match(/^(.*?\S)[\s:,]+(report|note) (?:by|of) the Secretary-General$/i)
  if (m && m[1].length > 3) return { title: m[1].charAt(0).toUpperCase() + m[1].slice(1), kind: m[2].toLowerCase() === 'note' ? 'Note' : 'Report' }
  return { title: text, kind: null }
}
