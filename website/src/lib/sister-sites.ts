/** Hosts of the three sister sites, in one place. Open UN runs on its draft
 * host until the redesign ships (production: https://open.un.org). */
export const SISTER_SITES = {
  open: 'https://open.un-two-zero.org',
  results: 'https://results.un.org',
} as const

/** Results, filtered to one subprogramme (Results sentence filter `by`). */
export function resultsSubprogrammeUrl(
  entityId: string,
  subprogrammeId: string
) {
  return `${SISTER_SITES.results}/secretariat/results/?by=programme:${entityId}:${subprogrammeId}`
}

/** Results, filtered to one office. */
export function resultsEntityUrl(entityId: string) {
  return `${SISTER_SITES.results}/secretariat/results/?by=entity:${entityId}`
}

/** Open UN programme budget, opened at one node of its budget tree. */
export function openBudgetNodeUrl(nodeId: string) {
  return `${SISTER_SITES.open}/secretariat/programme-budget/#regular-budget=${encodeURIComponent(nodeId)}`
}
