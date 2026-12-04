/** Link targets shared by the autocomplete, the home and the body pages
 * (pure, safe on the client). */

/** The four bodies with a body page (photo, agenda, mandates). */
export const BIG_FOUR_BODIES: readonly string[] = ['GA', 'SC', 'ECOSOC', 'HRC']

/** The page of a mandating body: its own page for the big four, else the
 * full list of its documents. */
export function bodyHref(short: string) {
  return BIG_FOUR_BODIES.includes(short)
    ? `/bodies/${short}`
    : `/secretariat?${new URLSearchParams({ view: 'current', organ: short })}`
}

const SMALL = new Set(['a', 'an', 'and', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with'])
const ACRONYMS = new Set(['un', 'unesco', 'unicef', 'undp', 'unep', 'unhcr', 'unrwa', 'hiv', 'aids', 'ict'])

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
