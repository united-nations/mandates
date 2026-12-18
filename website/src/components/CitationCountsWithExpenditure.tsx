import { CitationCounts } from './CitationCounts'
import { getExpenditureDatasets } from '@/lib/data/entity-expenditure'
import { createEntityExpenditureMatcher } from '@/lib/entity-expenditure'
import { matchBudgetLocationExpenditures } from '@/lib/budget-location-expenditure'
import { buildResolutionCitationTree } from '@/lib/resolution-citation-tree'
import {
  getBudgetVersions,
  getDefaultVersionSlug,
} from '@/lib/data/budget-documents'
import {
  PROGRAMME_RESULTS_VERSION,
  programmeResults,
  type ProgrammeResultsMap,
} from '@/lib/programme-results'
import type { Entity, Mandate } from '@/types'

export async function CitationCountsWithExpenditure({
  mandate,
  entities,
  budgetVersion,
}: {
  mandate: Mandate
  entities: Entity[]
  budgetVersion?: string
}) {
  const { tree, financialRows } = buildResolutionCitationTree(mandate, entities)
  const datasets = tree.length ? await getExpenditureDatasets() : []
  const names = new Map(tree.map((e) => [e.entity, e.entityLong ?? e.entity]))
  const match = createEntityExpenditureMatcher(datasets)
  const expenditures = Object.fromEntries(
    tree.map((e) => [e.id, match(e.entity, e.entityLong)])
  )
  const locations = matchBudgetLocationExpenditures(
    financialRows,
    datasets,
    names
  )
  for (const entity of tree)
    for (const child of entity.children) {
      if (child.financial)
        expenditures[child.id] = child.financialId
          ? locations[child.financialId]
          : { status: 'unavailable', reason: 'not_matched' }
    }
  // An absent ppb_version means the default budget version.
  const version =
    budgetVersion ?? getDefaultVersionSlug(await getBudgetVersions())
  let results: ProgrammeResultsMap | null = null
  if (version === PROGRAMME_RESULTS_VERSION) {
    results = {}
    for (const entity of tree) {
      // An entity row is one office only when it is cited in one PPB section.
      const offices = financialRows.filter(
        (row) =>
          row.kind === 'entity' &&
          row.label === entity.entity &&
          JSON.parse(row.id)[1] === 'ppb'
      )
      const office =
        offices.length === 1
          ? programmeResults(offices[0].id, version)
          : undefined
      if (office) results[entity.id] = office
      for (const child of entity.children) {
        const value = child.financialId
          ? programmeResults(child.financialId, version)
          : undefined
        if (value) results[child.id] = value
      }
    }
  }
  return (
    <CitationCounts
      mandate={mandate}
      entities={entities}
      expenditures={expenditures}
      results={results}
      budgetVersion={budgetVersion}
    />
  )
}
