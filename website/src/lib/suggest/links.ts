/** Link targets shared by the autocomplete, the home and the body pages
 * (pure, safe on the client). */

/** The four bodies with a body page (photo, agenda, mandates). */
export const BIG_FOUR_BODIES: readonly string[] = ['GA', 'SC', 'ECOSOC', 'HRC']

/** Where a mandating body opens: the agenda page for the four main bodies,
 * else its documents in the table of the home. */
export function bodyHref(short: string) {
  if (BIG_FOUR_BODIES.includes(short))
    return `/secretariat/agenda-items?${new URLSearchParams({ agenda_body: short })}`
  return `/secretariat?${new URLSearchParams({ organ: short })}#mandates`
}

const SMALL = new Set([
  'a',
  'an',
  'and',
  'by',
  'for',
  'in',
  'of',
  'on',
  'or',
  'the',
  'to',
  'with',
])
const ACRONYMS = new Set([
  'un',
  'unesco',
  'unicef',
  'undp',
  'unep',
  'unhcr',
  'unrwa',
  'hiv',
  'aids',
  'ict',
])

/** "COORDINATION WITHIN UN SYSTEM" -> "Coordination Within UN System", the
 * casing the explorer shows. Display only; filters keep the stored heading. */
export function subjectLabel(subject: string) {
  return subject
    .trim()
    .toLowerCase()
    .replace(/[a-z]+/g, (word, offset: number) => {
      if (ACRONYMS.has(word)) return word.toUpperCase()
      if (offset > 0 && SMALL.has(word)) return word
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
}
