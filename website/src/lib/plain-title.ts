import { readableTitle } from '#lib/readable-title'

/** A short plain title for lists. Security Council records carry their
 * subject in brackets after a generic head ("Security Council resolution
 * 2820 (2026) [on extension of the mandate of ...]"); the bracket becomes
 * the title. A presidential statement gets the agenda item it was made
 * under. Other titles go through readableTitle unchanged. */
export function plainTitle(title: string | null, fallback: string) {
  const text = readableTitle({ display_title: title }, fallback)
  const item = text.match(/^Statement \[.*item entitled "(.+?)"\]?\s*$/i)
  if (item) return `Statement on “${item[1]}”`
  const bracket = text.match(/^Security Council resolution [^[]*\[(.+)\]\s*$/i)
  if (bracket) {
    const inner = bracket[1].replace(/^on\s+/i, '')
    return inner.charAt(0).toUpperCase() + inner.slice(1)
  }
  return text
}
