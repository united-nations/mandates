/** Link targets shared by the autocomplete, the home and the body pages
 * (pure, safe on the client). */

/** The four bodies with a body page (photo, agenda, mandates). */
export const BIG_FOUR_BODIES: readonly string[] = ['GA', 'SC', 'ECOSOC', 'HRC']

/** Entries of the organ list that are not bodies (texts, WTO, the
 * catch-all): they have no body page. Same list as components/redesign/bodies.ts. */
const NOT_BODIES = new Set(['Charter', 'UNCLOS', 'WTO', 'Other'])

/** The page of a mandating body: the full page for the big four, a light
 * page for the other bodies, else the list of its documents. */
export function bodyHref(short: string) {
  if (NOT_BODIES.has(short)) return `/secretariat?${new URLSearchParams({ view: 'current', organ: short })}`
  return `/bodies/${encodeURIComponent(short)}`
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
