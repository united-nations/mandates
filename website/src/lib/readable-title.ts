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
