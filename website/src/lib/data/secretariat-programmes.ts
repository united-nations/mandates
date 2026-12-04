/**
 * The programme structure of the Secretariat for the redesign prototypes:
 * priority area -> budget section -> office -> subprogramme, each with its
 * cited mandates, mandating bodies and the "Across the sites" links.
 *
 * Built from the complete tree of /secretariat/entities-and-programs
 * (getEntitiesProgrammesData, PPB stream only), the body counts of
 * ./programme-bodies.ts, the Open UN expenditure match the tree already makes
 * (budget-location-expenditure.ts) and the Results snapshot
 * (src/data/results-programmes-2027.json, see scripts/prepare-results-programmes.mjs).
 */

import { cache } from 'react'
import { priorityAreas } from '@/components/look/area'
import resultsSnapshot from '@/data/results-programmes-2027.json'
import { budgetLocationHref } from '@/lib/budget-location-links'
import type { EntityProgrammeRow } from '@/lib/entities-programmes-tree'
import {
  createResultsMatcher,
  type ResultsSnapshot,
} from '@/lib/results-programmes'
import { resultsEntityUrl, resultsSubprogrammeUrl } from '@/lib/sister-sites'
import { getEntitiesProgrammesData } from './entities-programmes'
import {
  getProgrammeBodyCounts,
  locationKey,
  type BodyCount,
} from './programme-bodies'

export type SisterLinks = {
  /** This site, filtered to the location (the "Current" explorer). */
  mandates: string
  /** Open UN programme budget at the matched node; absent when unmatched. */
  resources?: { href: string; amount: number }
  /** Results filtered to the matched office or subprogramme. */
  results?: string
}

export type ProgrammeLocation = {
  id: string
  count: number
  bodies: BodyCount[]
  links: SisterLinks
}

export type SubprogrammeEntry = ProgrammeLocation & {
  number: number | null
  /** Title without "Subprogramme n." */
  title: string
}

export type OfficeEntry = ProgrammeLocation & {
  code: string
  name: string
  section: string
  sectionTitle: string
  area: string | null
  subprogrammes: SubprogrammeEntry[]
}

export type AreaEntry = {
  /** Full priority-area name, or null for "Other work". */
  name: string | null
  /** Offices that cite at least one mandate, in budget order. */
  offices: OfficeEntry[]
  /** Offices of the official budget structure that cite no mandate. */
  withoutMandates: OfficeEntry[]
}

export type LinkCoverage = {
  offices: { total: number; results: number; resources: number }
  subprogrammes: { total: number; results: number; resources: number }
  /** Offices without a Results match; they go to "Other work". */
  unmatchedOffices: string[]
}

const stripLabel = (label: string) =>
  label.replace(/^Sub-?programme\s+[\dA-Z]+\s*[.:–—-]?\s*/i, '').trim()

const currentView = (href: string) => href.replace('?', '?view=current&')

/** The whole Secretariat by priority area (PPB, latest budget cycle). */
export const getSecretariatProgrammes = cache(async () => {
  const [tree, bodies] = await Promise.all([
    getEntitiesProgrammesData(),
    getProgrammeBodyCounts(),
  ])
  const version = tree.budgetVersion.slug
  const match = createResultsMatcher(resultsSnapshot as ResultsSnapshot)
  const rows = tree.rows.filter(
    (row) => (JSON.parse(row.id) as string[])[1] === 'ppb'
  )
  const byId = new Map(rows.map((row) => [row.id, row]))
  const resources = (row: EntityProgrammeRow) => {
    const value = tree.expenditures[row.id]
    return value?.status === 'matched' && value.openUrl.startsWith('http')
      ? { href: value.openUrl, amount: value.amount }
      : undefined
  }
  const coverage: LinkCoverage = {
    offices: { total: 0, results: 0, resources: 0 },
    subprogrammes: { total: 0, results: 0, resources: 0 },
    unmatchedOffices: [],
  }
  const offices: OfficeEntry[] = []
  for (const row of rows) {
    if (row.kind !== 'entity') continue
    const path = JSON.parse(row.id) as string[]
    const section = path[5]
    const code = path[7]
    const sectionRow = row.parentId ? byId.get(row.parentId) : undefined
    const resultsEntity = match.entity(code, row.detail)
    const subprogrammes = rows
      .filter((child) => child.parentId === row.id)
      .map((child): SubprogrammeEntry => {
        const [number, label] = JSON.parse(
          (JSON.parse(child.id) as string[])[9]
        ) as [number | null, string]
        const programme =
          resultsEntity && number !== null
            ? match.subprogramme(resultsEntity, section, number, label)
            : undefined
        const entry: SubprogrammeEntry = {
          id: child.id,
          number,
          title: stripLabel(label),
          count: child.count,
          bodies: bodies[locationKey(section, code, { number, label })] ?? [],
          links: {
            mandates: currentView(budgetLocationHref(child, version)),
            resources: resources(child),
            results:
              resultsEntity && programme
                ? resultsSubprogrammeUrl(resultsEntity.id, programme.id)
                : undefined,
          },
        }
        return entry
      })
    const office: OfficeEntry = {
      id: row.id,
      code,
      name: row.detail ?? code,
      section,
      sectionTitle:
        sectionRow?.label.replace(/^Section\s+\S+:\s*/, '') ?? section,
      area: resultsEntity?.mainPriority ?? null,
      count: row.count,
      bodies: bodies[locationKey(section, code)] ?? [],
      links: {
        mandates: currentView(budgetLocationHref(row, version)),
        resources: resources(row),
        results: resultsEntity ? resultsEntityUrl(resultsEntity.id) : undefined,
      },
      subprogrammes,
    }
    offices.push(office)
    // Coverage counts what the page shows: offices that cite mandates.
    if (office.count === 0) continue
    coverage.offices.total++
    if (office.links.results) coverage.offices.results++
    else coverage.unmatchedOffices.push(code)
    if (office.links.resources) coverage.offices.resources++
    for (const entry of subprogrammes) {
      coverage.subprogrammes.total++
      if (entry.links.results) coverage.subprogrammes.results++
      if (entry.links.resources) coverage.subprogrammes.resources++
    }
  }
  const known = new Set(priorityAreas.map((area) => area.name))
  for (const office of offices)
    if (office.area && !known.has(office.area))
      throw new Error(`Unknown priority area from Results: ${office.area}`)
  const areas: AreaEntry[] = [
    ...priorityAreas.map((area) => area.name),
    null,
  ].map((name) => {
    const inArea = offices.filter((office) => office.area === name)
    return {
      name,
      offices: inArea.filter((office) => office.count > 0),
      withoutMandates: inArea.filter((office) => office.count === 0),
    }
  })
  return {
    budgetVersion: tree.budgetVersion,
    /** Distinct documents cited in the programme budget (PPB stream). */
    totalDocuments:
      rows.find((row) => row.kind === 'stream')?.count ?? Number.NaN,
    areas,
    coverage,
  }
})

export type SecretariatProgrammes = Awaited<
  ReturnType<typeof getSecretariatProgrammes>
>
