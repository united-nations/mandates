/**
 * The programme structure of the Secretariat for the redesign prototypes:
 * priority area -> budget section -> office -> subprogramme, each with its
 * cited mandates, mandating bodies and the "Across the sites" links.
 *
 * Built from the complete tree of /secretariat/entities-and-programs
 * (getEntitiesProgrammesData: the programme budget, and the peacekeeping
 * budget, whose missions and support offices go to Peace and Security; the
 * plan outline cites no office), the body counts of
 * ./programme-bodies.ts, the Open UN expenditure match the tree already makes
 * (budget-location-expenditure.ts) and the Results snapshot
 * (src/data/results-programmes-2027.json, see scripts/prepare-results-programmes.mjs).
 */

import { getFocalPointDirectorySummary } from '@/lib/data/focal-points'
import { cache } from 'react'
import { priorityAreas } from '@/components/look/area'
import resultsSnapshot from '@/data/results-programmes-2027.json'
import { budgetLocationHref } from '@/lib/budget-location-links'
import type { EntityProgrammeRow } from '@/lib/entities-programmes-tree'
import {
  createResultsMatcher,
  type ResultsSnapshot,
} from '@/lib/results-programmes'
import { programmeHref } from '@/lib/programme-backbone'
import { resultsEntityUrl, resultsSubprogrammeUrl } from '@/lib/sister-sites'
import { getEntitiesProgrammesData } from './entities-programmes'
import {
  getEntityCrossCitations,
  type CrossCitations,
} from './entity-cross-citations'
import {
  getProgrammeBodyCounts,
  locationKey,
  PKO_SECTION,
  type BodyCount,
} from './programme-bodies'

export type SisterLinks = {
  /** This site, filtered to the location (the "Current" explorer). */
  mandates: string
  /** Open UN programme budget at the matched node; absent when unmatched. */
  resources?: { href: string; amount: number }
  /** Results filtered to the matched office or subprogramme. */
  results?: string
  /** The shared programme page (/programme); absent when the snapshot has
   * no record for the location (peacekeeping, unmatched). */
  programme?: string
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
  /** Programme budget, or peacekeeping budget (missions, support offices). */
  stream: 'ppb' | 'pko'
  /** Budget section; for peacekeeping the group ("missions", "support"). */
  section: string
  sectionTitle: string
  /** Other sections of the same office with no mandate cited. */
  otherSections: string[]
  area: string | null
  subprogrammes: SubprogrammeEntry[]
  /** Entities that cite the same documents (none: no shared document). */
  crossCitations?: CrossCitations
  /** Focal points the entity named (the focal-point directory). */
  focalPoints: number
}

