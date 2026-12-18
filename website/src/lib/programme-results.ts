import data from './data/programme-results-2027.json' with { type: 'json' }

export interface ProgrammeResults {
  count: number
  href: string
}
export type ProgrammeResultsMap = Record<string, ProgrammeResults>

/** Result counts exist only for the budget version of the source (PPB 2027). */
export const PROGRAMME_RESULTS_VERSION = data.source.budgetVersion

const results: Record<string, ProgrammeResults | undefined> = data.results

/** Results of one budget-location row id; undefined for other budget versions. */
export function programmeResults(
  rowId: string,
  budgetVersion: string
): ProgrammeResults | undefined {
  if (budgetVersion !== PROGRAMME_RESULTS_VERSION) return undefined
  return results[rowId]
}
