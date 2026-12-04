/**
 * The offices that cite one mandate, with their subprogrammes and the
 * "Across the sites" links, for the "Summary first" detail version.
 * Joins the mandate's budget locations to the programme structure of
 * ./secretariat-programmes.ts (latest budget cycle: programme budget and
 * peacekeeping budget). Plan-outline citations are listed without links.
 */

import { BUDGET_STREAM_LABELS } from '@/lib/filter-constants'
import type { Mandate } from '@/types'
import {
  getSecretariatProgrammes,
  type OfficeEntry,
  type SubprogrammeEntry,
} from './secretariat-programmes'

export type CitingOffice = {
  code: string
  name: string
  area: string | null
  /** The office in the programme budget, when the citation is in the PPB. */
  office?: OfficeEntry
  /** Cited for the office as a whole (no subprogramme named). */
  general: boolean
  subprogrammes: SubprogrammeEntry[]
  /** Subprogrammes named in the citation but absent from the structure. */
  unlinked: string[]
  /** Other budget documents that cite it (peacekeeping, plan outline). */
  otherStreams: string[]
}

const stripLabel = (label: string) =>
  label.replace(/^Sub-?programme\s+[\dA-Z]+\s*[.:–—-]?\s*/i, '').trim()

export async function getCitingOffices(mandate: Mandate) {
  const locations =
    mandate.detail_budget_locations ?? mandate.budget_locations ?? []
  if (!locations.length) return { offices: [], year: null }
  const programmes = await getSecretariatProgrammes()
  const index = new Map<string, OfficeEntry>()
  for (const area of programmes.areas)
    for (const office of [...area.offices, ...area.withoutMandates])
      index.set(
        JSON.stringify([
          office.stream === 'pko' ? 'pko' : office.section,
          office.code,
        ]),
        office
      )
  const byCode = new Map<string, CitingOffice>()
  for (const location of locations) {
    if (!location.entity) continue
    const entry: CitingOffice = byCode.get(location.entity) ?? {
      code: location.entity,
      name: location.entity_long ?? location.entity,
      area: null,
      general: false,
      subprogrammes: [],
      unlinked: [],
      otherStreams: [],
    }
    byCode.set(location.entity, entry)
    if (location.stream === 'pko') {
      const office = index.get(JSON.stringify(['pko', location.entity]))
      if (office) {
        entry.office ??= office
        entry.area = office.area
        entry.name = office.name
        entry.general = true
        continue
      }
    }
    if (location.stream !== 'ppb') {
      const label = location.stream
        ? BUDGET_STREAM_LABELS[location.stream]
        : 'Other budget documents'
      if (!entry.otherStreams.includes(label)) entry.otherStreams.push(label)
      continue
    }
    const office = location.section
      ? index.get(JSON.stringify([location.section, location.entity]))
      : undefined
    if (office) {
      entry.office ??= office
      entry.area = office.area
      entry.name = office.name
    }
    const label =
      location.subprogramme && location.subprogramme !== 'All Subprogrammes'
        ? location.subprogramme
        : null
    if (!label) {
      entry.general = true
      continue
    }
    // An untitled citation ("Subprogramme 6") matches the one titled
    // subprogramme of that number it was merged into.
    const title = stripLabel(label)
    const programme = office?.subprogrammes.find(
      (candidate) =>
        candidate.number === location.subprogramme_number &&
        (candidate.title === title || !title)
    )
    if (programme) {
      if (!entry.subprogrammes.includes(programme))
        entry.subprogrammes.push(programme)
    } else if (!entry.unlinked.includes(label)) entry.unlinked.push(label)
  }
  const offices = [...byCode.values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  )
  return { offices, year: programmes.budgetVersion.ppb_year }
}