export type AreaEntry = {
  /** Full priority-area name, or null for "Other work". */
  name: string | null
  /** Offices that cite at least one mandate, in budget order (programme
   * budget first, then peacekeeping). */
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

/** A link to the documents table of the home. */
const currentView = (href: string) => `${href}#mandates`

const PEACE_AND_SECURITY = 'Maintenance of international peace and security'

const subprogrammeKey = (row: EntityProgrammeRow) =>
  JSON.parse((JSON.parse(row.id) as string[])[9]) as [number | null, string]

/** One subprogramme per number where the budget structure and the
 * citations name it differently: ITC "Subprogramme 6" (45 citations, no
 * title) and "Subprogramme 6: Operational aspects of trade promotion…"
 * (official title, no citation) become one titled row. Merged only when
 * exact: at most one of the rows has citations, so no count is doubled. */
function mergeSubprogrammes(children: EntityProgrammeRow[]) {
  const byNumber = new Map<number, EntityProgrammeRow[]>()
  for (const child of children) {
    const [number] = subprogrammeKey(child)
    if (number !== null)
      byNumber.set(number, [...(byNumber.get(number) ?? []), child])
  }
  /** The titled row (title, place, Open UN and Results match) and the row
   * that carries the citations (count, bodies, mandates link). */
  const merged = new Map<
    EntityProgrammeRow,
    { row: EntityProgrammeRow; cited: EntityProgrammeRow } | null
  >()
  for (const group of byNumber.values()) {
    if (group.length < 2) continue
    const titled = group.filter((row) => stripLabel(subprogrammeKey(row)[1]))
    const withCitations = group.filter((row) => row.count > 0)
    if (titled.length !== 1 || withCitations.length > 1) continue
    for (const row of group) merged.set(row, null)
    merged.set(titled[0], {
      row: titled[0],
      cited: withCitations[0] ?? titled[0],
    })
  }
  return children.flatMap((row) => {
    if (!merged.has(row)) return [{ row, cited: row }]
    const entry = merged.get(row)
    return entry ? [entry] : []
  })
}

/** The whole Secretariat by priority area (PPB, latest budget cycle). */
export const getSecretariatProgrammes = cache(async () => {
  const [tree, bodies] = await Promise.all([
    getEntitiesProgrammesData(),
    getProgrammeBodyCounts(),
  ])
  const version = tree.budgetVersion.slug
  // The same budget version as the entity counts (office.count).
  const cross = await getEntityCrossCitations(version)
  const focalPoints = new Map<string, number>()
  for (const designation of (await getFocalPointDirectorySummary())
    .designations) {
    const code = designation.entity.code
    if (code) focalPoints.set(code, (focalPoints.get(code) ?? 0) + 1)
  }
  const match = createResultsMatcher(resultsSnapshot as ResultsSnapshot)
  const streamOf = (row: EntityProgrammeRow) =>
    (JSON.parse(row.id) as string[])[1]
  const rows = tree.rows.filter((row) =>
    ['ppb', 'pko'].includes(streamOf(row))
  )
  const pkoStream = rows.find(
    (row) => row.kind === 'stream' && streamOf(row) === 'pko'
  )
  const byId = new Map(rows.map((row) => [row.id, row]))
  // Peacekeeping amounts are for 2024/25 and link to a data file, not a
  // page: no resources link for them (only the programme budget's 2025).
  const resources = (row: EntityProgrammeRow) => {
    const value = tree.expenditures[row.id]
    return streamOf(row) === 'ppb' &&
      value?.status === 'matched' &&
      value.openUrl.startsWith('http')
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
    const stream = path[1] === 'pko' ? 'pko' : 'ppb'
    // ppb: stream, part, section, entity; pko: stream, group, entity.
    const section = stream === 'pko' ? path[3] : path[5]
    const code = stream === 'pko' ? path[5] : path[7]
    const sectionRow = row.parentId ? byId.get(row.parentId) : undefined
    const resultsEntity = match.entity(code, row.detail)
    const bodyKey = stream === 'pko' ? PKO_SECTION : section
    const subprogrammes = mergeSubprogrammes(
      rows.filter((child) => child.parentId === row.id)
    ).map(({ row: child, cited }): SubprogrammeEntry => {
      const [number, label] = subprogrammeKey(child)
      const citedLabel = subprogrammeKey(cited)[1]
      const programme =
        resultsEntity && number !== null
          ? match.subprogramme(resultsEntity, section, number, label)
          : undefined
      return {
        id: child.id,
        number,
        title: stripLabel(label),
        count: cited.count,
        bodies:
          bodies[locationKey(bodyKey, code, { number, label: citedLabel })] ??
          [],
        links: {
          mandates: currentView(budgetLocationHref(cited, version)),
          resources: resources(child),
          results:
            resultsEntity && programme
              ? resultsSubprogrammeUrl(resultsEntity.id, programme.id)
              : undefined,
          programme:
            stream === 'ppb'
              ? programmeHref(code, {
                  section,
                  number,
                  title: stripLabel(label),
                })
              : undefined,
        },
      }
    })
    const office: OfficeEntry = {
      id: row.id,
      code,
      name: row.detail ?? code,
      stream,
      section,
      sectionTitle:
        stream === 'pko'
          ? `${pkoStream?.label ?? 'Peacekeeping budget'}, ${(sectionRow?.label ?? section).toLowerCase()}`
          : (sectionRow?.label.replace(/^Section\s+[^:]+:\s*/, '') ?? section),
      otherSections: [],
      area:
        stream === 'pko'
          ? PEACE_AND_SECURITY
          : (resultsEntity?.mainPriority ?? null),
      count: row.count,
      bodies: bodies[locationKey(bodyKey, code)] ?? [],
      links: {
        mandates: currentView(budgetLocationHref(row, version)),
        resources: resources(row),
        results: resultsEntity ? resultsEntityUrl(resultsEntity.id) : undefined,
        programme: stream === 'ppb' ? programmeHref(code) : undefined,
      },
      subprogrammes,
      crossCitations: cross[code],
      focalPoints: focalPoints.get(code) ?? 0,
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
  // One row per office: a section of an office that cites no mandate
  // (DGC and ECA in Section 11) is a note on the office's cited row, not a
  // second row under "no mandate cited".
  const cited = new Map<string, OfficeEntry>()
  for (const office of offices)
    if (office.count > 0 && !cited.has(office.code))
      cited.set(office.code, office)
  const shown = offices.filter((office) => {
    if (office.count > 0) return true
    const main = cited.get(office.code)
    if (!main) return true
    main.otherSections.push(office.section)
    return false
  })
  const areas: AreaEntry[] = [
    ...priorityAreas.map((area) => area.name),
    null,
  ].map((name) => {
    const inArea = shown.filter((office) => office.area === name)
    return {
      name,
      offices: inArea.filter((office) => office.count > 0),
      withoutMandates: inArea.filter((office) => office.count === 0),
    }
  })
  return {
    budgetVersion: tree.budgetVersion,
    /** Label of the peacekeeping budget ("Budget of Peacekeeping
     * Operations 2026/27"). */
    peacekeepingLabel: pkoStream?.label ?? null,
    areas,
    coverage,
  }
})

export type SecretariatProgrammes = Awaited<
  ReturnType<typeof getSecretariatProgrammes>
>
